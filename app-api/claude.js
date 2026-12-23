'use strict';
/* Every call to the Claude API goes through this file (official SDK).
 *   read    - claude-haiku-5-5 reads the question in a photo -> {question, topic, difficulty}
 *   solve   - claude-haiku-5-5 for easy questions, claude-sonnet-5-5 for hard ones -> {answer, steps, topic}
 *   explain - always claude-sonnet-5-5, a longer explanation in the same shape
 * Replies are checked; a broken reply is asked for once more, then the caller gets null.
 * Each request is logged (time, model, tokens, ok/fail); no photos, questions or personal data. */
const fs = require('fs');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const { z } = require('zod');
const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
const cfg = require('./config');

let client = null;
function api() {
  // the SDK reads ANTHROPIC_API_KEY from the environment itself
  if (!client) client = new Anthropic({ baseURL: cfg.ANTHROPIC_BASE_URL, maxRetries: 1 });
  return client;
}

// After a billing / credit / key problem the paid features pause for 10 minutes (the app's own
// solver keeps working); the problem is written to the service log for the owner.
let pausedUntil = 0;
const available = () => cfg.hasKey() && Date.now() >= pausedUntil;

// ------------------------------------------------------------------ usage log (one JSON line per request)
function logUsage(entry) {
  const day = new Date().toISOString().slice(0, 10);
  const line = JSON.stringify({ t: new Date().toISOString(), ...entry }) + '\n';
  fs.appendFile(path.join(cfg.STATE_DIR, `usage-${day}.jsonl`), line, { mode: 0o600 }, () => {});
}

// ------------------------------------------------------------------ what the replies must look like
const ReadOut = z.object({
  question: z.string(),
  topic: z.string(),
  difficulty: z.enum(['easy', 'hard']),
});
const SolveOut = z.object({
  answer: z.string(),
  steps: z.array(z.string()),
  topic: z.string(),
});

const NO_SELF = 'Never mention artificial intelligence, a model, an assistant or yourself; write as a maths teacher\'s worked solution.';
const PROMPTS = {
  read: `You read the maths question in a photo for a maths solver app.
Return:
- question: the question exactly as it is written, the way a student would type it on a keyboard (x^2, sqrt(x), (a)/(b), sin(x), integrate ... dx from 0 to 3). Use LaTeX only for things plain text cannot show (matrices, systems of equations as "eq1, eq2"). Copy every number, sign, letter and power exactly as written: do not simplify, rearrange, correct or add anything. Keep any words of a word problem. Leave out question numbers ("Q3.", "2(b)"), marks, headings and any text cut off at the edges of the photo. If there are several whole questions, take the main or first one. Do not solve it. If there is no maths question in the photo, return an empty string.
- topic: a short topic name, e.g. "quadratic equation", "definite integral", "speed word problem".
- difficulty: "hard" for calculus, limits, Laplace transforms, proofs, induction, matrices, word problems, or anything needing more than 3 steps; otherwise "easy".`,
  solve: `You write the step-by-step solution to one maths question for a student.
Return:
- answer: the final answer only, as LaTeX without $ signs (e.g. x = 3 or x_1 = -1,\\ x_2 = -2).
- steps: 2 to 12 short steps in order. Each step is one or two plain sentences; put all maths inside $...$ as LaTeX. Do not number the steps.
- topic: a short topic name, e.g. "quadratic equation".
Check the arithmetic before answering. If the text is not a maths question, return an empty answer and no steps. ${NO_SELF}`,
  explain: `A student has the solution below but wants to understand it better. Explain it in more detail: what each step does and why, the rule or formula used, and a common mistake to avoid.
Return:
- answer: the same final answer, as LaTeX without $ signs.
- steps: 4 to 16 steps in order, each a short paragraph in plain words with all maths inside $...$ as LaTeX. Do not number the steps.
- topic: a short topic name.
${NO_SELF}`,
};

// The models' reply style differs by size; neither may spend the small budgets on long reasoning.
function thinkingFor(model) {
  return model === cfg.MODEL_HARD ? { type: 'between_tools' } : { type: 'disabled' };
}

// a step or answer that mentions "AI" is dropped (the site never shows that word)
const mentionsAI = (s) => /\bA\.?I\b|artificial intelligence|language model/i.test(s);

function goodSolve(o) {
  if (!o || typeof o.answer !== 'string' || !Array.isArray(o.steps)) return false;
  if (!o.answer.trim() || o.steps.length < 1 || o.steps.length > 20) return false;
  return o.steps.every(s => typeof s === 'string' && s.trim() && s.length <= 900 && (s.match(/(?<!\\)\$/g) || []).length % 2 === 0);
}

