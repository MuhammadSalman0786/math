// Steel (and other metal) weight calculator (/steel-weight-calculator).
// weight = cross-section area × length × density (bars, tubes, sections) or
// length × width × thickness × density (plates). Corner and root radii of rolled
// sections are ignored, so the weight of angles, channels and beams is the sharp-corner value.

const UNITS = { mm: 1, cm: 10, m: 1000, in: 25.4, ft: 304.8, yd: 914.4 }; // in millimetres, exact
const UNIT_TEX = { mm: '\\text{mm}', cm: '\\text{cm}', m: '\\text{m}', in: '\\text{in}', ft: '\\text{ft}', yd: '\\text{yd}' };

// densities in kg/m³
const MATERIALS = {
  mild: { name: 'Mild steel / carbon steel', rho: 7850 },
  ss304: { name: 'Stainless steel 304', rho: 7930 },
  ss316: { name: 'Stainless steel 316', rho: 7980 },
  castiron: { name: 'Cast iron (grey)', rho: 7200 },
  aluminium: { name: 'Aluminium', rho: 2700 },
  copper: { name: 'Copper', rho: 8960 },
  brass: { name: 'Brass', rho: 8500 },
  bronze: { name: 'Bronze', rho: 8800 },
  titanium: { name: 'Titanium', rho: 4500 },
  zinc: { name: 'Zinc', rho: 7140 },
  lead: { name: 'Lead', rho: 11340 },
  acetal: { name: 'Acetal (POM plastic)', rho: 1410 }
};
const DENSITY_UNITS = { kgm3: 1, gcm3: 1000, lbin3: 27679.9047102, lbft3: 16.01846337 }; // -> kg/m³

