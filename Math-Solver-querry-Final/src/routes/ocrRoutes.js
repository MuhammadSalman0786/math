'use strict';
/* POST /api/ocr  { image: "data:image/jpeg;base64,..." }  ->  { success, text, reader }
 * Reads a cropped photo of a maths question and returns the question as text/LaTeX for the solver.
 * Readers, first one set up wins:
 *   1. Mathpix  (MATHPIX_APP_ID + MATHPIX_APP_KEY in the server's environment)
 *   2. Claude   (ANTHROPIC_API_KEY and the @anthropic-ai/sdk package)
 * With neither, it answers 503 { available: false } and the website falls back to the in-browser
 * reader (Tesseract). Keys live only in the pm2 environment, never in this code.
 */
const express = require('express');

const router = express.Router();
const MODEL = process.env.OCR_MODEL || 'claude-opus-5-5';
const MAX_BYTES = 5 * 1024 * 1024;
const MATHPIX_MAX = 2 * 1024 * 1024; // Mathpix takes base64 images up to 2 MB

const mathpixSet = () => !!(process.env.MATHPIX_APP_ID && process.env.MATHPIX_APP_KEY);

// Mathpix Markdown -> one line the solver reads: \( x^2 \) and \[ ... \] lose their delimiters
function fromMathpix(data) {
  let t = String(data.latex_styled || data.text || '');
  if (!data.latex_styled) {
    t = t.replace(/\\\[([\s\S]*?)\\\]/g, ' $1 ').replace(/\\\(([\s\S]*?)\\\)/g, ' $1 ').replace(/\$\$([\s\S]*?)\$\$/g, ' $1 ');
  }
  // numbered parts and display environments that the solver does not need
  t = t.replace(/\\begin\{(?:array|aligned|gathered|align\*?)\}(\{[^}]*\})?|\\end\{(?:array|aligned|gathered|align\*?)\}/g, '')
    .replace(/\s*\\\\\s*/g, ', ').replace(/&/g, '').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim()
    .replace(/^(?:Q(?:uestion)?\s*)?\(?\d{1,2}[).]\s+/i, '')
    // Mathpix spaces things out: "\lim _{x \rightarrow 0}", "x^{2} d x"
    .replace(/\s+([_^])/g, '$1').replace(/\\(?:rightarrow|longrightarrow)(?![a-zA-Z])/g, '\\to ')
    .replace(/(^|[^a-zA-Z\\])d\s+([a-z])(?=\s*(?:$|[,;=+)-]|\\[,;]|\\right|\\text))/g, '$1d$2'); // "x^{2} d x" at the end of an integral, not d y / d x in a fraction
  return t;
}

async function readWithMathpix(dataUrl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const r = await fetch('https://api.mathpix.com/v3/text', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { app_id: process.env.MATHPIX_APP_ID, app_key: process.env.MATHPIX_APP_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ src: dataUrl, formats: ['text', 'latex_styled'], rm_spaces: true, idiomatic_braces: false })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || data.error) {
      const e = new Error(data.error || `Mathpix HTTP ${r.status}`);
      e.status = r.status;
      e.none = /no content|image_no_content|no math/i.test(String((data.error_info && data.error_info.id) || data.error || ''));
      throw e;
    }
    return { text: fromMathpix(data), confidence: data.confidence };
  } finally {
    clearTimeout(timer);
  }
}

let client = null;
function getClient() {
  if (client) return client;
  if (!process.env.ANTHROPIC_API_KEY) return null;
  try {
    const mod = require('@anthropic-ai/sdk');
    const Anthropic = mod.default || mod;
    client = new Anthropic({ timeout: 45000, maxRetries: 1 });
  } catch (e) {
    console.warn('[ocr] @anthropic-ai/sdk is not installed:', e.message);
    return null;
  }
  return client;
}

// simple per-IP limit so the paid reader can't be abused: 15 photos per 10 minutes
const hits = new Map();
function allowed(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  if (list.length >= 15) { hits.set(ip, list); return false; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < win)) hits.delete(k);
  return true;
}

const SYSTEM = `You transcribe photos of maths questions for a step-by-step maths solver.
Output only the question exactly as written in the image, with no solution, no commentary and no quotation marks.
Keep the instruction words (Solve, Find, Simplify, Differentiate, Prove, ...) as plain English words.
Write all mathematics in LaTeX: \\frac{a}{b}, x^{2}, \\sqrt{x}, \\sqrt[3]{x}, \\sin x, \\log_{2} x, \\int_{a}^{b} f(x)\\,dx, \\sum_{k=1}^{n}, \\lim_{x \\to a}, \\begin{pmatrix} ... \\end{pmatrix}, \\pi, \\theta, \\le, \\ge.
Write a system of equations on one line, separated by commas.
Handwriting is welcome: read it carefully and use the context of the question to resolve unclear symbols.
If the photo shows several questions, transcribe only the most complete, central one.
If there is no readable maths question in the image, output exactly NO_QUESTION.`;

const readerName = () => (mathpixSet() ? 'mathpix' : getClient() ? 'claude' : null);
router.get('/', (req, res) => res.json({ available: !!readerName(), reader: readerName() }));

router.post('/', express.json({ limit: '7mb' }), async (req, res) => {
  const reader = readerName();
  if (!reader) return res.status(503).json({ success: false, available: false, error: 'The photo reader is not set up on this server.' });
  const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
  if (!allowed(ip)) return res.status(429).json({ success: false, error: 'Too many photos in a short time. Please wait a few minutes.' });

  const m = String((req.body && req.body.image) || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return res.status(400).json({ success: false, error: 'Please send a JPEG, PNG or WebP image.' });
  if (m[2].length * 0.75 > MAX_BYTES) return res.status(413).json({ success: false, error: 'The photo is too large.' });

  if (reader === 'mathpix') {
    if (m[2].length > MATHPIX_MAX) return res.status(413).json({ success: false, error: 'The photo is too large. Please crop it closer to the question.' });
    try {
      const r = await readWithMathpix(req.body.image);
      if (!r.text) return res.status(422).json({ success: false, error: 'No maths question was found in the photo.' });
      return res.json({ success: true, text: r.text.slice(0, 2000), reader, confidence: r.confidence });
    } catch (err) {
      if (err.none) return res.status(422).json({ success: false, error: 'No maths question was found in the photo.' });
      console.warn('[ocr] mathpix failed:', err.status || '', err.message);
      return res.status(err.status === 401 || err.status === 403 ? 503 : 502).json({ success: false, error: 'The photo reader is busy. Please try again.' });
    }
  }

  const c = getClient();

  try {
    const response = await c.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } },
          { type: 'text', text: 'Transcribe the maths question in this photo.' }
        ]
      }]
    });
    if (response.stop_reason === 'refusal') return res.status(422).json({ success: false, error: 'This photo could not be read.' });
    const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    if (!text || /^NO_QUESTION\b/.test(text)) return res.status(422).json({ success: false, error: 'No maths question was found in the photo.' });
    return res.json({ success: true, text: text.slice(0, 2000), reader });
  } catch (err) {
    console.warn('[ocr] request failed:', err && (err.status || ''), err && err.message);
    const status = err && err.status === 429 ? 503 : 502;
    return res.status(status).json({ success: false, error: 'The photo reader is busy. Please try again.' });
  }
});

module.exports = router;
module.exports._fromMathpix = fromMathpix;
