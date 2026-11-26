// UK degree classification calculator (/degree-classification-calculator).
// Each year's mark is the credit-weighted average of its modules; the overall mark combines
// Year 2 and the final year with the chosen weights, then the usual boundaries give the class.

const MAX_MODULES = 16;
const CLASSES = [
  { min: 70, name: 'First-Class Honours (1st)' },
  { min: 60, name: 'Upper Second-Class Honours (2:1)' },
  { min: 50, name: 'Lower Second-Class Honours (2:2)' },
  { min: 40, name: 'Third-Class Honours (3rd)' }
];

const fmt = (x) => String(Math.round((x + Number.EPSILON) * 100) / 100);
const texText = (s) => String(s).replace(/[\\{}$&#^_%~]/g, ' ').replace(/\s+/g, ' ').trim();
function toNumber(raw) {
  const s = String(raw == null ? '' : raw).trim().replace(/%$/, '').replace(/,/g, '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return NaN;
  return Number(s);
}

function readYear(list, yearName) {
  const rows = [];
  const arr = Array.isArray(list) ? list.slice(0, MAX_MODULES + 1) : [];
  if (arr.length > MAX_MODULES) return { error: `${yearName}: please enter at most ${MAX_MODULES} modules.` };
  for (let i = 0; i < arr.length; i++) {
    const m = arr[i] || {};
    const name = texText(String(m.name || '').slice(0, 40)) || `Module ${i + 1}`;
    const cr = String(m.credits == null ? '' : m.credits).trim(), mk = String(m.mark == null ? '' : m.mark).trim();
    if (!mk) continue; // a module without a mark is skipped (credits are pre-filled)
    const credits = cr ? toNumber(cr) : NaN;
    const mark = toNumber(mk);
    if (!(credits > 0) || credits > 120) return { error: `${yearName}, ${name}: credits must be a number above 0 (for example 20).` };
    if (!(mark >= 0) || mark > 100) return { error: `${yearName}, ${name}: the mark must be a percentage from 0 to 100.` };
    rows.push({ name, credits, mark });
  }
  return { rows };
}

function yearSteps(rows, title, sym, steps) {
  const credits = rows.reduce((s, r) => s + r.credits, 0);
  const sum = rows.reduce((s, r) => s + r.credits * r.mark, 0);
  const avg = sum / credits;
  steps.push({
    label: `${title}: average = Σ(credits × mark) ÷ Σ credits`,
    katex: `\\begin{array}{l|c|c} \\text{Module} & \\text{Credits} & \\text{Mark} \\\\ \\hline ${rows.map(r => `\\text{${r.name}} & ${fmt(r.credits)} & ${fmt(r.mark)}\\%`).join(' \\\\ ')} \\end{array}`
  });
  steps.push({
    label: `${title} average:`,
    katex: `${sym} = \\frac{${rows.map(r => `${fmt(r.credits)} \\times ${fmt(r.mark)}`).join(' + ')}}{${rows.map(r => fmt(r.credits)).join(' + ')}} = \\frac{${fmt(sum)}}{${fmt(credits)}} = ${fmt(avg)}\\%`
  });
  return avg;
}

function classify(mark) {
  return CLASSES.find(c => mark >= c.min) || { min: 0, name: 'Fail' };
}

function solveDegree(payload) {
  const y2 = readYear(payload.year2, 'Year 2');
  if (y2.error) return y2;
  const y3 = readYear(payload.year3, 'Final year');
  if (y3.error) return y3;
  if (!y3.rows.length && !y2.rows.length) return { error: 'Enter the mark (%) of at least one module.' };

  const steps = [];
  let overall;
  if (y2.rows.length && y3.rows.length) {
    let w2 = toNumber(payload.w2), w3 = toNumber(payload.w3);
    if (!(w2 >= 0) || !(w3 >= 0) || w2 + w3 <= 0) return { error: 'Enter the weights of Year 2 and the final year, for example 33 and 67.' };
    const a2 = yearSteps(y2.rows, 'Year 2', 'Y_2', steps);
    const a3 = yearSteps(y3.rows, 'Final year', 'Y_3', steps);
    const total = w2 + w3;
    overall = (w2 * a2 + w3 * a3) / total;
    const f2 = fmt(w2 / total * 100), f3 = fmt(w3 / total * 100);
    steps.push({
      label: `Combine the years with the weights Year 2 = ${f2}% and final year = ${f3}%:`,
      katex: `\\text{Overall} = \\frac{${fmt(w2)} \\times ${fmt(a2)} + ${fmt(w3)} \\times ${fmt(a3)}}{${fmt(w2)} + ${fmt(w3)}} = ${fmt(overall)}\\%`
    });
  } else {
    const only = y3.rows.length ? y3.rows : y2.rows;
    overall = yearSteps(only, y3.rows.length ? 'Final year' : 'Year 2', y3.rows.length ? 'Y_3' : 'Y_2', steps);
    steps.push({ label: `Only one year has marks, so the overall mark is that year's average: ${fmt(overall)}%.`, katex: '' });
  }

  const cls = classify(overall);
  steps.push({
    label: 'Compare with the usual UK boundaries:',
    katex: '\\begin{array}{l|l} 70\\%+ & \\text{First} \\\\ 60\\text{–}69\\% & \\text{2:1} \\\\ 50\\text{–}59\\% & \\text{2:2} \\\\ 40\\text{–}49\\% & \\text{Third} \\\\ \\text{below } 40\\% & \\text{Fail} \\end{array}'
  });
  steps.push({ label: `${fmt(overall)}% gives:`, katex: `\\text{${cls.name}}` });
  // borderline: up to 2 marks under the next boundary
  const next = [...CLASSES].reverse().find(c => c.min > overall);
  if (next && next.min - overall <= 2) {
    steps.push({ label: `This is borderline: within ${fmt(next.min - overall)} marks of ${next.name.replace(/ \(.*\)/, '')}. Many universities round marks such as 69.5% up, or look at your best modules or final-year marks in a borderline case, so check your university's rules.`, katex: '' });
  }
  steps.push({ label: 'Weights and rules differ between universities (some count the final year only, some 40/60 or 1:2). Use the weights from your course handbook.', katex: '' });

  return {
    answer: `${fmt(overall)}\\% \\Rightarrow \\text{${cls.name}}`,
    steps,
    overall: Math.round(overall * 100) / 100,
    cls: cls.name
  };
}

module.exports = { solveDegree };
