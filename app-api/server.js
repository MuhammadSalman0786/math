'use strict';
/* app-api: the Android app's photo solving, typed-question fallback and "Explain more".
 * Listens on 127.0.0.1 only; Nginx forwards https://allmathsolver.com/api/app/ here.
 *
 *   GET  /api/app/status      -> { photo: true|false, freeLeft, freeLimit }
 *   POST /api/app/photo/read  { image: "data:image/jpeg;base64,..." } -> { question, topic, difficulty, ticket, freeLeft }
 *   POST /api/app/solve       { question, ticket?, difficulty? } -> { answer, steps:[{label,katex}], topic, freeLeft }
 *   POST /api/app/explain     { question, answer } -> same shape as solve
 *
 * Every answer is HTTP 200 with { success: true, ... } or { success: false, message } where message is
 * one short friendly sentence for the user. No raw errors ever leave this service.
 */
const crypto = require('crypto');
const express = require('express');
const cfg = require('./config');
const limits = require('./limits');
const claude = require('./claude');

const MSG = {
  unavailable: 'Photo solving is temporarily unavailable.',
  explainOff: 'More explanation is not available right now. Please try again later.',
  solveOff: "We couldn't solve this one right now. Please try again later.",
  limit: 'Daily limit reached, try again tomorrow.',
  busy: 'Too many requests. Please wait a minute and try again.',
  badPhoto: 'Please choose a photo (JPG, PNG, WebP or HEIC) under 5 MB.',
  unread: "We couldn't read this photo, please try a clearer one.",
  noMaths: "We couldn't find a maths question in this photo. Try a closer photo of just the question.",
  unsolved: "We couldn't solve this one. Try rewriting it or use the Photo option.",
  noQuestion: 'Please type a maths question first.',
};

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', false);
app.use(express.json({ limit: '8mb' }));
app.use((err, req, res, next) => res.json({ success: false, message: err && err.type === 'entity.too.large' ? MSG.badPhoto : MSG.unsolved }));
app.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex'); next(); });

// ------------------------------------------------------------------ who is asking
const accountCache = new Map(); // sha256(token) -> { email, until }
async function whoIs(req) {
  // Nginx sets X-Real-IP to the visitor's address (this service is not reachable any other way)
  const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || '');
  const install = /^[A-Za-z0-9-]{16,64}$/.test(req.headers['x-install-id'] || '') ? req.headers['x-install-id'] : null;
  let account = null;
  const auth = String(req.headers.authorization || '');
  if (/^Bearer\s+\S{10,}$/.test(auth)) {
    const key = crypto.createHash('sha256').update(auth).digest('hex');
    const hit = accountCache.get(key);
    if (hit && hit.until > Date.now()) account = hit.email;
    else {
      // the website checks its own login token (read only; nothing on the website changes)
      try {
        const r = await fetch(`${cfg.WEBSITE}/api/auth/me`, { headers: { Authorization: auth }, signal: AbortSignal.timeout(3000) });
        const d = await r.json();
        account = d && d.success && d.user && d.user.email ? String(d.user.email).toLowerCase() : null;
      } catch (e) { account = null; }
      accountCache.set(key, { email: account, until: Date.now() + 10 * 60000 });
      if (accountCache.size > 5000) accountCache.clear();
    }
  }
  return { ip, install, account };
}

const freeLeft = (who) => limits.left(who);
// the "temporarily unavailable" message for the feature that was used
function offMsg(req) {
  if (req.path.endsWith('/explain')) return MSG.explainOff;
  if (req.path.endsWith('/solve') && !(req.body && req.body.ticket)) return MSG.solveOff; // typed question (photo questions carry a ticket)
  return MSG.unavailable;
}

function guard(handler) {
  return async (req, res) => {
    try {
      const who = await whoIs(req);
      if (!limits.perMinuteOk(who.ip)) return res.json({ success: false, message: MSG.busy });
      await handler(req, res, who);
    } catch (e) {
      if (e && e.unavailable) return res.json({ success: false, unavailable: true, message: offMsg(req) });
      console.error('[app-api] unexpected:', e && e.message);
      if (!res.headersSent) res.json({ success: false, message: MSG.unsolved });
    }
  };
}

