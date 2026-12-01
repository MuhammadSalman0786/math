// Blood alcohol concentration (BAC) estimate (/bac-calculator), Widmark formula:
//   BAC (%) = A / (W × r) × 100 − β × t
// A = grams of alcohol (volume × ABV × 0.789 g/mL), W = body weight in grams,
// r = Widmark factor (0.68 men, 0.55 women), β = 0.015 % per hour, t = hours since the first drink.
// An estimate for education only: it can never tell anyone that they are safe to drive.

const ETHANOL = 0.789;          // g/mL
const R = { male: 0.68, female: 0.55 };
const BETA = 0.015;             // % BAC per hour
const VOL = { ml: 1, cl: 10, l: 1000, floz: 29.5735295625, flozuk: 28.4130625, pint: 473.176473, pintuk: 568.26125 };
const VOL_TEX = { ml: 'mL', cl: 'cL', l: 'L', floz: 'US fl oz', flozuk: 'UK fl oz', pint: 'US pint', pintuk: 'UK pint' };
const NOTE = 'This is an estimate only. Food, medicines, health and how fast you drank change the real value. Never use it to decide whether you can drive: the only safe amount of alcohol before driving is none.';
const TYPES = { beer: 'Beer', wine: 'Wine', spirits: 'Spirits', other: 'Drink' };

function toNumber(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/%$/, '').trim();
  s = s.replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s) || s.length > 20) return NaN;
  return Number(s);
}
function f(x, dp = 3) { const s = x.toFixed(dp); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; }
function hm(h) {
  let mins = Math.round(h * 60);
  const H = Math.floor(mins / 60), Mn = mins % 60;
  return H ? `${H} h ${Mn} min` : `${Mn} min`;
}
// a description of what is usually seen at this BAC (summarised from published BAC charts)
function level(b) {
  if (b <= 0) return 'No alcohol left in the blood by this estimate.';
  if (b < 0.03) return 'Mild: usually few visible signs, but judgement and attention can already be affected.';
  if (b < 0.06) return 'Relaxed, lowered alertness and inhibition; judgement and coordination are affected.' + (b >= 0.05 ? ' This is at or over the 0.05% driving limit used in Scotland, most of Europe and Utah.' : '');
  if (b < 0.08) return 'Reduced coordination, reaction time, judgement and self-control. This is close to 0.08%, the legal driving limit in the US, Canada, England and Wales, and above the 0.05% limit used in Scotland, most of Europe and Utah.';
  if (b < 0.10) return 'Reduced coordination, reaction time, judgement and self-control. This is over the 0.08% legal driving limit in the US, Canada, England and Wales.';
  if (b < 0.20) return 'Clearly impaired: slow reactions, slurred speech, poor balance and loss of control.';
  if (b < 0.30) return 'Severely impaired: confusion, vomiting and possible blackouts. Get help.';
  if (b < 0.40) return 'Dangerous: risk of losing consciousness and of alcohol poisoning. This is a medical emergency.';
  return 'Life-threatening: risk of coma and death. Call emergency services now.';
}

