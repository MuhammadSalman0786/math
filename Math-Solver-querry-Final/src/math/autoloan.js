// Auto loan / car payment calculator (/auto-loan-calculator).
// Fixed-rate loan, monthly payments: M = P·r / (1 − (1 + r)^−n), r = annual rate / 12.
// Two modes: "price" (car price → monthly payment) and "payment" (monthly budget → car price).
// Sales tax is on the price before rebates; optionally on the price minus the trade-in value
// (the rule in most US states). The amount still owed on a trade-in is added to the loan.

function toNumber(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/^[$£€₹₨]|\s/g, '');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s) || s.length > 20) return NaN;
  return Number(s);
}
// optional money/percent field: empty → 0, otherwise a number ≥ 0
function opt(raw, name, max) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return { v: 0 };
  const v = toNumber(s);
  if (!(v >= 0)) return { error: `Enter the ${name} as a number (or leave it empty).` };
  if (v > max) return { error: `The ${name} is too large.` };
  return { v };
}
const CURRENCIES = { '$': '\\$', '£': '\\text{£}', '€': '\\text{€}', '₹': '\\text{₹}', 'Rs': '\\text{Rs }', '': '' };
function money(x) {
  const neg = x < 0; x = Math.abs(x);
  let s = (Math.round(x * 100) / 100).toFixed(2);
  const [i, d] = s.split('.');
  return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + d;
}
const pct = (x) => String(+x.toFixed(6));

function payment(P, r, n) { return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); }
function principalFor(M, r, n) { return r === 0 ? M * n : M * (1 - Math.pow(1 + r, -n)) / r; }