// ------------------------------------------------------------------ photo checks (type by its first bytes, not by its name)
function photoFrom(dataUrl) {
  const m = String(dataUrl || '').match(/^data:(image\/(?:jpeg|jpg|png|webp|heic|heif));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > cfg.MAX_IMAGE_BYTES) return null;
  let type = null;
  if (buf[0] === 0xff && buf[1] === 0xd8) type = 'image/jpeg';
  else if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) type = 'image/png';
  else if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') type = 'image/webp';
  else if (buf.slice(4, 8).toString() === 'ftyp') type = 'heic'; // the app turns HEIC photos into JPEG before sending
  if (!type || type === 'heic') return null;
  return { type, base64: buf.toString('base64') };
}

// ------------------------------------------------------------------ routes
const r = express.Router();

r.get('/status', async (req, res) => {
  const who = await whoIs(req);
  res.json({ success: true, photo: claude.available(), freeLeft: freeLeft(who), freeLimit: cfg.FREE_DAILY_SOLVES });
});

r.post('/photo/read', guard(async (req, res, who) => {
  if (!claude.available()) return res.json({ success: false, unavailable: true, message: offMsg(req) });
  const photo = photoFrom(req.body && req.body.image);
  if (!photo) return res.json({ success: false, message: MSG.badPhoto, freeLeft: freeLeft(who) });
  if (!limits.take(who)) return res.json({ success: false, limit: true, message: MSG.limit, freeLeft: 0 });
  let out = null;
  try { out = await claude.readPhoto(photo.type, photo.base64); } catch (e) { limits.giveBack(who); throw e; }
  if (!out || !out.question) {
    limits.giveBack(who);
    return res.json({ success: false, message: out ? MSG.noMaths : MSG.unread, freeLeft: freeLeft(who) });
  }
  // the next solve of this photo is part of the same free solve
  res.json({ success: true, ...out, ticket: limits.ticket(out.question), freeLeft: freeLeft(who) });
}));

r.post('/solve', guard(async (req, res, who) => {
  const q = String((req.body && req.body.question) || '').trim().slice(0, 1000);
  if (!q) return res.json({ success: false, message: MSG.noQuestion });
  if (!claude.available()) return res.json({ success: false, unavailable: true, message: offMsg(req) });
  const paidByPhoto = limits.useTicket(req.body.ticket);
  if (!paidByPhoto && !limits.take(who)) return res.json({ success: false, limit: true, message: MSG.limit, freeLeft: 0 });
  const difficulty = paidByPhoto && ['easy', 'hard'].includes(req.body.difficulty) ? req.body.difficulty : claude.difficultyOf(q);
  let out = null;
  try { out = await claude.solve(q, difficulty); } catch (e) { if (!paidByPhoto) limits.giveBack(who); throw e; }
  if (!out) { if (!paidByPhoto) limits.giveBack(who); return res.json({ success: false, message: MSG.unsolved, freeLeft: freeLeft(who) }); }
  res.json({ success: true, answer: out.answer, steps: out.steps, topic: out.topic, title: q.slice(0, 120), freeLeft: freeLeft(who) });
}));

r.post('/explain', guard(async (req, res, who) => {
  const q = String((req.body && req.body.question) || '').trim().slice(0, 1000);
  const a = String((req.body && req.body.answer) || '').trim().slice(0, 500);
  if (!q) return res.json({ success: false, message: MSG.noQuestion });
  if (!claude.available()) return res.json({ success: false, unavailable: true, message: offMsg(req) });
  if (!limits.take(who)) return res.json({ success: false, limit: true, message: MSG.limit, freeLeft: 0 });
  let out = null;
  try { out = await claude.explain(q, a); } catch (e) { limits.giveBack(who); throw e; }
  if (!out) { limits.giveBack(who); return res.json({ success: false, message: "We couldn't explain this one right now. Please try again later.", freeLeft: freeLeft(who) }); }
  res.json({ success: true, answer: out.answer, steps: out.steps, topic: out.topic, title: q.slice(0, 120), freeLeft: freeLeft(who) });
}));

app.use('/api/app', r);
app.use((req, res) => res.status(404).json({ success: false, message: 'Not found.' }));

app.listen(cfg.PORT, cfg.HOST, () => {
  console.log(`[app-api] listening on ${cfg.HOST}:${cfg.PORT}; key ${cfg.hasKey() ? 'set' : 'NOT set (paid features off)'}; free solves/day ${cfg.FREE_DAILY_SOLVES}`);
});
