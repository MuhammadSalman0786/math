// Matrix calculator (/matrix-calculator): exact fraction arithmetic and the working for every operation.
// Entries may be whole numbers, decimals or fractions (3, -2.5, 3/4). Eigenvalues are handed to the
// main solver, which already explains them for 2×2 and 3×3 matrices.

const MAX = 6; // rows / columns accepted by the server (the page offers up to 5)

// ---------------------------------------------------------------- exact fractions (BigInt)
const babs = (a) => (a < 0n ? -a : a);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; }
function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('Division by zero');
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const ZERO = Q(0), ONE = Q(1);
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const neg = (a) => Q(-a.n, a.d);
const isZero = (a) => a.n === 0n;
const isOne = (a) => a.n === 1n && a.d === 1n;
const eq = (a, b) => a.n === b.n && a.d === b.d;

function parseEntry(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/−/g, '-').replace(/\s+/g, '');
  if (s === '') return ZERO; // an empty box counts as 0
  if (s.length > 24) throw new Error(`"${raw}" is too long`);
  let m = /^([+-]?)(\d+)\/(\d+)$/.exec(s);
  if (m) { if (m[3] === '0' || /^0+$/.test(m[3])) throw new Error(`"${raw}" divides by zero`); return Q(BigInt(m[1] + m[2]), BigInt(m[3])); }
  m = /^([+-]?)(\d*)\.?(\d*)$/.exec(s);
  if (m && (m[2] || m[3])) {
    const frac = m[3] || '';
    return Q(BigInt(m[1] + (m[2] || '0') + frac), 10n ** BigInt(frac.length));
  }
  throw new Error(`"${raw}" is not a number. Use whole numbers, decimals or fractions such as 3/4.`);
}

function tex(a) {
  if (a.d === 1n) return a.n.toString();
  const s = a.n < 0n ? '-' : '';
  return `${s}\\frac{${babs(a.n)}}{${a.d}}`;
}
// a factor written in front of something ("3", "-\frac{1}{2}"), with brackets when negative inside a sum
const texP = (a) => (a.n < 0n ? `(${tex(a)})` : tex(a));
function num(a) { const v = Number(a.n) / Number(a.d); return Number.isFinite(v) ? v : NaN; }