function solveAutoLoan(payload) {
  payload = payload || {};
  const mode = payload.mode === 'payment' ? 'payment' : 'price';
  const cur = Object.prototype.hasOwnProperty.call(CURRENCIES, payload.currency) ? payload.currency : '$';
  const C = CURRENCIES[cur], c = cur === 'Rs' ? 'Rs ' : cur;
  const K = (x) => `${C}${money(x).replace(/,/g, '{,}')}`;   // money in KaTeX
  const T = (x) => `${c}${money(x)}`;                        // money in text

  // term
  const termRaw = toNumber(payload.term);
  const years = payload.termUnit === 'years';
  if (!(termRaw > 0)) return { error: 'Enter the loan term (for example 60 months or 5 years).' };
  const n = years ? termRaw * 12 : termRaw;
  if (Math.abs(n - Math.round(n)) > 1e-9) return { error: 'The loan term must be a whole number of months.' };
  if (n > 480) return { error: 'The loan term can be at most 480 months (40 years).' };
  const N = Math.round(n);
  // rate
  const rateRaw = String(payload.rate == null ? '' : payload.rate).trim().replace(/%$/, '');
  const rate = toNumber(rateRaw);
  if (!(rate >= 0)) return { error: 'Enter the interest rate (APR) in %, for example 6.5. Use 0 for a 0% deal.' };
  if (rate > 100) return { error: 'The interest rate must be 100% or less.' };
  const r = rate / 1200;

  const fields = {};
  for (const [k, name, max] of [['incentives', 'cash incentive (rebate)', 1e9], ['down', 'down payment', 1e9], ['tradeIn', 'trade-in value', 1e9], ['owed', 'amount owed on the trade-in', 1e9], ['taxRate', 'sales tax rate', 50], ['fees', 'title, registration and other fees', 1e9]]) {
    const o = opt(payload[k], name, max);
    if (o.error) return o;
    fields[k] = o.v;
  }
  const { incentives, down, tradeIn, owed, taxRate, fees } = fields;
  const include = payload.includeTaxFees === true || payload.includeTaxFees === 'true' || payload.includeTaxFees === 1;
  const afterTrade = !(payload.taxAfterTrade === false || payload.taxAfterTrade === 'false' || payload.taxAfterTrade === 0);
  const t = taxRate / 100;
  const tradeAdj = afterTrade ? tradeIn : 0;
  const taxOn = (price) => t * Math.max(0, price - tradeAdj);

  let price, loan, M;
  if (mode === 'price') {
    price = toNumber(payload.price);
    if (!(price > 0)) return { error: 'Enter the price of the car.' };
    if (price > 1e9) return { error: 'The car price is too large.' };
    const tax0 = taxOn(price);
    loan = price - incentives - down - tradeIn + owed + (include ? tax0 + fees : 0);
    if (!(loan > 0.005)) return { error: 'There is nothing to borrow: the down payment, trade-in and rebate already cover the price.' };
    M = payment(loan, r, N);
  } else {
    M = toNumber(payload.payment);
    if (!(M > 0)) return { error: 'Enter the monthly payment you can afford.' };
    if (M > 1e8) return { error: 'The monthly payment is too large.' };
    loan = principalFor(M, r, N);
    // loan = price − incentives − down − tradeIn + owed (+ tax(price) + fees)
    if (include) {
      price = (loan + incentives + down + tradeIn - owed - fees + t * tradeAdj) / (1 + t);
      if (price < tradeAdj) price = loan + incentives + down + tradeIn - owed - fees; // trade-in above the price: no tax
    } else {
      price = loan + incentives + down + tradeIn - owed;
    }
    if (!(price > 0.005)) return { error: 'With this budget the amount owed on your trade-in and the fees use up the whole loan, so no car price is left.' };
  }
  const tax = taxOn(price);
  const upfront = down + (include ? 0 : tax + fees);
  const totalPayments = M * N;
  const interest = totalPayments - loan;
  const totalCost = price - incentives + tax + fees + interest + owed;

  // amortization, year by year
  const yearly = [];
  let bal = loan;
  for (let y = 0; y * 12 < N; y++) {
    let yi = 0, yp = 0;
    for (let m = y * 12; m < Math.min(N, y * 12 + 12); m++) {
      const i = bal * r;
      let p = M - i;
      if (m === N - 1) p = bal;
      bal -= p; yi += i; yp += p;
    }
    yearly.push({ year: y + 1, interest: yi, principal: yp, balance: Math.max(0, Math.abs(bal) < 0.005 ? 0 : bal) });
  }
  const firstInterest = loan * r;

  // one-step working (short lines, so it fits on a phone)
  const S = (x) => `${C}${(Math.abs(x - Math.round(x)) < 0.005 ? money(x).replace(/\.00$/, '') : money(x)).replace(/,/g, '{,}')}`; // input amounts
  const W = (x) => `${C}${Math.round(x).toLocaleString('en-US').replace(/,/g, '{,}')}`;                                         // table, whole units
  const taxLines = () => taxRate ? [`\\text{Tax} &= ${pct(taxRate)}\\% \\times ${S(Math.max(0, price - tradeAdj))}`, `&= ${K(tax)}`] : [];
  const rLines = [`r &= ${pct(rate)}\\% \\div 12 = ${+(r * 100).toFixed(6)}\\%`, `n &= ${N}\\ \\text{months}`];
  const lines = [];
  if (mode === 'price') {
    const parts = [];
    if (incentives) parts.push(`- ${S(incentives)}\\ \\text{rebate}`);
    if (down) parts.push(`- ${S(down)}\\ \\text{down}`);
    if (tradeIn) parts.push(`- ${S(tradeIn)}\\ \\text{trade-in}`);
    if (owed) parts.push(`+ ${S(owed)}\\ \\text{owed}`);
    if (include && tax) parts.push(`+ ${S(tax)}\\ \\text{tax}`);
    if (include && fees) parts.push(`+ ${S(fees)}\\ \\text{fees}`);
    lines.push(...taxLines());
    lines.push(`P &= ${S(price)}${parts.length ? ' ' + parts[0] : ''}`);
    parts.slice(1).forEach(x => lines.push(`&\\quad ${x}`));
    if (parts.length) lines.push(`&= ${K(loan)}`);
    lines.push(...rLines);
    if (r === 0) lines.push(`M &= P \\div n = \\mathbf{${K(M)}}`);
    else lines.push(`M &= \\frac{P\\,r}{1-(1+r)^{-n}}`, `&= \\mathbf{${K(M)}}\\ \\text{a month}`);
  } else {
    lines.push(...rLines);
    if (r === 0) lines.push(`P &= M \\times n = ${K(loan)}`);
    else lines.push(`P &= M\\,\\frac{1-(1+r)^{-n}}{r}`, `&= ${K(loan)}\\ \\text{loan}`);
    const parts = [];
    if (incentives) parts.push(`+ ${S(incentives)}\\ \\text{rebate}`);
    if (down) parts.push(`+ ${S(down)}\\ \\text{down}`);
    if (tradeIn) parts.push(`+ ${S(tradeIn)}\\ \\text{trade-in}`);
    if (owed) parts.push(`- ${S(owed)}\\ \\text{owed}`);
    if (include && fees) parts.push(`- ${S(fees)}\\ \\text{fees}`);
    if (include && taxRate) parts.push(`- \\text{tax}`);
    lines.push(`\\text{Price} &= P${parts.length ? ' ' + parts[0] : ''}`);
    parts.slice(1).forEach(x => lines.push(`&\\quad ${x}`));
    lines.push(`&= \\mathbf{${K(price)}}`);
    lines.push(...taxLines());
  }
  lines.push(`\\text{Payments} &= ${K(totalPayments)}`);
  lines.push(`\\text{Interest} &= ${K(interest)}`);
  lines.push(`\\text{Upfront} &= ${K(upfront)}`);
  lines.push(`\\text{Total cost} &= ${K(totalCost)}`);
  const step = {
    label: mode === 'price'
      ? `Loan P, monthly rate r and ${N} monthly payments at ${pct(rate)}% APR. Payments is the total of all ${N} payments; total cost = price − rebate + tax + fees + interest${owed ? ' + the amount owed on the trade-in' : ''}:`
      : `Loan you can afford with ${T(M)} a month for ${N} months at ${pct(rate)}% APR, and the car price it buys:`,
    katex: `\\begin{aligned} ${lines.join(' \\\\ ')} \\end{aligned}`
  };
  const sched = {
    label: `Amortization schedule by year (rounded to whole ${cur === '' ? 'units' : 'currency units'}):`,
    katex: `\\begin{array}{c|r|r|r} \\text{Yr} & \\text{Interest} & \\text{Principal} & \\text{Balance} \\\\ \\hline ${yearly.map(y => `${y.year} & ${W(y.interest)} & ${W(y.principal)} & ${W(y.balance)}`).join(' \\\\ ')} \\end{array}`
  };

  // two short lines, so the answer box fits on a phone
  const answer = `\\begin{array}{c} ${mode === 'price' ? `\\text{Monthly payment} = ${K(M)}` : `\\text{Car price} = ${K(price)}`} \\\\ \\small \\text{loan } ${K(loan)},\\ \\text{interest } ${K(interest)} \\end{array}`;
  return {
    answer, steps: [step, sched], oneStep: step, schedule: sched,
    mode, monthly: M, loan, price, tax, upfront, totalPayments, interest, totalCost, n: N, rate,
    firstInterest, yearly, currency: cur
  };
}

function autoLoanTitle(payload, r) {
  const c = r.currency === 'Rs' ? 'Rs ' : r.currency;
  return r.mode === 'price'
    ? `Car payment: ${c}${money(r.monthly)}/month, ${r.n} months at ${pct(r.rate)}%`
    : `Car budget: ${c}${money(r.price)} for ${c}${money(r.monthly)}/month`;
}

module.exports = { solveAutoLoan, autoLoanTitle };
