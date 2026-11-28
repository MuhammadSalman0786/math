// Kilograms <-> pounds converter (/kg-to-lbs-converter).
// Uses the exact international pound: 1 lb = 0.45359237 kg (since 1959), and 1 lb = 16 oz,
// 1 stone = 14 lb. Arithmetic is done on exact fractions (BigInt), so results are rounded once,
// at the end, and never pick up floating-point errors.

const LB_KG = { n: 45359237n, d: 100000000n }; // 1 lb in kg, exact
const MAX_VALUE = 1e12;

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
function R(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
const mul = (a, b) => R(a.n * b.n, a.d * b.d);
const div = (a, b) => R(a.n * b.d, a.d * b.n);
const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
const floorR = (a) => a.n / a.d; // a >= 0

// round a non-negative fraction to dp decimals (half up) -> string without trailing zeros
function round(a, dp) {
  const s = 10n ** BigInt(dp);
  const q = (a.n * s * 2n + a.d) / (2n * a.d); // floor(a*s + 1/2)
  let int = (q / s).toString(), frac = (q % s).toString().padStart(dp, '0').replace(/0+$/, '');
  return frac ? `${int}.${frac}` : int;
}
// exact decimal string if the fraction terminates within maxDp decimals, else null
function exact(a, maxDp = 14) {
  const s = 10n ** BigInt(maxDp);
  if ((a.n * s) % a.d !== 0n) return null;
  return round(a, maxDp);
}
const roundR = (a, dp) => { const s = 10n ** BigInt(dp); return R((a.n * s * 2n + a.d) / (2n * a.d), s); };
const show = (a, dp) => exact(a, dp) || '\\approx ' + round(a, dp);
const inShow = (a) => exact(a, 14) || round(a, 6); // a number the user typed
const eqShow = (a, dp) => { const e = exact(a, dp); return e ? `= ${e}` : `\\approx ${round(a, dp)}`; };
const num = (a) => Number(a.n) / Number(a.d);

// "2.5", "1,234.5", "2,5", "3/4", "2 1/2", ".5" -> exact fraction (or null)
function parseAmount(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' ');
  if (!s || s.length > 40) return null;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); // thousands separators
  else s = s.replace(',', '.');
  let m = s.match(/^(\d+) (\d+)\/(\d+)$/);
  if (m) { if (m[3] === '0' || /^0+$/.test(m[3])) return null; return add(R(BigInt(m[1])), R(BigInt(m[2]), BigInt(m[3]))); }
  m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/);
  if (m) { const a = parseAmount(m[1]), b = parseAmount(m[2]); return a && b && b.n !== 0n ? div(a, b) : null; }
  m = s.match(/^(\d*)\.?(\d*)$/);
  if (!m || (!m[1] && !m[2]) || !/^\d*\.?\d*$/.test(s) || s === '.') return null;
  const [i, f] = s.split('.');
  return R(BigInt((i || '0') + (f || '')), 10n ** BigInt((f || '').length));
}

// pounds -> "a lb b oz" with oz rounded to 2 decimals (carrying 16 oz into a pound)
function lbOz(lb) {
  let whole = floorR(lb);
  let oz = roundR(mul(sub(lb, R(whole)), R(16n)), 2);
  if (oz.n >= 16n * oz.d) { whole += 1n; oz = sub(oz, R(16n)); }
  return { lb: whole, oz };
}
function stLb(lb) {
  const st = lb.n / (lb.d * 14n);
  let rest = roundR(sub(lb, R(st * 14n)), 2);
  let s = st;
  if (rest.n >= 14n * rest.d) { s += 1n; rest = sub(rest, R(14n)); }
  return { st: s, lb: rest };
}