const mtex = (M) => `\\begin{pmatrix} ${M.map(r => r.map(tex).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const vtex = (M) => `\\begin{vmatrix} ${M.map(r => r.map(tex).join(' & ')).join(' \\\\ ')} \\end{vmatrix}`;
// [A | B] augmented matrix
function augTex(M, split) {
  const cols = 'c'.repeat(split) + '|' + 'c'.repeat(M[0].length - split);
  return `\\left(\\begin{array}{${cols}} ${M.map(r => r.map(tex).join(' & ')).join(' \\\\ ')} \\end{array}\\right)`;
}

const copy = (M) => M.map(r => r.slice());
const size = (M) => `${M.length}\\times${M[0].length}`;
const sizeTxt = (M) => `${M.length} × ${M[0].length}`;
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));

function parseMatrix(raw, name) {
  if (!Array.isArray(raw) || !raw.length) throw new Error(`Matrix ${name} is empty.`);
  if (raw.length > MAX) throw new Error(`Matrix ${name} can have at most ${MAX} rows.`);
  const cols = Array.isArray(raw[0]) ? raw[0].length : 0;
  if (!cols || cols > MAX) throw new Error(`Matrix ${name} must have 1 to ${MAX} columns.`);
  return raw.map((row, i) => {
    if (!Array.isArray(row) || row.length !== cols) throw new Error(`Every row of matrix ${name} must have ${cols} entries.`);
    return row.map((v, j) => {
      try { return parseEntry(v); } catch (e) { throw new Error(`Matrix ${name}, row ${i + 1}, column ${j + 1}: ${e.message}`); }
    });
  });
}

// ---------------------------------------------------------------- row reduction with recorded steps
// Returns { R, ops: [{label, M}], pivots, swaps, scale } where det(A) = (-1)^swaps * scale * det(R)
function rowReduce(A, opts = {}) {
  const M = copy(A);
  const rows = M.length, cols = opts.cols || M[0].length;
  const ops = [];
  const pivots = [];
  let swaps = 0, scale = ONE;
  const show = (label) => ops.push({ label, M: copy(M) });
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = -1;
    for (let i = r; i < rows; i++) if (!isZero(M[i][c])) { p = i; break; }
    if (p < 0) continue;
    if (p !== r) {
      [M[p], M[r]] = [M[r], M[p]];
      swaps++;
      show(`Swap rows: $R_{${r + 1}} \\leftrightarrow R_{${p + 1}}$`);
    }
    if (!opts.echelonOnly && !isOne(M[r][c])) {
      const f = M[r][c];
      M[r] = M[r].map(v => div(v, f));
      scale = mul(scale, f);
      const r1 = div(ONE, f);
      show(`Make the pivot 1: $R_{${r + 1}} \\to ${isOne(neg(r1)) ? '-' : tex(r1)}R_{${r + 1}}$`);
    }
    const piv = M[r][c];
    const parts = [];
    for (let i = opts.echelonOnly ? r + 1 : 0; i < rows; i++) {
      if (i === r || isZero(M[i][c])) continue;
      const f = div(M[i][c], piv);
      M[i] = M[i].map((v, j) => sub(v, mul(f, M[r][j])));
      parts.push(`R_{${i + 1}} \\to R_{${i + 1}} ${f.n < 0n ? '+' : '-'} ${isOne(Q(babs(f.n), f.d)) ? '' : tex(Q(babs(f.n), f.d))}R_{${r + 1}}`);
    }
    if (parts.length) show(`Clear the rest of column ${c + 1}: $${parts.join(',\\ ')}$`);
    pivots.push(c);
    r++;
  }
  return { R: M, ops, pivots, swaps, scale };
}

function opsToSteps(ops, start, aug) {
  return ops.map(o => ({ label: o.label, katex: aug ? augTex(o.M, aug) : mtex(o.M) }));
}

// ---------------------------------------------------------------- determinant
function detValue(A) {
  const n = A.length;
  if (n === 1) return A[0][0];
  const { R, swaps, scale, pivots } = rowReduce(A);
  if (pivots.length < n) return ZERO;
  let d = scale;
  if (swaps % 2) d = neg(d);
  return d;
}

function minor(A, i, j) { return A.filter((_, r) => r !== i).map(row => row.filter((_, c) => c !== j)); }

function detSteps(A) {
  const n = A.length;
  const steps = [{ label: `Matrix $A$ (${sizeTxt(A)}):`, katex: `A = ${mtex(A)}` }];
  if (n === 1) {
    steps.push({ label: 'The determinant of a 1 × 1 matrix is its only entry:', katex: `\\det A = ${tex(A[0][0])}` });
    return { d: A[0][0], steps };
  }
  if (n === 2) {
    const [[a, b], [c, d]] = A;
    const ad = mul(a, d), bc = mul(b, c), r = sub(ad, bc);
    steps.push({ label: 'For a 2 × 2 matrix use $\\det A = ad - bc$:', katex: `\\det A = ${vtex(A)} = (${tex(a)})(${tex(d)}) - (${tex(b)})(${tex(c)})` });
    steps.push({ label: 'Multiply:', katex: `= ${tex(ad)} - ${texP(bc)}` });
    steps.push({ label: 'Subtract:', katex: `\\det A = ${tex(r)}` });
    return { d: r, steps };
  }
  if (n === 3) {
    steps.push({ label: 'Expand along the first row (cofactor expansion): signs $+,\\ -,\\ +$', katex: `\\det A = a_{11}M_{11} - a_{12}M_{12} + a_{13}M_{13}` });
    let total = ZERO;
    const terms = [];
    for (let j = 0; j < 3; j++) {
      const m = minor(A, 0, j);
      const md = sub(mul(m[0][0], m[1][1]), mul(m[0][1], m[1][0]));
      steps.push({ label: `Minor $M_{1${j + 1}}$ (cross out row 1 and column ${j + 1}):`, katex: `M_{1${j + 1}} = ${vtex(m)} = (${tex(m[0][0])})(${tex(m[1][1])}) - (${tex(m[0][1])})(${tex(m[1][0])}) = ${tex(md)}` });
      const term = mul(A[0][j], md);
      total = j === 1 ? sub(total, term) : add(total, term);
      terms.push({ a: A[0][j], md, term, sign: j === 1 ? '-' : '+' });
    }
    steps.push({ label: 'Put the minors together:', katex: `\\det A = ${terms.map((t, k) => `${k ? ` ${t.sign} ` : ''}(${tex(t.a)})(${tex(t.md)})`).join('')}` });
    steps.push({ label: 'Simplify:', katex: `\\det A = ${terms.map((t, k) => `${k ? ` ${t.sign} ` : ''}${k ? texP(t.term) : tex(t.term)}`).join('')} = ${tex(total)}` });
    return { d: total, steps };
  }
  // 4×4 and larger: row reduce to upper triangular form
  steps.push({ label: 'Use row operations to make the matrix upper triangular. Swapping two rows changes the sign of the determinant; adding a multiple of one row to another does not change it.', katex: '' });
  const { R, ops, swaps, pivots } = rowReduce(A, { echelonOnly: true });
  opsToSteps(ops).forEach(s => steps.push(s));
  if (pivots.length < n) {
    steps.push({ label: 'A row of zeros appeared, so the determinant is 0:', katex: '\\det A = 0' });
    return { d: ZERO, steps };
  }
  let d = ONE;
  for (let i = 0; i < n; i++) d = mul(d, R[i][i]);
  if (swaps % 2) d = neg(d);
  steps.push({ label: `Multiply the diagonal entries${swaps ? ` and change the sign ${swaps} time${swaps > 1 ? 's' : ''} for the row swap${swaps > 1 ? 's' : ''}` : ''}:`, katex: `\\det A = ${swaps % 2 ? '-' : ''}${R.map((r, i) => texP(r[i])).join(' \\cdot ')} = ${tex(d)}` });
  return { d, steps };
}

// ---------------------------------------------------------------- the operations
function needSquare(A, what) { if (A.length !== A[0].length) throw new Error(`${what} needs a square matrix, but A is ${sizeTxt(A)}. Make the number of rows equal to the number of columns.`); }

function opAddSub(A, B, minus) {
  if (A.length !== B.length || A[0].length !== B[0].length) throw new Error(`To ${minus ? 'subtract' : 'add'} matrices they must be the same size, but A is ${sizeTxt(A)} and B is ${sizeTxt(B)}.`);
  const sym = minus ? '-' : '+';
  const C = A.map((r, i) => r.map((v, j) => (minus ? sub(v, B[i][j]) : add(v, B[i][j]))));
  const work = `\\begin{pmatrix} ${A.map((r, i) => r.map((v, j) => `${tex(v)} ${sym} ${texP(B[i][j])}`).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
  return {
    answer: `A ${sym} B = ${mtex(C)}`,
    steps: [
      { label: `Both matrices are ${sizeTxt(A)}, so they can be ${minus ? 'subtracted' : 'added'}:`, katex: `A = ${mtex(A)},\\quad B = ${mtex(B)}` },
      { label: `${minus ? 'Subtract' : 'Add'} the entries in the same position:`, katex: `A ${sym} B = ${work}` },
      { label: 'Simplify each entry:', katex: `A ${sym} B = ${mtex(C)}` }
    ]
  };
}

function multiply(A, B) {
  return A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => add(s, mul(v, B[k][j])), ZERO)));
}

