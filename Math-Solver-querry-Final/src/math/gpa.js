// GPA calculator (/gpa-calculator): GPA = total quality points ÷ total credit hours,
// optionally combined with a previous CGPA. Grades are letters (on the chosen scale) or grade points.

const SCALES = {
  '4': { max: 4, name: '4.0 scale', grades: { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'D-': 0.7, 'F': 0 } },
  '4.33': { max: 4.33, name: '4.33 scale (A+ = 4.33)', grades: { 'A+': 4.33, 'A': 4.0, 'A-': 3.67, 'B+': 3.33, 'B': 3.0, 'B-': 2.67, 'C+': 2.33, 'C': 2.0, 'C-': 1.67, 'D+': 1.33, 'D': 1.0, 'D-': 0.67, 'F': 0 } }
};
const MAX_COURSES = 30;
// US high-school weighted GPA: the usual extra points for harder classes (schools differ; F gets no bonus)
const WEIGHT_BONUS = { regular: 0, honors: 0.5, ap: 1 };
const TYPE_NAME = { regular: 'Regular', honors: 'Honors', ap: 'AP/IB' };

const r2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
// up to 4 decimals without trailing zeros
const fmt = (x) => String(Math.round((x + Number.EPSILON) * 10000) / 10000);
const texText = (s) => String(s).replace(/[\\{}$&#^_%~]/g, ' ').replace(/\s+/g, ' ').trim();

function toNumber(raw) {
  const s = String(raw == null ? '' : raw).trim().replace(/,/g, '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return NaN;
  return Number(s);
}

function solveGpa(payload) {
  const scale = SCALES[String(payload.scale || '4')] || SCALES['4'];
  const mode = payload.mode === 'points' ? 'points' : 'letter';
  const list = Array.isArray(payload.courses) ? payload.courses.slice(0, MAX_COURSES + 1) : [];
  if (list.length > MAX_COURSES) return { error: `Please enter at most ${MAX_COURSES} courses.` };

  const rows = [];
  for (let i = 0; i < list.length; i++) {
    const c = list[i] || {};
    const name = texText(String(c.name || '').slice(0, 40)) || `Course ${i + 1}`;
    const creditsRaw = String(c.credits == null ? '' : c.credits).trim();
    const gradeRaw = String(c.grade == null ? '' : c.grade).trim().toUpperCase().replace(/−|–/g, '-');
    if (!creditsRaw && !gradeRaw) continue; // empty row
    const credits = toNumber(creditsRaw);
    if (!(credits > 0) || credits > 30) return { error: `${name}: credit hours must be a number above 0 (for example 3).` };
    let points;
    let label;
    if (mode === 'letter') {
      if (!(gradeRaw in scale.grades)) return { error: `${name}: choose a letter grade (A+, A, A-, B+ … F).` };
      points = scale.grades[gradeRaw];
      label = gradeRaw;
    } else {
      points = toNumber(gradeRaw);
      if (!(points >= 0) || points > scale.max) return { error: `${name}: grade points must be from 0 to ${scale.max}.` };
      label = fmt(points);
    }
    const type = payload.weighted && WEIGHT_BONUS[c.type] !== undefined ? c.type : 'regular';
    const bonus = payload.weighted && points > 0 ? WEIGHT_BONUS[type] : 0;
    rows.push({ name, credits, points, label, qp: credits * points, type, wpoints: points + bonus, wqp: credits * (points + bonus) });
  }
  if (!rows.length) return { error: 'Add at least one course with its credit hours and grade.' };

  const totalCredits = rows.reduce((s, r) => s + r.credits, 0);
  const totalQp = rows.reduce((s, r) => s + r.qp, 0);
  const gpa = totalQp / totalCredits;

  const steps = [];
  if (mode === 'letter') {
    const used = [...new Set(rows.map(r => r.label))];
    steps.push({ label: `Grade points on the ${scale.name}:`, katex: used.map(g => `\\text{${g}} = ${fmt(scale.grades[g])}`).join(',\\quad ') });
  }
  const weighted = !!payload.weighted;
  if (weighted) {
    const totalWqp = rows.reduce((s, r) => s + r.wqp, 0);
    const wgpa = totalWqp / totalCredits;
    const wtable = `\\begin{array}{l|c|c|c|c|c} \\text{Course} & \\text{Credits} & \\text{Grade} & \\text{Type} & \\text{Points} & \\text{Weighted} \\\\ \\hline ${rows.map(r => `\\text{${r.name}} & ${fmt(r.credits)} & \\text{${r.label}} & \\text{${TYPE_NAME[r.type]}} & ${fmt(r.points)} & ${fmt(r.wpoints)}`).join(' \\\\ ')} \\end{array}`;
    steps.push({ label: 'Weighted GPA adds extra points for harder classes: Honors +0.5 and AP/IB +1.0 (the most common US rule; an F gets no extra points). Check your school\'s own rule.', katex: wtable });
    steps.push({ label: 'Quality points = credits × points, for both GPAs:', katex: `\\begin{aligned} \\text{Unweighted} &= ${rows.map(r => `${fmt(r.credits)} \\times ${fmt(r.points)}`).join(' + ')} = ${fmt(totalQp)} \\\\ \\text{Weighted} &= ${rows.map(r => `${fmt(r.credits)} \\times ${fmt(r.wpoints)}`).join(' + ')} = ${fmt(totalWqp)} \\end{aligned}` });
    steps.push({ label: 'Add the credits:', katex: `\\text{Total credits} = ${rows.map(r => fmt(r.credits)).join(' + ')} = ${fmt(totalCredits)}` });
    steps.push({ label: 'Divide each total by the credits:', katex: `\\begin{aligned} \\text{Unweighted GPA} &= \\frac{${fmt(totalQp)}}{${fmt(totalCredits)}} = ${fmt(gpa)} \\approx \\mathbf{${r2(gpa).toFixed(2)}} \\\\ \\text{Weighted GPA} &= \\frac{${fmt(totalWqp)}}{${fmt(totalCredits)}} = ${fmt(wgpa)} \\approx \\mathbf{${r2(wgpa).toFixed(2)}} \\end{aligned}` });
    let answer = `\\text{Unweighted GPA} = ${r2(gpa).toFixed(2)},\\quad \\text{Weighted GPA} = ${r2(wgpa).toFixed(2)}`;
    const pgR = String(payload.prevGpa == null ? '' : payload.prevGpa).trim(), pcR = String(payload.prevCredits == null ? '' : payload.prevCredits).trim();
    if (pgR || pcR) {
      const pg = toNumber(pgR), pc = toNumber(pcR);
      if (!(pg >= 0) || pg > scale.max + 1) return { error: `Previous weighted GPA must be from 0 to ${scale.max + 1}.` };
      if (!(pc > 0) || pc > 400) return { error: 'Previous credits must be a number above 0.' };
      const cum = (pg * pc + totalWqp) / (pc + totalCredits);
      steps.push({ label: 'Cumulative weighted GPA = (previous weighted GPA × previous credits + new weighted quality points) ÷ all credits:', katex: `\\frac{${fmt(pg)} \\times ${fmt(pc)} + ${fmt(totalWqp)}}{${fmt(pc)} + ${fmt(totalCredits)}} = ${fmt(cum)} \\approx \\mathbf{${r2(cum).toFixed(2)}}` });
      answer += `,\\quad \\text{Cumulative} = ${r2(cum).toFixed(2)}`;
    }
    return { answer, steps, gpa: r2(wgpa), count: rows.length, credits: totalCredits };
  }

  const table = `\\begin{array}{l|c|c|c} \\text{Course} & \\text{Credits} & \\text{Grade} & \\text{Quality points} \\\\ \\hline ${rows.map(r => `\\text{${r.name}} & ${fmt(r.credits)} & ${mode === 'letter' ? `\\text{${r.label}}\\ (${fmt(r.points)})` : fmt(r.points)} & ${fmt(r.credits)} \\times ${fmt(r.points)} = ${fmt(r.qp)}`).join(' \\\\ ')} \\end{array}`;
  steps.push({ label: 'Quality points of each course = credit hours × grade points:', katex: table });
  steps.push({ label: 'Add the credit hours:', katex: `\\text{Total credits} = ${rows.map(r => fmt(r.credits)).join(' + ')} = ${fmt(totalCredits)}` });
  steps.push({ label: 'Add the quality points:', katex: `\\text{Total quality points} = ${rows.map(r => fmt(r.qp)).join(' + ')} = ${fmt(totalQp)}` });
  steps.push({ label: 'Divide total quality points by total credits:', katex: `\\text{GPA} = \\frac{${fmt(totalQp)}}{${fmt(totalCredits)}} = ${fmt(gpa)} \\approx \\mathbf{${r2(gpa).toFixed(2)}}` });

  let answer = `\\text{GPA} = ${r2(gpa).toFixed(2)}`;

  // cumulative GPA with earlier semesters
  const prevGpaRaw = String(payload.prevGpa == null ? '' : payload.prevGpa).trim();
  const prevCrRaw = String(payload.prevCredits == null ? '' : payload.prevCredits).trim();
  if (prevGpaRaw || prevCrRaw) {
    const pg = toNumber(prevGpaRaw), pc = toNumber(prevCrRaw);
    if (!(pg >= 0) || pg > scale.max) return { error: `Previous CGPA must be from 0 to ${scale.max}.` };
    if (!(pc > 0) || pc > 400) return { error: 'Previous credit hours must be a number above 0.' };
    const prevQp = pg * pc;
    const cum = (prevQp + totalQp) / (pc + totalCredits);
    steps.push({ label: 'Quality points from earlier semesters = previous CGPA × previous credits:', katex: `${fmt(pg)} \\times ${fmt(pc)} = ${fmt(prevQp)}` });
    steps.push({ label: 'Cumulative GPA (CGPA) = all quality points ÷ all credits:', katex: `\\text{CGPA} = \\frac{${fmt(prevQp)} + ${fmt(totalQp)}}{${fmt(pc)} + ${fmt(totalCredits)}} = \\frac{${fmt(prevQp + totalQp)}}{${fmt(pc + totalCredits)}} = ${fmt(cum)} \\approx \\mathbf{${r2(cum).toFixed(2)}}` });
    answer += `,\\quad \\text{CGPA} = ${r2(cum).toFixed(2)}`;
  }
  return { answer, steps, gpa: r2(gpa), count: rows.length, credits: totalCredits };
}

module.exports = { solveGpa, GPA_SCALES: SCALES };