// ------------------------------------------------------------------ one request (+ one retry when the reply is broken)
async function ask(kind, model, content, schema, check) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const t0 = Date.now();
    try {
      const msg = await api().messages.parse({
        model,
        max_tokens: cfg.MAX_TOKENS[kind],
        thinking: thinkingFor(model),
        system: PROMPTS[kind],
        messages: [{ role: 'user', content }],
        output_config: { format: zodOutputFormat(schema) },
      }, { timeout: kind === 'read' ? 20000 : kind === 'solve' ? 45000 : 60000 });
      const out = msg.parsed_output;
      const ok = msg.stop_reason !== 'refusal' && msg.stop_reason !== 'max_tokens' && out && check(out);
      logUsage({ kind, model, in: msg.usage.input_tokens, out: msg.usage.output_tokens, ok: !!ok, stop: msg.stop_reason, ms: Date.now() - t0, attempt });
      if (ok) return out;
      if (msg.stop_reason === 'refusal') return null;
    } catch (err) {
      const why = classify(err);
      logUsage({ kind, model, in: 0, out: 0, ok: false, error: why, status: err && err.status, ms: Date.now() - t0, attempt });
      if (why === 'billing' || why === 'key') {
        pausedUntil = Date.now() + 10 * 60000;
        console.error(`[app-api] Claude API ${why} problem (HTTP ${err.status}${err.errorCode ? ', ' + err.errorCode : ''}): paid features paused for 10 minutes`);
        const e = new Error('unavailable'); e.unavailable = true; throw e;
      }
      if (why !== 'broken') return null; // timeouts, overload, rate limits: the SDK already retried
    }
  }
  return null;
}

// error kinds by HTTP status / error code (never by the message text)
function classify(err) {
  if (err instanceof Anthropic.APIError && err.status === undefined) return 'network'; // no connection / timeout
  if (err instanceof Anthropic.APIError) {
    if (err.status === 402 || err.errorCode === 'enforced_spend_limit_reached') return 'billing';
    // no credits comes back as a plain 400 invalid_request_error with no code of its own
    if (err.status === 400 && /credit balance/i.test(String(err.error?.error?.message || err.message))) return 'billing';
    if (err.status === 401 || err.status === 403) return 'key';
    if (err.status === 429) return 'rate';
    if (err.status === 400) return 'bad_request';
    if (err.status >= 500) return 'server';
    return 'api';
  }
  // the reply came back but was not the JSON asked for (the SDK's parser throws its own error)
  if (err instanceof SyntaxError || err instanceof Anthropic.AnthropicError) return 'broken';
  return 'network';
}

// ------------------------------------------------------------------ the three jobs
async function readPhoto(mediaType, base64) {
  const out = await ask('read', cfg.MODEL_EASY, [
    { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
    { type: 'text', text: 'Read the maths question in this photo.' },
  ], ReadOut, (o) => typeof o.question === 'string');
  if (!out) return null;
  return { question: out.question.trim().slice(0, 1000), topic: out.topic.trim().slice(0, 80), difficulty: out.difficulty };
}

async function solve(question, difficulty) {
  const model = difficulty === 'hard' ? cfg.MODEL_HARD : cfg.MODEL_EASY;
  const out = await ask('solve', model, [{ type: 'text', text: `Question: ${question}` }], SolveOut, goodSolve);
  return out ? { ...shape(out), model } : null;
}

async function explain(question, answer) {
  const out = await ask('explain', cfg.MODEL_HARD, [{ type: 'text', text: `Question: ${question}\nFinal answer: ${answer}` }], SolveOut, goodSolve);
  return out ? { ...shape(out), model: cfg.MODEL_HARD } : null;
}

// Into the app's own result shape: {answer, steps: [{label, katex}]} - the same as the app's solver,
// so every solution looks the same. A $$display$$ equation inside a step becomes the step's maths line.
function shape(o) {
  const steps = o.steps.filter(s => !mentionsAI(s)).map((s) => {
    let label = s.trim().replace(/^(?:step\s*\d+\s*[:.)-]\s*|\d+[.)]\s+)/i, '');
    let katex = '';
    const disp = label.match(/\$\$([\s\S]+?)\$\$/);
    if (disp) { katex = disp[1].trim(); label = label.replace(disp[0], ' ').replace(/\s{2,}/g, ' ').trim(); }
    return { label, katex };
  });
  return { answer: o.answer.replace(/^\$+|\$+$/g, '').trim(), steps, topic: o.topic.trim().slice(0, 80) };
}

// typed questions have no reading step: hard or easy from the words in them
function difficultyOf(q) {
  const s = String(q).toLowerCase();
  if (/\\int|integra|deriv|differentia|d\/dx|dy\/dx|\\lim|\blimit|laplace|prove|proof|show that|induction|matri|determinant|\\begin|eigen|series|converge/.test(s)) return 'hard';
  if ((s.match(/[a-z]{3,}/g) || []).filter(w => !/^(sin|cos|tan|log|sqrt|solve|find|simplify|factor|expand|evaluate)$/.test(w)).length >= 5) return 'hard'; // a word problem
  return 'easy';
}

module.exports = { readPhoto, solve, explain, available, difficultyOf, _shape: shape };