function opMul(A, B) {
  if (A[0].length !== B.length) throw new Error(`A × B needs the number of columns of A (${A[0].length}) to equal the number of rows of B (${B.length}).`);
  const C = multiply(A, B);
  const steps = [
    { label: `A is ${sizeTxt(A)} and B is ${sizeTxt(B)}, so A × B is ${A.length} × ${B[0].length}:`, katex: `A = ${mtex(A)},\\quad B = ${mtex(B)}` },
    { label: 'Each entry is (row of A) · (column of B): multiply matching entries and add.', katex: '' }
  ];
  const cells = A.length * B[0].length;
  const work = A.map((r, i) => B[0].map((_, j) => r.map((v, k) => `${texP(v)}\\cdot${texP(B[k][j])}`).join(' + ')));
  if (cells <= 9) {
    A.forEach((r, i) => B[0].forEach((_, j) => steps.push({ label: `Row ${i + 1} · column ${j + 1}:`, katex: `c_{${i + 1}${j + 1}} = ${work[i][j]} = ${tex(C[i][j])}` })));
  } else {
    steps.push({ label: 'Working:', katex: `A \\times B = \\begin{pmatrix} ${work.map(r => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}` });
  }
  steps.push({ label: 'Result:', katex: `A \\times B = ${mtex(C)}` });
  return { answer: `A \\times B = ${mtex(C)}`, steps };
}

