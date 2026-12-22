'use strict';
/* Cost protection: free solves per day (per account, per app install and per IP), requests per
 * minute per IP, and one-time tickets so a photo that was read can be solved without counting twice. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cfg = require('./config');

fs.mkdirSync(cfg.STATE_DIR, { recursive: true, mode: 0o700 });
const stateFile = path.join(cfg.STATE_DIR, 'daily.json');
const secretFile = path.join(cfg.STATE_DIR, 'ticket.secret');

// secret for signing tickets: made once, readable only by the service user
let secret;
try { secret = fs.readFileSync(secretFile); } catch (e) {
  secret = crypto.randomBytes(32);
  fs.writeFileSync(secretFile, secret, { mode: 0o600 });
}

const today = () => new Date().toISOString().slice(0, 10);   // days change at 00:00 UTC
let daily = { day: today(), used: {} };
try { const d = JSON.parse(fs.readFileSync(stateFile, 'utf8')); if (d.day === today()) daily = d; } catch (e) { /* first start */ }
let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { fs.writeFileSync(stateFile, JSON.stringify(daily), { mode: 0o600 }); } catch (e) { console.error('[app-api] could not save daily counts'); }
  }, 500);
}
function roll() { if (daily.day !== today()) { daily = { day: today(), used: {} }; save(); } }

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 24); // no raw IDs/IPs stored
// who is asking: the account when signed in, otherwise the app install; the IP is always counted too
// (an IP may share several phones, so it gets 3x the limit, which still stops endless reinstalls)
function keys(who) {
  const k = [];
  if (who.account) k.push(['a:' + hash(who.account), cfg.FREE_DAILY_SOLVES]);
  else if (who.install) k.push(['i:' + hash(who.install), cfg.FREE_DAILY_SOLVES]);
  // no account and no app install ID: the IP itself gets the normal limit
  k.push(['p:' + hash(who.ip), k.length ? cfg.FREE_DAILY_SOLVES * 3 : cfg.FREE_DAILY_SOLVES]);
  return k;
}
function left(who) {
  roll();
  return Math.max(0, Math.min(...keys(who).map(([k, max]) => max - (daily.used[k] || 0))));
}
function take(who) {
  if (left(who) <= 0) return false;
  for (const [k] of keys(who)) daily.used[k] = (daily.used[k] || 0) + 1;
  save();
  return true;
}
function giveBack(who) {           // the call failed: the visitor keeps the free solve
  for (const [k] of keys(who)) if (daily.used[k]) daily.used[k]--;
  save();
}

// 10 requests a minute per IP
const minute = new Map();
function perMinuteOk(ip) {
  const now = Date.now();
  const list = (minute.get(ip) || []).filter(t => now - t < 60000);
  if (list.length >= cfg.PER_MINUTE) { minute.set(ip, list); return false; }
  list.push(now);
  minute.set(ip, list);
  if (minute.size > 10000) for (const [k, v] of minute) if (!v.some(t => now - t < 60000)) minute.delete(k);
  return true;
}

// a photo that was read may be solved once within 20 minutes without counting again
const usedTickets = new Map();
function ticket(question) {
  const exp = Date.now() + 20 * 60000, id = crypto.randomBytes(8).toString('hex');
  const sig = crypto.createHmac('sha256', secret).update(`${id}.${exp}`).digest('hex').slice(0, 32);
  return `${id}.${exp}.${sig}`;
}
function useTicket(t) {
  const [id, exp, sig] = String(t || '').split('.');
  if (!id || !exp || !sig || Date.now() > +exp || usedTickets.has(id)) return false;
  const good = crypto.createHmac('sha256', secret).update(`${id}.${exp}`).digest('hex').slice(0, 32);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  usedTickets.set(id, +exp);
  for (const [k, e] of usedTickets) if (Date.now() > e) usedTickets.delete(k);
  return true;
}

module.exports = { left, take, giveBack, perMinuteOk, ticket, useTicket };