function solveBac(payload) {
  payload = payload || {};
  const sex = payload.sex === 'female' ? 'female' : 'male';
  const w = toNumber(payload.weight);
  const wu = payload.weightUnit === 'lb' ? 'lb' : 'kg';
  if (!(w > 0)) return { error: 'Enter your body weight.' };
  const kg = wu === 'lb' ? w * 0.45359237 : w;
  if (kg < 20 || kg > 350) return { error: 'Enter a body weight between 20 and 350 kg (44 to 770 lb).' };
  const hRaw = String(payload.hours == null ? '' : payload.hours).trim(), mRaw = String(payload.minutes == null ? '' : payload.minutes).trim();
  const hh = hRaw ? toNumber(hRaw) : 0, mm = mRaw ? toNumber(mRaw) : 0;
  if (!(hh >= 0) || !(mm >= 0)) return { error: 'Enter the time since your first drink in hours and minutes.' };
  const t = hh + mm / 60;
  if (t > 72) return { error: 'The time since the first drink can be at most 72 hours.' };

  const list = Array.isArray(payload.drinks) ? payload.drinks.slice(0, 20) : [];
  let grams = 0, count = 0;
  const parts = [];
  for (let i = 0; i < list.length; i++) {
    const d = list[i] || {};
    const cRaw = String(d.count == null ? '' : d.count).trim();
    const cnt = cRaw ? toNumber(cRaw) : 0;
    if (!cRaw || cnt === 0) continue;
    if (!(cnt > 0) || cnt > 100) return { error: `Drink ${i + 1}: the number of drinks must be from 0 to 100.` };
    const v = toNumber(d.volume), u = VOL[d.unit] ? d.unit : 'ml';
    if (!(v > 0)) return { error: `Drink ${i + 1}: enter the size of one drink.` };
    const ml = v * VOL[u];
    if (ml > 5000) return { error: `Drink ${i + 1}: one drink can be at most 5 litres.` };
    const abv = toNumber(d.abv);
    if (!(abv >= 0) || abv > 100) return { error: `Drink ${i + 1}: enter the alcohol strength (ABV) as a % from 0 to 100.` };
    const g = cnt * ml * abv / 100 * ETHANOL;
    grams += g; count += cnt;
    parts.push({ type: TYPES[d.type] || 'Drink', cnt, v, u, ml, abv, g });
  }
  if (!parts.length) return { error: 'Add at least one drink (for example 2 × 330 mL beer at 5%).' };
  if (grams > 2000) return { error: 'That is far more alcohol than the calculator accepts.' };

  const r = R[sex], Wg = kg * 1000;
  const peak = grams / (Wg * r) * 100;
  const bac = Math.max(0, peak - BETA * t);
  const toZero = bac / BETA, to08 = bac > 0.08 ? (bac - 0.08) / BETA : 0, to05 = bac > 0.05 ? (bac - 0.05) / BETA : 0;
  const usStd = grams / 14, ukUnits = grams / 7.89;

  // short lines, so the working fits on a phone
  const lines = [];
  const multi = parts.length > 1;
  parts.forEach((p, i) => {
    lines.push(`${multi ? `A_{${i + 1}}` : 'A'} &= ${f(p.cnt)} \\times ${f(p.ml, 1)}\\ \\text{mL} \\times ${f(p.abv)}\\% \\times 0.789`);
    lines.push(`&= ${f(p.g, 1)}\\ \\text{g}`);
  });
  if (multi) lines.push(`A &= ${parts.map((p, i) => `A_{${i + 1}}`).join(' + ')} = ${f(grams, 1)}\\ \\text{g}`);
  lines.push(`W &= ${f(kg, 2)}\\ \\text{kg},\\ r = ${r}`);
  lines.push(`\\text{BAC} &= \\frac{A}{W \\times r} \\times 100 - 0.015\\,t`);
  lines.push(`&= ${f(peak, 4)}\\% - 0.015 \\times ${f(t, 2)}`);
  lines.push(`&= \\mathbf{${f(bac, 3)}\\%}`);
  lines.push(`&= ${f(bac * 10, 2)}\\text{‰} = ${f(bac * 1000, 0)}\\ \\text{mg/100 mL}`);
  if (bac > 0) lines.push(`t_0 &\\approx ${f(bac, 4)} \\div 0.015`, `&\\approx \\text{${hm(toZero)}}`);
  const who = sex === 'male' ? 'man' : 'woman';
  const step = { label: `Widmark estimate for a ${who} weighing ${f(w, 1)} ${wu} (r = ${r} for ${sex === 'male' ? 'men' : 'women'}), ${hm(t)} (t = ${f(t, 2)} h) after the first drink. A is the grams of alcohol (${f(usStd, 1)} US standard drinks)${bac > 0 ? '; t₀ is the time until it is back to zero' : ''}:`, katex: `\\begin{aligned} ${lines.join(' \\\\ ')} \\end{aligned}` };

  const answer = bac > 0
    ? `\\begin{array}{c} \\text{Estimated BAC} \\approx ${f(bac, 3)}\\% \\\\ \\small \\text{back to 0 in about ${hm(toZero)}} \\end{array}`
    : `\\text{Estimated BAC} \\approx 0\\%`;
  return {
    answer, steps: [step, { label: 'What this level usually means: ' + level(bac), katex: '' }, { label: NOTE, katex: '' }], oneStep: step, bac, peak, grams, drinks: count, usStd, ukUnits,
    hoursToZero: toZero, hoursTo08: to08, hoursTo05: to05, level: level(bac), kg, sex, t,
    note: NOTE
  };
}

function bacTitle(payload, r) { return `BAC estimate: ${f(r.bac, 3)}% (${f(r.usStd, 1)} drinks)`; }

module.exports = { solveBac, bacTitle, VOL };