function opScalar(A, k) {
  const C = A.map(r => r.map(v => mul(k, v)));
  return {
    answer: `${texP(k)}A = ${mtex(C)}`,
    steps: [
      { label: 'Matrix and number:', katex: `k = ${tex(k)},\\quad A = ${mtex(A)}` },
      { label: 'Multiply every entry by k:', katex: `${texP(k)}A = \\begin{pmatrix} ${A.map(r => r.map(v => `${texP(k)}\\cdot${texP(v)}`).join(' & ')).join(' \\\\ ')} \\end{pmatrix}` },
      { label: 'Simplify:', katex: `${texP(k)}A = ${mtex(C)}` }
    ]
  };
}

function inverseOf(A) {
  const n = A.length;
  const aug = A.map((r, i) => r.concat(identity(n)[i]));
  const { R, ops, pivots } = rowReduce(aug, { cols: n });
  if (pivots.length < n) return { inv: null, ops, aug };
  return { inv: R.map(r => r.slice(n)), ops, aug };
}

function opInverse(A) {
  needSquare(A, 'The inverse');
  const n = A.length;
  if (n === 2) {
    const [[a, b], [c, d]] = A;
    const det = sub(mul(a, d), mul(b, c));
    const steps = [
      { label: 'Matrix A:', katex: `A = ${mtex(A)}` },
      { label: 'Find the determinant $ad - bc$:', katex: `\\det A = (${tex(a)})(${tex(d)}) - (${tex(b)})(${tex(c)}) = ${tex(det)}` }
    ];
    if (isZero(det)) {
      steps.push({ label: 'The determinant is 0, so A has no inverse (it is singular).', katex: 'A^{-1}\\ \\text{does not exist}' });
      return { answer: 'A^{-1}\\ \\text{does not exist (}\\det A = 0\\text{)}', steps };
    }
    const adj = [[d, neg(b)], [neg(c), a]];
    const inv = adj.map(r => r.map(v => div(v, det)));
    steps.push({ label: 'For a 2 × 2 matrix: swap a and d, change the signs of b and c, and divide by the determinant.', katex: `A^{-1} = \\frac{1}{\\det A}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix} = \\frac{1}{${tex(det)}}${mtex(adj)}` });
    steps.push({ label: 'Divide each entry:', katex: `A^{-1} = ${mtex(inv)}` });
    steps.push({ label: 'Check: $A \\times A^{-1} = I$', katex: `${mtex(A)}${mtex(inv)} = ${mtex(multiply(A, inv))}` });
    return { answer: `A^{-1} = ${mtex(inv)}`, steps };
  }
  const { inv, ops, aug } = inverseOf(A);
  const steps = [
    { label: 'Matrix A:', katex: `A = ${mtex(A)}` },
    { label: 'Write A next to the identity matrix and use row operations (Gauss–Jordan) until the left side becomes I. The right side is then $A^{-1}$.', katex: augTex(aug, n) }
  ];
  opsToSteps(ops, null, n).forEach(s => steps.push(s));
  if (!inv) {
    steps.push({ label: 'The left side has a row of zeros, so it can never become I: A has no inverse (det A = 0).', katex: 'A^{-1}\\ \\text{does not exist}' });
    return { answer: 'A^{-1}\\ \\text{does not exist (}\\det A = 0\\text{)}', steps };
  }
  steps.push({ label: 'The right side is the inverse:', katex: `A^{-1} = ${mtex(inv)}` });
  steps.push({ label: 'Check: $A \\times A^{-1} = I$', katex: `A \\times A^{-1} = ${mtex(multiply(A, inv))}` });
  return { answer: `A^{-1} = ${mtex(inv)}`, steps };
}

