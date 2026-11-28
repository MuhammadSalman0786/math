// Pipe weight calculator (/pipe-weight-calculator).
// Ring area A = π/4 (OD² − ID²) = π t (OD − t); weight = A × length × density.
// Sizes: outside diameter with wall thickness or inside diameter, or a standard steel pipe
// size (NPS with Schedule 40 or 80, ASME B36.10M outside diameters and walls in inches).

const { MATERIALS, UNITS, DENSITY_UNITS } = require('./steelweight');
const UNIT_TEX = { mm: '\\text{mm}', cm: '\\text{cm}', m: '\\text{m}', in: '\\text{in}', ft: '\\text{ft}', yd: '\\text{yd}' };

// NPS: [OD in, Sch 40 wall in, Sch 80 wall in]
const NPS = {
  '1/8': [0.405, 0.068, 0.095], '1/4': [0.540, 0.088, 0.119], '3/8': [0.675, 0.091, 0.126], '1/2': [0.840, 0.109, 0.147],
  '3/4': [1.050, 0.113, 0.154], '1': [1.315, 0.133, 0.179], '1-1/4': [1.660, 0.140, 0.191], '1-1/2': [1.900, 0.145, 0.200],
  '2': [2.375, 0.154, 0.218], '2-1/2': [2.875, 0.203, 0.276], '3': [3.500, 0.216, 0.300], '4': [4.500, 0.237, 0.337],
  '5': [5.563, 0.258, 0.375], '6': [6.625, 0.280, 0.432], '8': [8.625, 0.322, 0.500], '10': [10.750, 0.365, 0.594],
  '12': [12.750, 0.406, 0.688]
};