const S3 = Math.sqrt(3);
// d = dimensions in mm. Each returns { A: area in mm² (bars) | null, V: volume mm³ (plate), tex: formula lines }
const SHAPES = {
  round: {
    name: 'Round bar', dims: ['d', 'L'], labels: { d: 'Diameter', L: 'Length' },
    area: (d) => ({ A: Math.PI / 4 * d.d ** 2, f: 'A = \\frac{\\pi}{4} D^2', n: `\\frac{\\pi}{4} \\times ${f(d.d)}^2` })
  },
  square: {
    name: 'Square bar', dims: ['a', 'L'], labels: { a: 'Side', L: 'Length' },
    area: (d) => ({ A: d.a ** 2, f: 'A = a^2', n: `${f(d.a)}^2` })
  },
  flat: {
    name: 'Flat / rectangular bar', dims: ['w', 't', 'L'], labels: { w: 'Width', t: 'Thickness', L: 'Length' },
    area: (d) => ({ A: d.w * d.t, f: 'A = w \\times t', n: `${f(d.w)} \\times ${f(d.t)}` })
  },
  hex: {
    name: 'Hexagonal bar', dims: ['s', 'L'], labels: { s: 'Width across flats', L: 'Length' },
    area: (d) => ({ A: S3 / 2 * d.s ** 2, f: 'A = \\frac{\\sqrt{3}}{2} s^2 \\quad (s = \\text{across flats})', n: `\\frac{\\sqrt{3}}{2} \\times ${f(d.s)}^2` })
  },
  octagon: {
    name: 'Octagonal bar', dims: ['s', 'L'], labels: { s: 'Width across flats', L: 'Length' },
    area: (d) => ({ A: 2 * (Math.SQRT2 - 1) * d.s ** 2, f: 'A = 2(\\sqrt{2}-1) s^2 \\quad (s = \\text{across flats})', n: `2(\\sqrt{2}-1) \\times ${f(d.s)}^2` })
  },
  pipe: {
    name: 'Round pipe / tube', dims: ['d', 't', 'L'], labels: { d: 'Outside diameter', t: 'Wall thickness', L: 'Length' },
    check: (d) => 2 * d.t <= d.d + 1e-12 || 'The wall thickness must be at most half the outside diameter.',
    area: (d) => ({ A: Math.PI / 4 * (d.d ** 2 - (d.d - 2 * d.t) ** 2), f: 'A = \\frac{\\pi}{4}\\left(D^2 - (D - 2t)^2\\right)', n: `\\frac{\\pi}{4}\\left(${f(d.d)}^2 - ${p(d.d - 2 * d.t)}^2\\right)` })
  },
  sqtube: {
    name: 'Square tube (box section)', dims: ['a', 't', 'L'], labels: { a: 'Outside side', t: 'Wall thickness', L: 'Length' },
    check: (d) => 2 * d.t <= d.a + 1e-12 || 'The wall thickness must be at most half the side.',
    area: (d) => ({ A: d.a ** 2 - (d.a - 2 * d.t) ** 2, f: 'A = a^2 - (a - 2t)^2', n: `${f(d.a)}^2 - ${p(d.a - 2 * d.t)}^2` })
  },
  recttube: {
    name: 'Rectangular tube (box section)', dims: ['w', 'h', 't', 'L'], labels: { w: 'Outside width', h: 'Outside height', t: 'Wall thickness', L: 'Length' },
    check: (d) => 2 * d.t <= Math.min(d.w, d.h) + 1e-12 || 'The wall thickness must be at most half the smaller side.',
    area: (d) => ({ A: d.w * d.h - (d.w - 2 * d.t) * (d.h - 2 * d.t), f: 'A = w h - (w - 2t)(h - 2t)', n: `${f(d.w)} \\times ${f(d.h)} - ${p(d.w - 2 * d.t)} \\times ${p(d.h - 2 * d.t)}` })
  },
  angle: {
    name: 'Angle (L section)', dims: ['a', 'b', 't', 'L'], labels: { a: 'Leg A', b: 'Leg B', t: 'Thickness', L: 'Length' },
    check: (d) => d.t <= Math.min(d.a, d.b) + 1e-12 || 'The thickness must not be more than the shorter leg.',
    area: (d) => ({ A: d.t * (d.a + d.b - d.t), f: 'A = t\\,(a + b - t)', n: `${f(d.t)} \\times (${f(d.a)} + ${f(d.b)} - ${f(d.t)})` })
  },
  channel: {
    name: 'Channel (C / U section)', dims: ['h', 'b', 'tw', 'tf', 'L'], labels: { h: 'Height (depth)', b: 'Flange width', tw: 'Web thickness', tf: 'Flange thickness', L: 'Length' },
    check: (d) => (2 * d.tf < d.h && d.tw <= d.b + 1e-12) || 'The two flanges must be thinner than the height, and the web no thicker than the flange width.',
    area: (d) => ({ A: 2 * d.b * d.tf + (d.h - 2 * d.tf) * d.tw, f: 'A = 2\\,b\\,t_f + (h - 2t_f)\\,t_w', n: `2 \\times ${f(d.b)} \\times ${f(d.tf)} + ${p(d.h - 2 * d.tf)} \\times ${f(d.tw)}` })
  },
  beam: {
    name: 'I-beam / H-beam', dims: ['h', 'b', 'tw', 'tf', 'L'], labels: { h: 'Height (depth)', b: 'Flange width', tw: 'Web thickness', tf: 'Flange thickness', L: 'Length' },
    check: (d) => (2 * d.tf < d.h && d.tw <= d.b + 1e-12) || 'The two flanges must be thinner than the height, and the web no thicker than the flange width.',
    area: (d) => ({ A: 2 * d.b * d.tf + (d.h - 2 * d.tf) * d.tw, f: 'A = 2\\,b\\,t_f + (h - 2t_f)\\,t_w', n: `2 \\times ${f(d.b)} \\times ${f(d.tf)} + ${p(d.h - 2 * d.tf)} \\times ${f(d.tw)}` })
  },
  tbar: {
    name: 'T-bar (T section)', dims: ['b', 'h', 't', 'L'], labels: { b: 'Flange width', h: 'Height', t: 'Thickness', L: 'Length' },
    check: (d) => (d.t <= d.h + 1e-12 && d.t <= d.b + 1e-12) || 'The thickness must not be more than the width or the height.',
    area: (d) => ({ A: d.b * d.t + (d.h - d.t) * d.t, f: 'A = b\\,t + (h - t)\\,t', n: `${f(d.b)} \\times ${f(d.t)} + ${p(d.h - d.t)} \\times ${f(d.t)}` })
  },
  plate: {
    name: 'Plate / sheet', dims: ['L', 'w', 't'], labels: { L: 'Length', w: 'Width', t: 'Thickness' }, plate: true
  }
};

// number -> short decimal string: 3 decimals, more for small numbers (4 significant figures)
function f(x) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0';
  const ax = Math.abs(x);
  let dp = 3;
  if (ax < 1) dp = Math.min(12, Math.max(3, 3 - Math.floor(Math.log10(ax))));
  let s = x.toFixed(dp);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
}
const p = (x) => (x < 0 ? `(${f(x)})` : f(x));
const texText = (s) => String(s).replace(/[\\{}$&#^_%~]/g, ' ');

function toNumber(raw) {
  let s = String(raw == null ? '' : raw).trim();
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s) || s.length > 20) return NaN;
  return Number(s);
}