function opPower(A, n) {
  needSquare(A, 'A power');
  if (!Number.isInteger(n) || n < -10 || n > 20) throw new Error('The power n must be a whole number from -10 to 20.');
  const steps = [{ label: 'Matrix A:', katex: `A = ${mtex(A)}` }];
  let base = A;
  if (n === 0) {
    const I = identity(A.length);
    steps.push({ label: 'Any square matrix to the power 0 is the identity matrix:', katex: `A^{0} = I = ${mtex(I)}` });
    return { answer: `A^{0} = ${mtex(I)}`, steps };
  }
  if (n < 0) {
    const { inv } = inverseOf(A);
    if (!inv) throw new Error('A negative power needs the inverse of A, but det A = 0, so A has no inverse.');
    steps.push({ label: `A negative power means a power of the inverse: $A^{${n}} = (A^{-1})^{${-n}}$`, katex: `A^{-1} = ${mtex(inv)}` });
    base = inv;
  }
  const k = Math.abs(n);
  const name = n < 0 ? '(A^{-1})' : 'A';
  let P = base;
  for (let i = 2; i <= k; i++) {
    P = multiply(P, base);
    if (k <= 6 || i === k) steps.push({ label: `${i === 2 ? 'Multiply the matrix by itself' : 'Multiply by the matrix again'}:`, katex: `${name}^{${i}} = ${name}^{${i - 1}}\\times ${name} = ${mtex(P)}` });
  }
  if (k > 6) steps.splice(steps.length - 1, 0, { label: `Keep multiplying by the matrix, ${k} factors in total:`, katex: '' });
  return { answer: `A^{${n}} = ${mtex(P)}`, steps };
}

function opTranspose(A) {
  const T = A[0].map((_, j) => A.map(r => r[j]));
  return {
    answer: `A^{T} = ${mtex(T)}`,
    steps: [
      { label: `Matrix A (${sizeTxt(A)}):`, katex: `A = ${mtex(A)}` },
      { label: 'Write each row of A as a column (row 1 becomes column 1, and so on):', katex: `A^{T} = ${mtex(T)}` },
      { label: `The transpose is ${sizeTxt(T)}.`, katex: '' }
    ]
  };
}

function opTrace(A) {
  needSquare(A, 'The trace');
  const d = A.map((r, i) => r[i]);
  const t = d.reduce(add, ZERO);
  return {
    answer: `\\operatorname{tr}(A) = ${tex(t)}`,
    steps: [
      { label: 'Matrix A:', katex: `A = ${mtex(A)}` },
      { label: 'The trace is the sum of the main diagonal entries (top left to bottom right):', katex: `\\operatorname{tr}(A) = ${d.map((v, i) => (i ? (v.n < 0n ? ` ${tex(v)}`.replace(' -', ' - ') : ` + ${tex(v)}`) : tex(v))).join('')} = ${tex(t)}` }
    ]
  };
}

function opRref(A, wantRank) {
  const { R, ops, pivots } = rowReduce(A);
  const steps = [
    { label: `Matrix A (${sizeTxt(A)}):`, katex: `A = ${mtex(A)}` },
    { label: 'Use row operations: make each pivot 1 and clear the other entries in its column.', katex: '' }
  ];
  opsToSteps(ops).forEach(s => steps.push(s));
  if (!ops.length) steps.push({ label: 'A is already in reduced row echelon form.', katex: '' });
  steps.push({ label: 'Reduced row echelon form:', katex: `\\operatorname{rref}(A) = ${mtex(R)}` });
  const rank = pivots.length;
  if (wantRank) {
    steps.push({ label: `Count the non-zero rows (the pivots are in column${rank === 1 ? '' : 's'} ${pivots.map(p => p + 1).join(', ') || '—'}):`, katex: `\\operatorname{rank}(A) = ${rank}` });
    return { answer: `\\operatorname{rank}(A) = ${rank}`, steps };
  }
  steps.push({ label: `Rank = number of non-zero rows = ${rank}.`, katex: '' });
  return { answer: `\\operatorname{rref}(A) = ${mtex(R)}`, steps };
}

