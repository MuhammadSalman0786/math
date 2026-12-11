// Mixed numbers: "5 - 2 1/3" and 5-2\frac{1}{3} mean 2 + 1/3, not 2 × 1/3.
// Each one is rewritten as an improper fraction before the question is solved.

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// returns { query, queries, list: ["2\\frac{1}{3} = \\frac{7}{3}", ...] }; list is empty when there is nothing to rewrite;
// queries holds the same question in the forms worth trying, best first
function rewriteMixed(q) {
  const list = [];
  const improper = (w, n, d) => {
    if (w.length > 9 || n.length > 9 || d.length > 9) return null;
    const N = +n, D = +d;
    if (!(+w > 0 && N > 0 && N < D)) return null; // 2 5/3 is not a mixed number
    const top = +w * D + N, g = gcd(top, D);
    const line = `${+w}\\frac{${N}}{${D}} = \\frac{${top / g}}{${D / g}}`;
    if (!list.includes(line)) list.push(line);
    return [top / g, D / g];
  };
  // 2\frac{1}{3}: the digit may follow a command such as \div, but not a letter, a power, an index,
  // a decimal point or a root (\sqrt2\frac{1}{3} is a product)
  let out = q.replace(/(\\[a-zA-Z]+\s*|\d,(?=\d{3}(?!\d))|[A-Za-z_.}^]\s*)?(\d+)\s*\\frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/g, (m, pre = '', w, n, d) => {
    if (/^(?:[A-Za-z_.^}]|\d,)/.test(pre) && !/^[A-Za-z}]\s+$/.test(pre)) return m;
    if (/^\\(?:sqrt|to|rightarrow)\s*$/.test(pre)) return m;
    const f = improper(w, n, d);
    return f ? `${pre}(\\frac{${f[0]}}{${f[1]}})` : m;
  });
  // 2 1/3 in plain text, except where the space separates two values (a list of data, a matrix row, a limit)
  const data = /\b(?:mean|median|mode|average|range|variance|deviation|quartiles?|data)\b/i.test(q) && !/,/.test(q);
  if (!data && !/[[;&]/.test(q)) {
    out = out.replace(/(^|[^\w.^)}\s]\s*|[A-Za-z]{2,}\s+)(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.^])/g, (m, pre, w, n, d) => {
      if (/(?:>|→|\bto\s+|\blog\s+)$/i.test(pre) && /\\?lim|integra|\bsum\b|log/i.test(q)) return m;
      const f = improper(w, n, d);
      return f ? `${pre}(${f[0]}/${f[1]})` : m;
    }).replace(/\((\d+\/\d+)\)(?=\s+of\b)/g, '$1'); // "7/2 of 10"
  }
  const res = { query: out, list, queries: [out] };
  if (!list.length) return res;
  // "2 1/3 as a decimal", "convert 2 1/3 to an improper fraction"
  const c = out.replace(/\\text\s*\{([^{}]*)\}/g, ' $1 ').match(/^\s*(?:(?:convert|write|change|express|turn|what\s+is)\s+)?(-?)\s*\((?:\\frac\{(\d+)\}\{(\d+)\}|(\d+)\/(\d+))\)\s+(?:as|to|into|in)\s+(?:an?\s+)?(decimal|percent(?:age)?|(?:improper\s+)?fraction)s?(?:\s+form)?\s*[.?]?\s*$/i);
  if (c) {
    const n = +(c[2] || c[4]), d = +(c[3] || c[5]), kind = c[6].toLowerCase(), f = `${c[1]}\\frac{${n}}{${d}}`;
    if (/fraction/.test(kind)) return { ...res, convert: f, convertSteps: [] };
    const v = (n / d) * (kind === 'decimal' ? 1 : 100), shown = `${+v.toFixed(10)}`, exact = Math.abs(v * 1e6 - Math.round(v * 1e6)) < 1e-6;
    const text = `${c[1]}${exact ? shown : v.toFixed(6)}${kind === 'decimal' ? '' : '\\%'}`;
    return { ...res, convert: exact ? text : `\\approx ${text}`, convertSteps: [{ label: kind === 'decimal' ? 'Divide the top by the bottom:' : 'Divide the top by the bottom and multiply by 100:', katex: `${f} ${exact ? '=' : '\\approx'} ${text}` }] };
  }
  if (/[a-z]{3,}|%/i.test(out.replace(/\\[a-zA-Z]+/g, ''))) {
    const each = (fn) => out.replace(/\((?:\\frac\{(\d+)\}\{(\d+)\}|(\d+)\/(\d+))\)/g, (m, a, b, p, r) => fn(+(a || p), +(b || r), m));
    const percent = /%/.test(out);
    if (!percent && !/[/÷^]\s*\(|\\div/.test(out)) res.queries.push(each((n, d) => `${n}/${d}`));
    let exact = true;
    const dec = each((n, d, m) => { const v = n / d; if (+v.toFixed(6) !== v) { exact = false; return m; } return `${v}`; });
    if (percent) {
      // 33 1/3 % of 60 -> 100/300 × 60; other percentage questions need the decimal ("5/2 %" is read as 5 ÷ 2%)
      const of = out.replace(/\((?:\\frac\{(\d+)\}\{(\d+)\}|(\d+)\/(\d+))\)\s*\\?%\s*(?:\\text\s*\{\s*of\s*\}|of\b)\s*/g, (m, a, b, p, r) => `(${a || p}/${(b || r) * 100})*`);
      res.queries = /%/.test(of) ? (exact ? [dec] : []) : [of];
    } else if (exact) res.queries.push(dec);
  }
  return res;
}

// \frac{49}{12} -> 4\tfrac{1}{12} ('' when the answer is not an improper fraction)
function mixedForm(answer) {
  const m = String(answer).match(/^(-?)\\frac\{(-?)(\d{1,15})\}\{(\d{1,15})\}$/);
  if (!m || +m[3] < +m[4]) return '';
  return `${m[1] || m[2]}${Math.floor(+m[3] / +m[4])}\\tfrac{${+m[3] % +m[4]}}{${m[4]}}`;
}

module.exports = { rewriteMixed, mixedForm };