function f(x) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0';
  const ax = Math.abs(x);
  let dp = 3;
  if (ax < 1) dp = Math.min(12, Math.max(3, 3 - Math.floor(Math.log10(ax))));
  let s = x.toFixed(dp);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s;
}
function toNumber(raw) {
  let s = String(raw == null ? '' : raw).trim();
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s) || s.length > 20) return NaN;
  return Number(s);
}
const texText = (s) => String(s).replace(/[\\{}$&#^_%~]/g, ' ');

function readSize(e, name, defUnit) {
  e = e || {};
  const v = toNumber(e.v), u = UNITS[e.u] ? e.u : defUnit;
  if (!(v > 0)) return { error: `Enter the ${name} (a number above 0).` };
  const mm = v * UNITS[u];
  if (mm > 1e9) return { error: `The ${name} is too large.` };
  return { v, u, mm };
}

function solvePipe(payload) {
  payload = payload || {};
  let rho, matName;
  if (payload.material === 'custom') {
    const dv = toNumber(payload.density), du = DENSITY_UNITS[payload.densityUnit] ? payload.densityUnit : 'kgm3';
    if (!(dv > 0)) return { error: 'Enter the density of your material, for example 7850 kg/m³.' };
    rho = dv * DENSITY_UNITS[du];
    if (rho > 30000) return { error: 'That density is too high. The densest metals are about 22,600 kg/m³.' };
    matName = 'Custom material';
  } else {
    const m = MATERIALS[payload.material] || MATERIALS.mild;
    rho = m.rho; matName = m.name;
  }

  let od, wall, sizeTxt, sizeLines;
  if (payload.mode === 'nps') {
    const row = NPS[payload.nps];
    const sch = payload.sch === '80' ? '80' : '40';
    if (!row) return { error: 'Choose a standard pipe size (NPS).' };
    od = row[0] * 25.4; wall = row[sch === '80' ? 2 : 1] * 25.4;
    sizeTxt = `NPS ${payload.nps}" Schedule ${sch} (OD ${row[0]} in, wall ${row[sch === '80' ? 2 : 1]} in)`;
    sizeLines = [`D &= ${row[0]}\\ \\text{in} = ${f(od)}\\ \\text{mm}`, `t &= ${row[sch === '80' ? 2 : 1]}\\ \\text{in} = ${f(wall)}\\ \\text{mm}`];
  } else {
    const o = readSize(payload.od, 'outside diameter', 'mm');
    if (o.error) return o;
    od = o.mm;
    if (payload.mode === 'id') {
      const i = readSize(payload.id, 'inside diameter', 'mm');
      if (i.error) return i;
      if (!(i.mm < od)) return { error: 'The inside diameter must be smaller than the outside diameter.' };
      wall = (od - i.mm) / 2;
      sizeTxt = `outside diameter ${f(o.v)} ${o.u}, inside diameter ${f(i.v)} ${i.u}`;
      sizeLines = [`D &= ${f(od)}\\ \\text{mm}`, `d &= ${f(i.mm)}\\ \\text{mm}`, `t &= \\tfrac{D - d}{2} = ${f(wall)}\\ \\text{mm}`];
    } else {
      const w = readSize(payload.wall, 'wall thickness', 'mm');
      if (w.error) return w;
      if (2 * w.mm > od + 1e-12) return { error: 'The wall thickness must be at most half the outside diameter.' };
      wall = w.mm;
      sizeTxt = `outside diameter ${f(o.v)} ${o.u}, wall ${f(w.v)} ${w.u}`;
      sizeLines = [`D &= ${f(od)}\\ \\text{mm}`, `t &= ${f(wall)}\\ \\text{mm}`];
    }
  }
  const L = readSize(payload.L, 'length', 'm');
  if (L.error) return L;

  const qRaw = String(payload.qty == null ? '' : payload.qty).trim();
  const qty = qRaw ? toNumber(qRaw) : 1;
  if (!(qty >= 1) || qty !== Math.floor(qty) || qty > 1e6) return { error: 'The quantity must be a whole number from 1 to 1,000,000.' };
  const priceRaw = String(payload.price == null ? '' : payload.price).trim();
  const price = priceRaw ? toNumber(priceRaw) : null;
  if (priceRaw && !(price >= 0)) return { error: 'Enter the price per kg as a number, or leave it empty.' };

  const idMm = od - 2 * wall;
  const A = Math.PI * wall * (od - wall);            // mm²
  const gcm3 = rho / 1000;
  const perMetre = A * gcm3 / 1000;                  // kg/m
  const kg = perMetre * L.mm / 1000;
  const lb = kg / 0.45359237;
  const lbft = perMetre * 0.3048 / 0.45359237;
  const total = kg * qty;
  const cost = price != null ? total * price : null;
  const litres = Math.PI / 4 * idMm * idMm * L.mm / 1e6; // inside volume

  const lines = [
    ...sizeLines,
    `A &= \\pi\\, t\\,(D - t) = ${f(A)}\\ \\text{mm}^2`,
    `\\text{per metre} &= ${f(A)} \\times ${f(gcm3)} \\div 1000`,
    `&= ${f(perMetre)}\\ \\text{kg/m}`,
    `&= ${f(lbft)}\\ \\text{lb/ft}`,
    `m &= ${f(perMetre)} \\times ${f(L.mm / 1000)}\\ \\text{m} = \\mathbf{${f(kg)}\\ \\text{kg}}`,
    `&= ${f(lb)}\\ \\text{lb}`
  ];
  if (qty > 1) lines.push(`\\text{Total} &= ${f(kg)} \\times ${qty} = ${f(total)}\\ \\text{kg}`);
  if (cost != null) lines.push(`\\text{Cost} &= ${f(total)} \\times ${f(price)} = ${cost.toFixed(2)}`);
  lines.push(`\\text{Inside} &= ${f(litres)}\\ \\text{litres (water)}`);
  const step = { label: `${texText(matName)} pipe (${f(rho)} kg/m³), ${sizeTxt}, length ${f(L.v)} ${L.u}:`, katex: `\\begin{aligned} ${lines.join(' \\\\ ')} \\end{aligned}` };

  let answer = qty > 1
    ? `\\text{Each} = ${f(kg)}\\ \\text{kg},\\quad \\text{Total (${qty})} = ${f(total)}\\ \\text{kg}\\ \\ (${f(total / 0.45359237)}\\ \\text{lb})`
    : `\\text{Weight} = ${f(kg)}\\ \\text{kg}\\ \\ (${f(lb)}\\ \\text{lb})`;
  if (cost != null) answer += `,\\quad \\text{Cost} = ${cost.toFixed(2)}`;
  return { answer, steps: [step], oneStep: step, kg, lb, perMetre, lbft, total, cost, qty, odMm: od, wallMm: wall, idMm, litres };
}

function pipeTitle(payload, r) {
  const size = payload.mode === 'nps' ? `NPS ${payload.nps} Sch ${payload.sch === '80' ? 80 : 40}` : `${f(r.odMm)} × ${f(r.wallMm)} mm`;
  return `Pipe weight: ${size}, ${f(r.qty > 1 ? r.total : r.kg)} kg`;
}

module.exports = { solvePipe, pipeTitle, NPS };