function solveWeight(payload) {
  const dir = payload && payload.dir === 'lb2kg' ? 'lb2kg' : 'kg2lb';
  const steps = [];
  if (dir === 'kg2lb') {
    const kg = parseAmount(payload.value);
    if (!kg) return { error: 'Enter the weight in kilograms, for example 70 or 2.5.' };
    if (num(kg) > MAX_VALUE) return { error: 'Please enter a weight below 1,000,000,000,000 kg.' };
    const lb = div(kg, LB_KG);
    const kgS = inShow(kg);
    steps.push({ label: 'One pound is exactly 0.45359237 kg, so one kilogram is:', katex: `1\\ \\text{kg} = \\frac{1}{0.45359237}\\ \\text{lb} \\approx 2.20462262\\ \\text{lb}` });
    steps.push({ label: 'Divide the kilograms by 0.45359237 (or multiply by 2.20462262):', katex: `${kgS}\\ \\text{kg} \\div 0.45359237 ${eqShow(lb, 6)}\\ \\text{lb}` });
    const lo = lbOz(lb);
    steps.push({ label: 'Pounds and ounces: keep the whole pounds and multiply the decimal part by 16 (1 lb = 16 oz):', katex: `${round(lb, 6)}\\ \\text{lb} = ${lo.lb}\\ \\text{lb} + ${round(sub(lb, R(floorR(lb))), 6)} \\times 16\\ \\text{oz} \\approx ${lo.lb}\\ \\text{lb}\\ ${round(lo.oz, 2)}\\ \\text{oz}` });
    const sl = stLb(lb);
    steps.push({ label: 'Stones and pounds (UK body weight, 1 st = 14 lb):', katex: `${round(lb, 6)} \\div 14 \\Rightarrow ${sl.st}\\ \\text{st}\\ ${round(sl.lb, 2)}\\ \\text{lb}` });
    const out = round(lb, 4);
    const oneStep = { label: 'One pound is exactly 0.45359237 kg, so divide the kilograms by 0.45359237:', katex: `\\begin{aligned} ${kgS}\\ \\text{kg} \\div 0.45359237 &${eqShow(lb, 4)}\\ \\text{lb} \\\\ &\\approx ${lo.lb}\\ \\text{lb}\\ ${round(lo.oz, 2)}\\ \\text{oz} \\\\ &\\approx ${sl.st}\\ \\text{st}\\ ${round(sl.lb, 2)}\\ \\text{lb} \\end{aligned}` };
    return { oneStep,
      answer: `${kgS}\\ \\text{kg} ${eqShow(lb, 4)}\\ \\text{lb}\\ \\ (${lo.lb}\\ \\text{lb}\\ ${round(lo.oz, 2)}\\ \\text{oz})`,
      steps, value: num(lb), out, lbs: lo.lb.toString(), oz: round(lo.oz, 2), st: sl.st.toString(), stLb: round(sl.lb, 2), dir
    };
  }
  // pounds (and optional ounces) -> kilograms
  const rawLb = String(payload.value == null ? '' : payload.value).trim(), rawOz = String(payload.oz == null ? '' : payload.oz).trim();
  if (!rawLb && !rawOz) return { error: 'Enter the weight in pounds, for example 150 or 2.5.' };
  const lbIn = rawLb ? parseAmount(rawLb) : R(0n);
  if (!lbIn) return { error: 'Enter the weight in pounds as a number, for example 150 or 2.5.' };
  const ozIn = rawOz ? parseAmount(rawOz) : R(0n);
  if (!ozIn) return { error: 'Enter the ounces as a number, for example 8.' };
  const lb = add(lbIn, div(ozIn, R(16n)));
  if (lb.n === 0n && !rawLb) return { error: 'Enter the weight in pounds, for example 150 or 2.5.' };
  if (num(lb) > MAX_VALUE) return { error: 'Please enter a weight below 1,000,000,000,000 lb.' };
  if (ozIn.n !== 0n) {
    steps.push({ label: 'Change the ounces to pounds (16 oz = 1 lb) and add them:', katex: `${inShow(lbIn)}\\ \\text{lb} + \\frac{${inShow(ozIn)}}{16}\\ \\text{lb} ${eqShow(lb, 8)}\\ \\text{lb}` });
  }
  const kg = mul(lb, LB_KG);
  const lbS = exact(lb, 8) || round(lb, 8);
  steps.push({ label: 'One pound is exactly 0.45359237 kg (the international pound):', katex: `1\\ \\text{lb} = 0.45359237\\ \\text{kg}` });
  steps.push({ label: 'Multiply the pounds by 0.45359237:', katex: `${lbS}\\ \\text{lb} \\times 0.45359237 ${eqShow(kg, 10)}\\ \\text{kg}` });
  const g = mul(kg, R(1000n));
  steps.push({ label: 'In grams (1 kg = 1000 g):', katex: `${round(kg, 10)}\\ \\text{kg} \\times 1000 ${eqShow(g, 3)}\\ \\text{g}` });
  const lbLabel = ozIn.n !== 0n ? `${inShow(lbIn)}\\ \\text{lb}\\ ${inShow(ozIn)}\\ \\text{oz}` : `${lbS}\\ \\text{lb}`;
  const oneStep = { label: ozIn.n !== 0n ? 'Add the ounces as pounds (16 oz = 1 lb), then multiply by 0.45359237 (1 lb = 0.45359237 kg):' : 'One pound is exactly 0.45359237 kg, so multiply the pounds by 0.45359237:', katex: `\\begin{aligned} ${ozIn.n !== 0n ? `${inShow(lbIn)} + \\tfrac{${inShow(ozIn)}}{16} &${eqShow(lb, 8)}\\ \\text{lb} \\\\ ` : ''}${lbS}\\ \\text{lb} \\times 0.45359237 &${eqShow(kg, 4)}\\ \\text{kg} \\\\ &\\approx ${round(g, 2)}\\ \\text{g} \\end{aligned}` };
  return { oneStep,
    answer: `${lbLabel} ${eqShow(kg, 4)}\\ \\text{kg}`,
    steps, value: num(kg), out: round(kg, 4), grams: round(g, 2), dir
  };
}

function weightTitle(payload, result) {
  if (result.dir === 'kg2lb') return `${String(payload.value).trim()} kg = ${result.out} lb`;
  const oz = String(payload.oz == null ? '' : payload.oz).trim();
  return `${String(payload.value || '0').trim()} lb${oz ? ' ' + oz + ' oz' : ''} = ${result.out} kg`;
}

module.exports = { solveWeight, weightTitle, parseAmount };