function solveSteel(payload) {
  payload = payload || {};
  const shape = SHAPES[payload.shape] ? payload.shape : null;
  if (!shape) return { error: 'Choose a shape, for example round bar or plate.' };
  const S = SHAPES[shape];

  // density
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

  // dimensions -> mm
  const dims = payload.dims || {};
  const d = {}, conv = [];
  for (const k of S.dims) {
    const e = dims[k] || {};
    const v = toNumber(e.v), u = UNITS[e.u] ? e.u : (k === 'L' ? 'm' : 'mm');
    if (!(v > 0)) return { error: `Enter the ${S.labels[k].toLowerCase()} (a number above 0).` };
    d[k] = v * UNITS[u];
    if (d[k] > 1e9) return { error: `The ${S.labels[k].toLowerCase()} is too large.` };
    conv.push({ k, v, u, mm: d[k] });
  }
  if (S.check) { const c = S.check(d); if (c !== true) return { error: c }; }

  const qRaw = String(payload.qty == null ? '' : payload.qty).trim();
  const qty = qRaw ? toNumber(qRaw) : 1;
  if (!(qty >= 1) || qty !== Math.floor(qty) || qty > 1e6) return { error: 'The quantity must be a whole number from 1 to 1,000,000.' };
  const priceRaw = String(payload.price == null ? '' : payload.price).trim();
  const price = priceRaw ? toNumber(priceRaw) : null;
  if (priceRaw && !(price >= 0)) return { error: 'Enter the price per kg as a number, or leave it empty.' };

  const steps = [];
  const sym = (k) => ({ L: 'L', d: 'D', tw: 't_w', tf: 't_f' }[k] || k);
  const needConv = conv.some(c => c.u !== 'mm');
  steps.push({
    label: `${S.name}, ${texText(matName).toLowerCase()}. ${needConv ? 'Write every size in millimetres:' : 'The sizes in millimetres:'}`,
    katex: `\\begin{aligned} ${conv.map(c => `${sym(c.k)} &= ${f(c.v)}\\ ${UNIT_TEX[c.u]}${c.u !== 'mm' ? ` = ${f(c.mm)}\\ \\text{mm}` : ''} && \\text{(${S.labels[c.k].toLowerCase()})}`).join(' \\\\ ')} \\end{aligned}`
  });

  let Vmm3, A = null;
  if (S.plate) {
    Vmm3 = d.L * d.w * d.t;
    steps.push({ label: 'Volume of the plate = length × width × thickness:', katex: `V = ${f(d.L)} \\times ${f(d.w)} \\times ${f(d.t)} = ${f(Vmm3)}\\ \\text{mm}^3 = ${f(Vmm3 / 1000)}\\ \\text{cm}^3` });
  } else {
    const ar = S.area(d);
    A = ar.A;
    steps.push({ label: 'Cross-section area:', katex: `${ar.f} = ${ar.n} = ${f(A)}\\ \\text{mm}^2` });
    Vmm3 = A * d.L;
    steps.push({ label: 'Volume = cross-section area × length:', katex: `V = A \\times L = ${f(A)} \\times ${f(d.L)} = ${f(Vmm3)}\\ \\text{mm}^3 = ${f(Vmm3 / 1000)}\\ \\text{cm}^3` });
  }
  const gcm3 = rho / 1000;
  const kg = Vmm3 / 1000 * gcm3 / 1000; // cm³ × g/cm³ = g
  const lb = kg / 0.45359237;
  steps.push({
    label: `Weight = volume × density. Density = ${f(rho)} kg/m³ = ${f(gcm3)} g/cm³:`,
    katex: `m = ${f(Vmm3 / 1000)}\\ \\text{cm}^3 \\times ${f(gcm3)}\\ \\text{g/cm}^3 = ${f(kg * 1000)}\\ \\text{g} = ${f(kg)}\\ \\text{kg}`
  });
  steps.push({ label: 'In pounds (1 lb = 0.45359237 kg):', katex: `${f(kg)} \\div 0.45359237 = ${f(lb)}\\ \\text{lb}` });

  let perMetre = null, perM2 = null;
  if (!S.plate) {
    perMetre = A * gcm3 / 1000; // kg per metre: A mm² × 1000 mm × g/cm³ / 1000 / 1000
    steps.push({ label: 'Weight per metre (useful for ordering bars and sections):', katex: `${f(A)}\\ \\text{mm}^2 \\times 1000\\ \\text{mm} \\times ${f(gcm3)}\\ \\text{g/cm}^3 = ${f(perMetre)}\\ \\text{kg/m}\\ \\ (${f(perMetre * 0.3048 / 0.45359237)}\\ \\text{lb/ft})` });
  } else {
    perM2 = d.t * gcm3; // kg per m²: t mm × 1 m² × g/cm³
    steps.push({ label: 'Weight per square metre of this plate:', katex: `${f(d.t)}\\ \\text{mm} \\times ${f(gcm3)}\\ \\text{g/cm}^3 = ${f(perM2)}\\ \\text{kg/m}^2` });
  }

  const total = kg * qty;
  let answer = `\\text{Weight} = ${f(kg)}\\ \\text{kg}\\ \\ (${f(lb)}\\ \\text{lb})`;
  if (qty > 1) {
    steps.push({ label: `Total for ${qty} pieces:`, katex: `${f(kg)} \\times ${qty} = ${f(total)}\\ \\text{kg}\\ \\ (${f(total / 0.45359237)}\\ \\text{lb})` });
    answer = `\\text{Each} = ${f(kg)}\\ \\text{kg},\\quad \\text{Total (${qty})} = ${f(total)}\\ \\text{kg}\\ \\ (${f(total / 0.45359237)}\\ \\text{lb})`;
  }
  let cost = null;
  if (price != null) {
    cost = total * price;
    steps.push({ label: 'Cost = total weight × price per kg:', katex: `${f(total)} \\times ${f(price)} = ${cost.toFixed(2)}` });
    answer += `,\\quad \\text{Cost} = ${cost.toFixed(2)}`;
  }
  if (!S.plate && /angle|channel|beam|tbar/.test(shape)) {
    steps.push({ label: 'Note: rolled sections have rounded corners, so their table weight can differ from this sharp-corner value by a few per cent.', katex: '' });
  }
  // the whole working in one step (the website shows only this step for everyday calculators)
  const lines = [];
  if (S.plate) lines.push(`V &= L \\times w \\times t = ${f(Vmm3 / 1000)}\\ \\text{cm}^3`);
  else {
    const ar = S.area(d);
    lines.push(`A &= ${ar.n} = ${f(A)}\\ \\text{mm}^2`);
    lines.push(`V &= A \\times L = ${f(Vmm3 / 1000)}\\ \\text{cm}^3`);
  }
  lines.push(`m &= V \\times \\rho = ${f(Vmm3 / 1000)} \\times ${f(gcm3)} \\div 1000`);
  lines.push(`&= \\mathbf{${f(kg)}\\ \\text{kg}}`);
  lines.push(`&= ${f(lb)}\\ \\text{lb}`);
  if (perMetre != null) lines.push(`\\text{per metre} &= ${f(perMetre)}\\ \\text{kg/m}`);
  if (perM2 != null) lines.push(`\\text{per m}^2 &= ${f(perM2)}\\ \\text{kg/m}^2`);
  if (qty > 1) lines.push(`\\text{Total} &= ${f(kg)} \\times ${qty} = ${f(total)}\\ \\text{kg}`);
  if (cost != null) lines.push(`\\text{Cost} &= ${f(total)} \\times ${f(price)} = ${cost.toFixed(2)}`);
  const sizeTxt = conv.map(c => `${S.labels[c.k].toLowerCase()} ${f(c.v)} ${c.u}`).join(', ');
  const oneStep = { label: `${S.name}, ${texText(matName).toLowerCase()} (${f(rho)} kg/m³): ${sizeTxt}.${/angle|channel|beam|tbar/.test(shape) ? ' Sharp corners assumed (table weights of rolled sections can differ by a few per cent).' : ''}`, katex: `\\begin{aligned} ${lines.join(' \\\\ ')} \\end{aligned}` };
  return { oneStep, answer, steps, kg, lb, total, qty, cost, areaMm2: A, volumeCm3: Vmm3 / 1000, perMetre, perM2, rho, shapeName: S.name, material: matName };
}

function steelTitle(payload, r) {
  return `Steel weight: ${r.shapeName}, ${f(r.qty > 1 ? r.total : r.kg)} kg`;
}

module.exports = { solveSteel, steelTitle, SHAPES, MATERIALS, UNITS, DENSITY_UNITS };
