// The topic calculators (/derivative-calculator, /integral-calculator, ...) use the main solver.
// On those pages a visitor may type only the expression ("x^2 sin 3x"), so the operation of the page
// is added here. A question that already says what to do is left exactly as it is.

const TOPIC_TYPES = ['derivative', 'integral', 'limit', 'inequality', 'system', 'factoring', 'simplify', 'fraction', 'laplace', 'logarithm', 'trigonometry'];

const hasWords = (q) => /\\(?:text|mathrm|operatorname)\s*\{\s*[a-z]{3,}/i.test(q) || /(?:^|[^\\a-z])(?:find|solve|factor|simplify|expand|derivative|differentiate|integrate|integral|limit|laplace|prove|of|for|as)\b/i.test(q);
// a relation means "solve this", not "factor/simplify this"
const hasRelation = (q) => /=|<|>|\\(?:le|ge|leq|geq|lt|gt|ne|neq)(?![a-z])/i.test(q);
// the letter the question is about: t in "5t^2", x when there is an x or no letter at all
function mainVariable(q) {
  const bare = q.replace(/\\[a-zA-Z]+/g, ' ').replace(/(?:arc)?(?:sin|cos|tan|sec|csc|cot)h?|sqrt|cbrt|log|ln|exp|abs|pi/g, ' ').replace(/[^a-z]/gi, '');
  const letters = [...new Set(bare)].filter(c => !/[eiCd]/.test(c));
  return letters.length === 1 ? letters[0] : 'x';
}

// the website sends LaTeX, the app plain text: the added words match what was typed
const words = (w, q) => (q.includes('\\') ? `\\text{${w}}${q}` : w + q);

const BARE_PI = /(^|[^a-zA-Z\\])pi(?![a-zA-Z])/;

function topicQuery(type, query) {
  // "for" typed in the maths box can arrive as f\lor
  const q = String(query || '').trim().replace(/f\\lor(?![a-z])/g, '\\text{ for }');
  if (!q || !TOPIC_TYPES.includes(type)) return String(query || '').trim();
  // typed without leaving the bottom of the fraction: (x-1)/(x+2 >= 0) -> (x-1)/(x+2) >= 0
  const inFrac = q.match(/^(\\frac\{.+\}\{[^{}]+?)((?:\\(?:ge|le|geq|leq)(?![a-z])|<|>|=)[^{}]*)\}$/);
  if (inFrac) return topicQuery(type, `${inFrac[1]}}${inFrac[2]}`);
  // "pi" typed as the last word in the maths box
  if (/\\/.test(q) && BARE_PI.test(q)) return topicQuery(type, q.replace(new RegExp(BARE_PI, 'g'), '$1\\pi '));
  switch (type) {
    case 'derivative':
      if (hasWords(q) || /'|\\prime|\\partial|\\frac\s*\{\s*(?:d|\\mathrm\{?d)|^d\s*(?:\^\s*\d\s*)?\//.test(q)) return q;
      if (!q.includes('\\') && !/=/.test(q)) return `d/d${mainVariable(q)}(${q})`;
      return words('derivative of ', q);
    case 'integral': {
      if (hasWords(q) || /\\i+nt(?![a-z])|∫/.test(q)) return q;
      const m = q.match(/^([\s\S]+?)(?:\\,|\\;|\\:|\s)*(?:\\mathrm\{d\}|\\differentialD\s*|d)\s*([a-z])$/); // "x^2 dx" without the ∫ sign
      if (m) return `\\int\\left(${m[1]}\\right)d${m[2]}`;
      if (!q.includes('\\')) return `integrate (${q}) d${mainVariable(q)}`;
      return `\\int\\left(${q}\\right)d${mainVariable(q)}`;
    }
    case 'limit': {
      // "lim x->0 sin(3x)/x" typed in one line
      const lim = q.match(/^\\lim(?:\\:|\s)*([a-z])(?:\\:|\s)*\\to(?:\\:|\s)*([^\s]+?)\\:(?:\\:|\s)*(.+)$/);
      if (lim) return `\\lim_{${lim[1]}\\to ${lim[2]}}${lim[3]}`;
      if (!hasWords(q.replace(/\\text\{\s*as\s*\}/gi, '')) && !/\\lim/.test(q) && /(?:\\to|\\rightarrow|→)/.test(q)) return words('limit of ', q);
      return q;
    }
    case 'factoring':
      return hasWords(q) || hasRelation(q) ? q : words('factor ', q);
    case 'simplify':
      return hasWords(q) || hasRelation(q) ? q : words('simplify ', q);
    case 'laplace': {
      if (/^\s*L\s*(?=(?:\\left)?\s*(?:\\\{|\\lbrace|\{|\())/.test(q)) return q.replace(/^\s*L\s*(?:\\left)?\s*(?:\\\{|\\lbrace|\{|\()/, '\\mathcal{L}\\left\\{').replace(/(?:\\right)?\s*(?:\\\}|\\rbrace|\}|\))\s*$/, '\\right\\}');
      if (hasWords(q) || /\\mathcal|\\mathscr|ℒ|'|\\prime/.test(q) || hasRelation(q)) return q;
      // F(s) is turned back into f(t); anything else is transformed
      return mainVariable(q) === 's' ? words('inverse laplace transform of ', q) : words('laplace transform of ', q);
    }
    case 'fraction':
      if (/^-?\d*\.\d+$/.test(q)) return `${q} as a fraction`; // a decimal on its own
      // 2\frac{1}{3} is a mixed number here (2 + 1/3), not 2 × 1/3
      // (the digit may follow a command such as \div, but not a letter, a power or an index)
      // the app sends plain text: 5 - 2 1/3
      if (!q.includes('\\')) return q.replace(/(^|[^\w.^)\s]\s*)(\d+)\s+(\d+)\s*\/\s*(\d+)(?!\d)/g, (m, pre, w, n, d) => (Number(n) < Number(d) ? `${pre}(${w}+${n}/${d})` : m));
      return q.replace(/(\\[a-zA-Z]+\s*|[A-Za-z_.}^]?)(\d+)\s*\\frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/g, (m, pre, w, n, d) => (Number(n) < Number(d) && !/^[A-Za-z_.}^]$/.test(pre) ? `${pre}\\left(${w}+\\frac{${n}}{${d}}\\right)` : m));
    case 'trigonometry':
      if (q.includes('\\') && !/(^|[^\\a-z])(?:sin|cos|tan|sec|csc|cot)\s*\(/.test(q)) return q;
      return q.replace(/(^|[^\\a-zA-Z])(sin|cos|tan|sec|csc|cot)(?=\s*[(^])/g, '$1\\$2').replace(new RegExp(BARE_PI, 'g'), '$1\\pi ').replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ');
    default:
      return q;
  }
}

module.exports = { topicQuery, TOPIC_TYPES };