function opDet(A) {
  needSquare(A, 'The determinant');
  const { d, steps } = detSteps(A);
  steps.push({ label: isZero(d) ? 'The determinant is 0, so A is singular (it has no inverse).' : 'The determinant is not 0, so A is invertible.', katex: '' });
  return { answer: `\\det A = ${tex(d)}`, steps };
}

function opEigen(A) {
  needSquare(A, 'Eigenvalues');
  if (A.length > 3) throw new Error('Eigenvalues are worked out for 2 × 2 and 3 × 3 matrices.');
  if (A.length === 1) {
    return { answer: `\\lambda = ${tex(A[0][0])}`, steps: [{ label: 'For a 1 × 1 matrix the eigenvalue is its only entry:', katex: `\\lambda = ${tex(A[0][0])}` }] };
  }
  const q = `eigenvalues of ${mtex(A)}`;
  const r = require('../controllers/solverController')._solveExpression(q);
  if (!r || !r.answer || /Try writing|Sorry|Please type/i.test(r.answer)) throw new Error('These eigenvalues could not be worked out exactly.');
  return { answer: r.answer, steps: r.steps };
}

const OPS = {
  add: { name: 'A + B', two: true }, sub: { name: 'A − B', two: true }, mul: { name: 'A × B', two: true },
  scalar: { name: 'k × A' }, power: { name: 'Aⁿ' }, det: { name: 'det(A)' }, inverse: { name: 'A⁻¹' },
  transpose: { name: 'Aᵀ' }, rank: { name: 'rank(A)' }, rref: { name: 'RREF of A' }, trace: { name: 'trace(A)' },
  eigen: { name: 'Eigenvalues of A' }
};

// payload: { op, a: [[...]], b: [[...]], k, n }
function solveMatrix(payload) {
  const op = String(payload.op || 'det');
  if (!OPS[op]) return { error: 'Please choose a matrix operation.' };
  try {
    const A = parseMatrix(payload.a, 'A');
    let res;
    if (OPS[op].two) {
      const B = parseMatrix(payload.b, 'B');
      res = op === 'mul' ? opMul(A, B) : opAddSub(A, B, op === 'sub');
    } else if (op === 'scalar') {
      let k;
      try { k = parseEntry(payload.k); } catch (e) { throw new Error(`The number k: ${e.message}`); }
      res = opScalar(A, k);
    } else if (op === 'power') {
      const n = Number(String(payload.n == null ? '' : payload.n).trim().replace(/−/g, '-'));
      res = opPower(A, n);
    } else if (op === 'det') res = opDet(A);
    else if (op === 'inverse') res = opInverse(A);
    else if (op === 'transpose') res = opTranspose(A);
    else if (op === 'trace') res = opTrace(A);
    else if (op === 'rank') res = opRref(A, true);
    else if (op === 'rref') res = opRref(A, false);
    else if (op === 'eigen') res = opEigen(A);
    res.steps = res.steps.filter(s => s.label || s.katex);
    return res;
  } catch (e) {
    return { error: e.message };
  }
}

function matrixTitle(payload) {
  const op = OPS[payload.op] ? OPS[payload.op].name : 'Matrix';
  const dim = (M) => (Array.isArray(M) && Array.isArray(M[0]) ? `${M.length}×${M[0].length}` : '?');
  return `Matrix: ${op} (${dim(payload.a)}${OPS[payload.op] && OPS[payload.op].two ? `, ${dim(payload.b)}` : ''})`;
}

module.exports = { solveMatrix, matrixTitle, parseEntry, _detValue: detValue, _tex: tex, _num: num, _eq: eq };
