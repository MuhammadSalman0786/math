'use strict';
/* Daily totals of Claude API use and the estimated cost.
 *   sudo -u appapi node /opt/app-api/usage.js          (last 14 days)
 *   sudo -u appapi node /opt/app-api/usage.js 30       (last 30 days) */
const fs = require('fs');
const path = require('path');
const cfg = require('./config');

// $ per 1M tokens (input, output) - Anthropic's list prices; update here if they change
const PRICE = { 'claude-haiku-5-5': [0.10, 0.50], 'claude-sonnet-5-5': [2.00, 10.00] };
const days = Math.max(1, parseInt(process.argv[2], 10) || 14);
const files = fs.readdirSync(cfg.STATE_DIR).filter(f => /^usage-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f)).sort().slice(-days);
if (!files.length) { console.log('No requests logged yet.'); process.exit(0); }

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('day', 12) + pad('requests', 10) + pad('ok', 6) + pad('failed', 8) + pad('photo', 7) + pad('solve', 7) + pad('explain', 9) + pad('haiku', 7) + pad('sonnet', 8) + pad('tokens in', 11) + pad('tokens out', 12) + 'cost $');
let total = 0;
for (const f of files) {
  const t = { n: 0, ok: 0, fail: 0, read: 0, solve: 0, explain: 0, haiku: 0, sonnet: 0, in: 0, out: 0, cost: 0, billing: 0 };
  for (const line of fs.readFileSync(path.join(cfg.STATE_DIR, f), 'utf8').split('\n')) {
    if (!line) continue;
    let e; try { e = JSON.parse(line); } catch (x) { continue; }
    t.n++; e.ok ? t.ok++ : t.fail++;
    t[e.kind] = (t[e.kind] || 0) + 1;
    if (/haiku/.test(e.model)) t.haiku++; else t.sonnet++;
    t.in += e.in || 0; t.out += e.out || 0;
    const p = PRICE[e.model] || [0, 0];
    t.cost += ((e.in || 0) * p[0] + (e.out || 0) * p[1]) / 1e6;
    if (e.error === 'billing' || e.error === 'key') t.billing++;
  }
  total += t.cost;
  console.log(pad(f.slice(6, 16), 12) + pad(t.n, 10) + pad(t.ok, 6) + pad(t.fail, 8) + pad(t.read, 7) + pad(t.solve, 7) + pad(t.explain, 9) + pad(t.haiku, 7) + pad(t.sonnet, 8) + pad(t.in, 11) + pad(t.out, 12) + t.cost.toFixed(4) + (t.billing ? `   <- ${t.billing} billing/key errors` : ''));
}
console.log(`\nTotal for these days: $${total.toFixed(4)} (estimate from token counts; the Claude Console shows the exact bill)`);
