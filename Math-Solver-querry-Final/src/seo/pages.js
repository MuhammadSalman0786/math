// Server-side page rendering for search engines.
// Each URL gets its own <title>, meta description, canonical link, Open Graph tags,
// structured data, and the right section / calculator already in the HTML.
// (The blog at /blog is a separate WordPress site; this server does not render it.)

const fs = require('fs');
const path = require('path');
const SITE = require('../../public/js/site-routes.js');
const { CALC_CONTENT, REVIEWED } = require('./content');
const { GUIDES } = require('./guides');
const { TOPIC_CONTENT } = require('./topics');
const { MORE, RELATED } = require('./more');

const PUBLIC_DIR = path.join(__dirname, '../../public');
// sitemap <lastmod>: the date the page text last changed (newest of the files it is built from),
// not the date the server was restarted, so Google can trust it
const BUILD_DATE = (() => {
  let t = 0;
  for (const f of ['public/index.html', 'public/js/site-routes.js', 'src/seo/content.js', 'src/seo/guides.js', 'src/seo/topics.js', 'src/seo/more.js']) {
    try { t = Math.max(t, fs.statSync(path.join(__dirname, '../..', f)).mtimeMs); } catch (e) { /* missing */ }
  }
  return new Date(t || Date.now()).toISOString().slice(0, 10);
})();

// short content hash per file, so /css/style.css?v=<hash> can be cached for a year:
// a new deploy changes the hash and therefore the URL
const crypto = require('crypto');
const ASSETS = ['/css/style.css', '/js/site-routes.js', '/js/app.js', '/js/lang.js', '/js/pwa.js', '/vendor/fa/fa.css'];
let assetCache = null;
function assetVersions() {
  if (assetCache && process.env.NODE_ENV !== 'development') return assetCache;
  assetCache = {};
  for (const a of ASSETS) {
    try { assetCache[a] = crypto.createHash('sha256').update(fs.readFileSync(path.join(PUBLIC_DIR, a))).digest('hex').slice(0, 10); } catch (e) { /* missing file */ }
  }
  return assetCache;
}

let templateCache = null;
function template() {
  if (!templateCache || process.env.NODE_ENV === 'development') {
    templateCache = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  }
  return templateCache;
}

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// https://example.com (no trailing slash). SITE_URL wins; otherwise the request's host.
function baseUrl(req) {
  const env = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (env) return env;
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost').split(',')[0].trim();
  return `${proto}://${host}`;
}

const SECTION_IDS = { home: 'sectionHome', about: 'sectionAbout', contact: 'sectionContact', privacy: 'sectionPrivacy', terms: 'sectionTerms', disclaimer: 'sectionDisclaimer', cookies: 'sectionCookies', sitemap: 'sectionSitemap' };

const CALC_TEXT = {
  expression: { h1: 'Free Step-by-Step Math Solver', sub: 'Solve math and maths problems instantly with a clear step-by-step breakdown.', pill: '<i class="fa-solid fa-calculator"></i> Math Solver', panel: 'expressionInputs' },
  induction: { h1: 'Mathematical Induction Solver', sub: 'Prove sum formulas and divisibility statements by induction: base case, hypothesis and inductive step.', pill: '<i class="fa-solid fa-stairs"></i> Induction Solver', panel: 'expressionInputs' },
  quadratic: { h1: 'Quadratic Equation Calculator', sub: 'Solve ax² + bx + c = 0 with the quadratic formula, discriminant, factorising and the vertex.', pill: '<i class="fa-solid fa-superscript"></i> Quadratic Calculator', panel: 'quadraticInputs' },
  lcm: { h1: 'LCM Calculator', sub: 'Find the least common multiple of two or more numbers using prime factorisation, step by step.', pill: '<i class="fa-solid fa-layer-group"></i> LCM Calculator', panel: 'numbersInputs' },
  gcf: { h1: 'GCF Calculator (HCF / GCD)', sub: 'Find the greatest common factor of two or more numbers with prime factors and Euclid\'s algorithm.', pill: '<i class="fa-solid fa-object-group"></i> GCF / HCF Calculator', panel: 'numbersInputs' },
  percentage: { h1: 'Percentage Calculator', sub: 'Work out X% of Y, what percent one number is of another, and percentage increase or decrease.', pill: '<i class="fa-solid fa-percent"></i> Percentage Calculator', panel: 'percentInputs' },
  proportion: { h1: 'Proportion Calculator & Solver', sub: 'Proportion solver: find the unknown in A/B = C/D using cross multiplication, step by step.', pill: '<i class="fa-solid fa-divide"></i> Proportion Calculator', panel: 'proportionInputs' },
  age: { h1: 'Age Calculator', sub: 'Calculate exact age, months, days, total hours and leap year milestones.', pill: '<i class="fa-solid fa-calendar-days"></i> Age Calculator', panel: 'ageInputs' },
  matrix: { h1: 'Matrix Calculator', sub: 'Determinant, inverse, transpose, rank, RREF, eigenvalues and matrix arithmetic, with every step and exact fractions.', pill: '<i class="fa-solid fa-table-cells"></i> Matrix Calculator', panel: 'matrixInputs' },
  gpa: { h1: 'GPA Calculator', sub: 'Work out your semester GPA and cumulative CGPA from credit hours and grades, step by step.', pill: '<i class="fa-solid fa-graduation-cap"></i> GPA Calculator', panel: 'gpaInputs' },
  degree: { h1: 'UK Degree Classification Calculator', sub: 'Work out your weighted average from your module marks and credits, and whether it is a First, 2:1, 2:2 or Third.', pill: '<i class="fa-solid fa-award"></i> Degree Calculator (UK)', panel: 'degreeInputs' },
  weight: { h1: 'Kg to Lbs Converter (and Lbs to Kg)', sub: 'Convert kilograms to pounds, pounds and ounces or stones, and pounds back to kilograms, with the working shown.', pill: '<i class="fa-solid fa-weight-scale"></i> Kg ⇄ Lbs Converter', panel: 'weightInputs' },
  steel: { h1: 'Steel Weight Calculator', sub: 'Find the weight of steel bars, pipes, tubes, plates, angles, channels and beams in kg and lb, from any units.', pill: '<i class="fa-solid fa-ruler-combined"></i> Steel Weight Calculator', panel: 'steelInputs' },
  autoloan: { h1: 'Auto Loan Calculator', sub: 'Estimate your monthly car payment, total interest and total cost, or the car price you can afford, with tax, fees and trade-in.', pill: '<i class="fa-solid fa-car"></i> Auto Loan Calculator', panel: 'autoloanInputs' },
  bac: { h1: 'BAC Calculator (Blood Alcohol)', sub: 'Estimate blood alcohol concentration from your drinks, body weight and time, and how long until it is back to zero.', pill: '<i class="fa-solid fa-wine-glass"></i> BAC Calculator', panel: 'bacInputs' },
  pipe: { h1: 'Pipe Weight Calculator', sub: 'Weight of steel and metal pipe in kg and lb, per metre and per foot, from OD and wall thickness or NPS and schedule.', pill: '<i class="fa-solid fa-ring"></i> Pipe Weight Calculator', panel: 'pipeInputs' },
  acdc: { h1: 'AC to DC Voltage Calculator', sub: 'Calculate rectified DC output voltage from AC peak or RMS waveforms with diode formulas.', pill: '<i class="fa-solid fa-bolt"></i> AC to DC Calculator', panel: 'acdcInputs' }
};

// topic calculators (derivative, integral, ...): the main solver, opened for one topic
for (const [k, t] of Object.entries(SITE.TOPICS)) CALC_TEXT[k] = { h1: t.h1, sub: t.sub, pill: `<i class="fa-solid ${t.icon}"></i> ${t.name}`, panel: 'expressionInputs' };

// everyday tools that are not maths solvers: listed in their own group
const OTHER_CALCS = ['gpa', 'degree', 'weight', 'steel', 'pipe', 'autoloan', 'bac', 'age', 'acdc'];

function setHidden(html, id, hidden) {
  // find the opening tag that has id="..." (class may come before or after the id)
  const re = new RegExp(`<[a-z]+\\b[^>]*\\bid="${id}"[^>]*>`);
  return html.replace(re, (tag) => {
    if (!/\bclass="/.test(tag)) return hidden ? tag.replace(/>$/, ' class="hidden">') : tag;
    return tag.replace(/\bclass="([^"]*)"/, (all, cls) => {
      const list = cls.split(/\s+/).filter(c => c && c !== 'hidden');
      if (hidden) list.push('hidden');
      return `class="${list.join(' ')}"`;
    });
  });
}

// Position of a whole element (balanced tags) that has id="..." -> [start, end] or null
function elementRange(html, id, tag = 'div') {
  const m = new RegExp(`<${tag}\\b[^>]*\\bid="${id}"[^>]*>`).exec(html);
  if (!m) return null;
  const open = new RegExp(`<${tag}\\b`, 'g'), close = new RegExp(`</${tag}>`, 'g');
  let depth = 0, pos = m.index;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g');
  re.lastIndex = m.index;
  let t;
  while ((t = re.exec(html))) {
    depth += t[0] === `</${tag}>` ? -1 : 1;
    if (depth === 0) return [m.index, t.index + t[0].length];
  }
  return null;
}
function removeElement(html, id, tag = 'div') {
  const r = elementRange(html, id, tag);
  return r ? html.slice(0, r[0]) + html.slice(r[1]) : html;
}
function getElement(html, id, tag = 'div') {
  const r = elementRange(html, id, tag);
  return r ? html.slice(r[0], r[1]) : '';
}

// The text of one calculator page: content.js (or topics.js) plus the extra sections in more.js
function contentOf(calc) {
  const c = CALC_CONTENT[calc] || TOPIC_CONTENT[calc];
  if (!c) return null;
  const m = MORE[calc];
  if (!m) return { ...c, reviewed: c.reviewed || REVIEWED };
  const old = (c.examples || []).map((e, i) => (m.tries && m.tries[i] ? { ...e, try: m.tries[i] } : e));
  return { ...c, reviewed: m.reviewed, intro: m.intro || c.intro, examples: old.concat(m.examples || []), mistakes: m.mistakes, faqs: c.faqs.concat(m.faqs || []) };
}
// our own text with <strong>, <em> or <code>; any other "<" is a less-than sign (often inside a formula)
const rich = (t) => String(t).replace(/<(?!\/?(?:strong|em|code)>)/g, '&lt;');
const plain = (t) => String(t).replace(/<\/?(?:strong|em|code)>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const CALC_NAMES = { expression: 'Math Solver', induction: 'Mathematical Induction Solver', gcf: 'GCF / HCF Calculator', proportion: 'Proportion Calculator', weight: 'Kg to Lbs Converter', bac: 'BAC Calculator', gpa: 'GPA Calculator', degree: 'UK Degree Classification Calculator' };
const calcName = (k) => CALC_NAMES[k] || CALC_TEXT[k].h1;

// Calculator page text: its own description card, how-to, example and FAQs
function calculatorContentHtml(calc, tpl) {
  const c = contentOf(calc);
  if (!c) return '';
  const card = c.descCard ? getElement(tpl, c.descCard) : '';
  const intro = c.intro ? `
          <div class="calc-desc-card calc-intro-card">
            <h2 class="desc-card-title">${esc(c.intro.title)}</h2>
            ${c.intro.paras.map(t => `<p class="desc-paragraph">${rich(t)}</p>`).join('\n            ')}
          </div>` : '';
  const reviewed = new Date(c.reviewed + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  // a direct answer first (what people and AI assistants look for), with who checked it and when
  const answer = c.answer ? `
          <div class="calc-desc-card calc-answer-card">
            <h2 class="desc-card-title">${esc(c.answer.q)}</h2>
            <p class="desc-paragraph answer-text">${esc(c.answer.a)}</p>
            <p class="review-line"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Checked by the All Math Solver team · Last reviewed <time datetime="${c.reviewed}">${reviewed}</time> · <a href="/about#accuracy">How we check our answers</a></p>
          </div>` : '';
  const how = `
          <div class="calc-desc-card calc-howto-card">
            <h2 class="desc-card-title">${c.howTitle}</h2>
            <${c.list === 'ul' || calc === 'expression' ? 'ul' : 'ol'} class="desc-list">
              ${c.how.map(h => `<li>${h}</li>`).join('\n              ')}
            </${c.list === 'ul' || calc === 'expression' ? 'ul' : 'ol'}>
            ${c.example ? `<p class="desc-paragraph"><strong>Example:</strong> ${esc(c.example.q)} → ${esc(c.example.a)}</p>` : ''}
          </div>`;
  const rules = c.rules ? `
          <div class="calc-desc-card calc-rules-card">
            <h2 class="desc-card-title">${esc(c.rules.title)}</h2>
            <ul class="desc-list">
              ${c.rules.items.map(t => `<li>${rich(t)}</li>`).join('\n              ')}
            </ul>
          </div>` : '';
  const mistakes = c.mistakes && c.mistakes.length ? `
          <div class="calc-desc-card calc-mistakes-card">
            <h2 class="desc-card-title">Common mistakes to avoid</h2>
            <ul class="desc-list">
              ${c.mistakes.map(t => `<li>${rich(t)}</li>`).join('\n              ')}
            </ul>
          </div>` : '';
  const rel = RELATED[calc];
  const related = rel ? `
          <nav class="calc-desc-card calc-related-card" aria-label="Related calculators">
            <h2 class="desc-card-title">Related calculators</h2>
            <ul class="related-calcs">
              ${rel.map(k => `<li><a href="${SITE.CALC_PATHS[k]}">${esc(calcName(k))}</a></li>`).join('\n              ')}
            </ul>
            <p class="desc-paragraph">More help: <a href="/blog">maths guides on our blog</a> · <a href="/site-map">all calculators</a></p>
          </nav>` : '';
  const faq = `
          <div class="calc-desc-card calc-faq-card">
            <h2 class="desc-card-title">Frequently asked questions</h2>
            <div class="faq-list">
            ${c.faqs.map((f, i) => `<details class="faq-item" name="faq-${calc}"><summary id="faq-${calc}-${i}"><h3 class="faq-q">${esc(f.q)}</h3><span class="faq-icon" aria-hidden="true"></span></summary><div class="faq-answer"><p class="desc-paragraph">${esc(f.a)}</p></div></details>`).join('\n            ')}
            </div>
          </div>`;
  const examples = c.examples ? `
          <div class="calc-desc-card calc-examples-card">
            <h2 class="desc-card-title">Worked examples</h2>
            ${c.examples.map(e => `<div class="worked-example">
              <h3 class="worked-example-title">${esc(e.title)}</h3>
              <p class="desc-paragraph"><strong>Question:</strong> ${esc(e.q)}</p>
              <ol class="desc-list">${e.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>
              <p class="desc-paragraph worked-answer"><strong>Answer:</strong> ${e.a ? esc(e.a) : `\\(${esc(e.tex)}\\)`}</p>
              ${e.try ? `<button type="button" class="try-example" data-try="${esc(e.try)}"><i class="fa-solid fa-calculator" aria-hidden="true"></i> Try this example</button>` : ''}
            </div>`).join('\n            ')}
          </div>` : '';
  // a longer guide in full paragraphs (src/seo/guides.js)
  const g = GUIDES[calc];
  const guide = g ? `
          <div class="calc-desc-card calc-guide-card">
            <h2 class="desc-card-title">${esc(g.title)}</h2>
            ${g.paras.map(t => `<p class="desc-paragraph">${esc(t)}</p>`).join('\n            ')}
          </div>` : '';
  return answer + card + intro + how + rules + guide + examples + mistakes + faq + related;
}

const MATH_SOLVER_TYPES = [
  'Arithmetic', 'Algebra', 'Linear Equation', 'Quadratic Equation', 'Polynomial Equation', 'System of Equations',
  'Exponential Equation', 'Logarithmic Equation', 'Radical Equation', 'Absolute Value Equation',
  'Linear Inequality', 'Quadratic Inequality', 'Rational Expression', 'Polynomial Expression', 'Quadratic Expression',
  'Trigonometry', 'Calculus', 'Derivative', 'Integral', 'Limit', 'Differential Equation',
  'Linear Algebra', 'Matrix', 'Eigenvalue', 'Eigenvector', 'Statistics'
];

function structuredData(route, url, base) {
  const data = [];
  if (route.path === '/') {
    data.push({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': base + '/#website', name: SITE.SITE_NAME, url: base + '/', inLanguage: 'en', publisher: { '@id': base + '/#organization' } });
    data.push({
      '@context': 'https://schema.org', '@type': 'Organization', '@id': base + '/#organization', name: SITE.SITE_NAME, url: base + '/', logo: base + '/icons/icon-512.png',
      description: 'Free step-by-step maths solver and calculators that show every step of the working.',
      email: 'allmathsolver@gmail.com',
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'allmathsolver@gmail.com', url: base + '/contact', availableLanguage: ['English'] }
    });
    // Google "Math solver" rich result: tells Google which problems the solver handles and the URL
    // that solves a given problem (/solve?q=...). Only problem types verified with tests are listed.
    data.push({
      '@context': 'https://schema.org',
      '@type': ['MathSolver', 'LearningResource'],
      name: SITE.SITE_NAME,
      url: base + '/',
      usageInfo: base + '/privacy-policy',
      inLanguage: 'en',
      learningResourceType: 'Math Solver',
      potentialAction: [{
        '@type': 'SolveMathAction',
        target: base + '/solve?q={math_expression_string}',
        'mathExpression-input': 'required name=math_expression_string',
        eduQuestionType: MATH_SOLVER_TYPES
      }]
    });
  }
  // who publishes every page (the same entity as the home page Organization)
  const org = { '@type': 'Organization', '@id': base + '/#organization', name: SITE.SITE_NAME, url: base + '/', logo: base + '/icons/icon-512.png', email: 'allmathsolver@gmail.com' };
  if (route.calc) {
    const c = contentOf(route.calc);
    data.push({
      '@context': 'https://schema.org', '@type': 'WebApplication', name: CALC_TEXT[route.calc].h1,
      url, description: route.description, applicationCategory: 'EducationalApplication', operatingSystem: 'Any',
      inLanguage: 'en', isAccessibleForFree: true, dateModified: (c && c.reviewed) || REVIEWED,
      publisher: org, creator: org,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    });
    // the "how to use" steps as a HowTo, and the short answer as the page's main question
    if (c && c.how) {
      data.push({
        '@context': 'https://schema.org', '@type': 'HowTo', name: c.howTitle.replace(/^How to use the /, 'How to use the '),
        step: c.how.map((h, i) => ({ '@type': 'HowToStep', position: i + 1, text: plain(h) })),
        tool: [{ '@type': 'HowToTool', name: CALC_TEXT[route.calc].h1 }]
      });
    }
    if (c && c.faqs.length) {
      data.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: (c.answer ? [c.answer] : []).concat(c.faqs).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      });
    }
  }
  if (route.section === 'about') data.push({ '@context': 'https://schema.org', '@type': 'AboutPage', url, name: route.title.split(' | ')[0], about: org, publisher: org, dateModified: REVIEWED });
  if (route.section === 'contact') data.push({ '@context': 'https://schema.org', '@type': 'ContactPage', url, name: route.title.split(' | ')[0], about: org, publisher: org });
  // breadcrumbs
  const crumbs = [{ name: 'Home', item: base + '/' }];
  if (route.path !== '/') crumbs.push({ name: route.title.split(' | ')[0], item: url });
  if (crumbs.length > 1) {
    data.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })) });
  }
  return data.map(d => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('\n  ');
}

function renderPage(req, route, opts = {}) {
  const base = baseUrl(req);
  const url = base + (route.path === '/' ? '/' : route.path);
  let html = template();

  // ---- <head>: title, description, canonical, social tags, structured data
  const head = [
    `<meta name="description" content="${esc(route.description)}">`,
    opts.notFound ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(opts.canonical || url)}">`,
    opts.noindex ? '<meta name="robots" content="noindex, follow">' : '',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:locale:alternate" content="en_GB">',
    '<meta property="og:locale:alternate" content="en_IN">',
    '<meta property="og:locale:alternate" content="en_CA">',
    // one English site for every country: tell Google this page is the English version for all regions
    opts.notFound ? '' : `<link rel="alternate" hreflang="en" href="${esc(opts.canonical || url)}">`,
    opts.notFound ? '' : `<link rel="alternate" hreflang="x-default" href="${esc(opts.canonical || url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(route.title)}">`,
    `<meta property="og:description" content="${esc(route.description)}">`,
    opts.notFound ? '' : `<meta property="og:url" content="${esc(opts.canonical || url)}">`,
    `<meta property="og:image" content="${esc(base)}/images/all-math-solver-share.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="All Math Solver logo: free step-by-step math solver and calculators">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${esc(base)}/images/all-math-solver-share.png">`,
    opts.notFound ? '' : structuredData(route, url, base)
  ].filter(Boolean).join('\n  ');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>\n  ${head}`);

  // ---- keep ONLY this page's section in the HTML (other pages' content is not sent)
  const active = SECTION_IDS[route.section] || 'sectionHome';
  const tpl = html;
  Object.values(SECTION_IDS).forEach(id => {
    if (id === active) html = setHidden(html, id, false);
    else html = removeElement(html, id, 'section');
  });

  // one visible <h1> per page: the home heading becomes <h2> when another section is shown
  if (active !== 'sectionHome') {
    html = html.replace('<h1 class="main-heading" id="dynamicCalcHeading">', '<h2 class="main-heading" id="dynamicCalcHeading">')
      .replace(/(<h2 class="main-heading" id="dynamicCalcHeading">[^<]*)<\/h1>/, '$1</h2>');
    if (['sectionAbout', 'sectionPrivacy', 'sectionTerms', 'sectionDisclaimer', 'sectionCookies', 'sectionSitemap'].includes(active)) {
      const secStart = html.indexOf(`id="${active}"`);
      const i = html.indexOf('<h2 class="page-title">', secStart);
      if (i !== -1) {
        const j = html.indexOf('</h2>', i);
        html = html.slice(0, i) + '<h1 class="page-title">' + html.slice(i + 23, j) + '</h1>' + html.slice(j + 5);
      }
    }
  }

  // ---- HTML site map: every page, grouped
  if (active === 'sectionSitemap') {
    const groups = [
      ['Math Calculators &amp; Solvers', SITE.ROUTES.filter(r => r.calc && !OTHER_CALCS.includes(r.calc))],
      ['Other Calculators', SITE.ROUTES.filter(r => OTHER_CALCS.includes(r.calc))],
      ['About &amp; Help', SITE.ROUTES.filter(r => ['about', 'contact', 'sitemap'].includes(r.section))],
      ['Legal', SITE.ROUTES.filter(r => ['privacy', 'terms', 'disclaimer', 'cookies'].includes(r.section))]
    ];
    const name = (r) => esc(r.title.split(' | ')[0].replace(/ with Steps$/, ''));
    const list = groups.map(([g, rs]) => `<div class="sitemap-group"><h2 class="sitemap-heading">${g}</h2><ul class="sitemap-links">${rs.map(r => `<li><a href="${r.path}">${name(r)}</a><span>${esc(r.description)}</span></li>`).join('')}</ul></div>`).join('');
    const blog = `<div class="sitemap-group"><h2 class="sitemap-heading">Guides &amp; Tutorials</h2><ul class="sitemap-links"><li><a href="/blog">All Math Solver Blog</a><span>Maths guides, formulas and step-by-step tutorials.</span></li></ul></div>`;
    html = html.replace('<div class="sitemap-grid" id="siteMapList"></div>', `<div class="sitemap-grid" id="siteMapList">${list}${blog}</div>`);
  }

  // ---- calculator pages: heading, description and input panel
  if (route.calc) {
    const t = CALC_TEXT[route.calc];
    html = html.replace(/(<h1 class="main-heading" id="dynamicCalcHeading">)[^<]*(<\/h1>)/, `$1${t.h1}$2`)
      .replace(/(<p class="sub-heading" id="dynamicCalcSubheading">)[^<]*(<\/p>)/, `$1${t.sub}$2`)
      .replace(/(<span class="active-mode-pill" id="currentModeLabel">)[\s\S]*?(<\/span>)/, `$1${t.pill}$2`);
    // only this calculator's form is in the page (the others open as their own pages)
    ['expressionInputs', 'quadraticInputs', 'numbersInputs', 'percentInputs', 'proportionInputs', 'ageInputs', 'acdcInputs', 'matrixInputs', 'gpaInputs', 'degreeInputs', 'weightInputs', 'steelInputs', 'pipeInputs', 'autoloanInputs', 'bacInputs'].forEach(id => {
      html = id === t.panel ? setHidden(html, id, false) : removeElement(html, id);
    });
    if (route.calc === 'induction') html = html.replace(/(<span class="mf-placeholder" id="mfPlaceholder"[^>]*>)[^<]*/, '$1e.g. 1+3+5+...+(2n-1)=n^2 or 4^n-1 is divisible by 3');
    const topic = SITE.TOPICS[route.calc];
    if (topic) html = html.replace(/(<span class="mf-placeholder" id="mfPlaceholder"[^>]*>)[^<]*/, (m, tag) => tag + esc(topic.placeholder));
    if (route.calc === 'gcf') html = html.replace('<span id="numbersLabelText">Numbers to find the LCM of:</span>', '<span id="numbersLabelText">Numbers to find the GCF (HCF) of:</span>');
    // only this calculator's description + how-to + FAQs (no text from the other calculators)
    const wr = elementRange(html, 'calcDescriptions');
    if (wr) {
      const openTag = html.slice(wr[0], html.indexOf('>', wr[0]) + 1);
      html = html.slice(0, wr[0]) + openTag + calculatorContentHtml(route.calc, tpl) + '\n        </div>' + html.slice(wr[1]);
    }
  }

  // ---- nav: highlight the current page
  html = html.replace(/(<a href="[^"]*" class="nav-link)( active)?( nav-link-action" data-target="(\w+)")/g, (all, a, act, b, target) => {
    const isActive = (target === route.section && route.section !== 'home') || (route.section === 'home' && target === 'home' && route.calc === 'expression');
    return a + (isActive ? ' active' : '') + b;
  });

  // ---- 404 page
  if (opts.notFound) {
    html = html.replace(/(<h[12] class="main-heading" id="dynamicCalcHeading">)[^<]*(<\/h[12]>)/, '$1Page not found (404)$2')
      .replace(/(<p class="sub-heading" id="dynamicCalcSubheading">)[^<]*(<\/p>)/, '$1Sorry, that page does not exist. You can use the solver below or go back to the <a href="/">home page</a>.$2');
  }

  // speed: the maths input library is only needed where there is a calculator
  // (and only where the maths box is: Math Solver, Induction, /solve)
  if (active !== 'sectionHome' || (route.calc && CALC_TEXT[route.calc] && CALC_TEXT[route.calc].panel !== 'expressionInputs')) html = html.replace(/\s*<script id="mathliveLoader">[\s\S]*?<\/script>/, '');
  // a /solve page shows formulas straight away: load the KaTeX styles normally there, so they are
  // laid out at their final size at once (no layout shift); elsewhere they load without blocking the
  // first paint (formulas only appear after the visitor solves something)
  if (opts.solve) html = html.replace(/<link rel="preload" as="style" href="(https:\/\/cdn\.jsdelivr\.net\/npm\/katex[^"]+)" onload="[^"]*">/, '<link rel="stylesheet" href="$1">');
  // long-cacheable, versioned URLs for the site's own CSS and JS
  const ver = assetVersions();
  html = html.replace(/(href|src)="(\/(?:css|js|vendor\/fa)\/[a-z-]+\.(?:css|js))"/g, (m, attr, file) => (ver[file] ? `${attr}="${file}?v=${ver[file]}"` : m));

  // ---- /solve?q=...: the question in the maths box and its full solution already in the HTML
  if (opts.solve) {
    const { q, qText, result } = opts.solve;
    html = html.replace(/(<h1 class="main-heading" id="dynamicCalcHeading">)[^<]*(<\/h1>)/, '$1Step-by-Step Solution$2')
      .replace(/(<p class="sub-heading" id="dynamicCalcSubheading">)[^<]*(<\/p>)/, `$1${esc('Question: ' + qText)}$2`)
      .replace(/(<math-field id="mainExprInput"[^>]*>)(<\/math-field>)/, `$1${esc(q)}$2`);
    if (result && Array.isArray(result.steps)) {
      const label = (t) => esc(String(t || '')).replace(/\$([^$]+)\$/g, (m, x) => `\\(${x}\\)`);
      const stepsHtml = result.steps.filter(s => !/^Final Answer/i.test(s.label || '')).map(s =>
        `<div class="step-row"><div class="step-title">${label(s.label)}</div>${s.katex && s.katex.trim() ? `<div class="step-math">\\[${esc(s.katex)}\\]</div>` : ''}</div>`).join('');
      html = html.replace('<div id="katexStepsList" class="steps-flow"></div>', `<div id="katexStepsList" class="steps-flow">${stepsHtml}</div>`)
        .replace('<div class="big-answer-box" id="bigAnswerBox"></div>', `<div class="big-answer-box" id="bigAnswerBox">\\[${esc(result.answer)}\\]</div>`);
      html = setHidden(html, 'resultCard', false).replace('<p class="solution-intro-text" id="solutionIntro"></p>', '<p class="solution-intro-text" id="solutionIntro">Let\'s solve it step by step:</p>');
      const json = JSON.stringify({ q, answer: result.answer, steps: result.steps }).replace(/</g, '\\u003c');
      html = html.replace('</main>', `<script type="application/json" id="ssrResult">${json}</script>\n    </main>`);
    }
  }

  // tell the browser script which page this is
  html = html.replace('<body>', `<body data-route="${esc(route.path)}"${opts.notFound ? ' data-not-found="1"' : ''}>`);
  return html;
}

// AI assistants and answer engines are welcome to read and cite the site (same rules as everyone)
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'meta-externalagent', 'CCBot'];

function robotsTxt(req) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /blog/wp-admin/',
    'Allow: /blog/wp-admin/admin-ajax.php',
    '',
    '# AI assistants and answer engines: welcome. A summary of the site for them is at /llms.txt',
    ...AI_BOTS.map(b => `User-agent: ${b}`),
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /blog/wp-admin/',
    'Allow: /blog/wp-admin/admin-ajax.php',
    '',
    `Sitemap: ${baseUrl(req)}/sitemap.xml`,
    `Sitemap: ${baseUrl(req)}/blog/sitemap_index.xml`,
    ''
  ].join('\n');
}

function sitemapXml(req) {
  const base = baseUrl(req);
  const urls = SITE.ROUTES.map(r => `  <url>
    <loc>${esc(base + (r.path === '/' ? '/' : r.path))}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>${r.changefreq || 'monthly'}</changefreq>
    <priority>${r.priority || '0.5'}</priority>
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// Express handler for all page URLs
function pageHandler(req, res) {
  let p = req.path;
  // redirects: trailing slash, upper case, aliases
  if (p.length > 1 && p.endsWith('/')) return res.redirect(301, p.replace(/\/+$/, '') + (req.url.slice(req.path.length) || ''));
  if (p !== p.toLowerCase() && SITE.findRoute(p.toLowerCase())) return res.redirect(301, p.toLowerCase());
  if (SITE.REDIRECTS[p]) return res.redirect(301, SITE.REDIRECTS[p]);

  const route = SITE.findRoute(p);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  if (!route) {
    const notFound = { path: p, section: 'home', calc: 'expression', title: 'Page not found | All Math Solver', description: 'This page does not exist.' };
    return res.status(404).send(renderPage(req, notFound, { notFound: true }));
  }
  res.send(renderPage(req, route));
}

// readable plain text for a LaTeX question/answer (titles and descriptions)
function latexPlain(t) {
  let s = String(t || '');
  for (let i = 0; i < 4; i++) s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  return s.replace(/\\left(?![a-zA-Z])|\\right(?![a-zA-Z])|\\,|\\;|\\!|\\quad/g, ' ').replace(/\\(?:cdot|times)/g, '×').replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π').replace(/\\infty/g, '∞').replace(/\\(?:le|leq)\b/g, '≤').replace(/\\(?:ge|geq)\b/g, '≥').replace(/\\(?:to|rightarrow)\b/g, '→')
    .replace(/\\int/g, '∫').replace(/\\sum/g, '∑').replace(/\\lim/g, 'lim').replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\mathbf\{([^{}]*)\}/g, '$1')
    .replace(/\\([a-zA-Z]+)/g, '$1').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

// /solve?q=<question>: solves the question on the server so the answer and every step are in the page
function solveHandler(req, res) {
  const q = String(req.query.q || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 500);
  if (!q) return res.redirect(302, '/');
  let result = null;
  try { result = require('../controllers/solverController')._solveExpression(q); } catch (e) { result = null; }
  const answer = result && result.answer ? String(result.answer) : '';
  const solved = !!answer && !/Try writing|Sorry|not supported|Please type|could not be|Invalid input/i.test(answer);
  const qText = latexPlain(q);
  const aText = latexPlain(answer);
  const route = {
    path: '/solve', section: 'home', calc: 'expression',
    title: clip(`Solve ${qText}`, 40) + ' | Step-by-Step | All Math Solver',
    description: clip(solved ? `Step-by-step solution of ${qText}. Answer: ${aText}. Free math solver that explains every step.` : `Solve ${qText} step by step with the free All Math Solver.`, 158)
  };
  route.title = route.title.length > 60 ? clip(`Solve ${qText}`, 40) + ' | All Math Solver' : route.title;
  const canonical = baseUrl(req) + '/solve?q=' + encodeURIComponent(q);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.send(renderPage(req, route, { solve: { q, qText, result }, canonical, noindex: !solved }));
}

// /llms.txt: a plain summary of the site for AI assistants (https://llmstxt.org)
function llmsTxt(req) {
  const base = baseUrl(req);
  const calcs = SITE.ROUTES.filter(r => r.calc);
  const line = (r) => `- [${r.title.split(' | ')[0]}](${base}${r.path}): ${r.description}`;
  const qa = calcs.map(r => (contentOf(r.calc) || {}).answer).filter(Boolean)
    .map(a => `### ${a.q}\n${a.a}`);
  return [
    `# ${SITE.SITE_NAME}`,
    '',
    '> Free step-by-step math and maths solver. Type a question and get the full working, with the rule used at every step: arithmetic, fractions, algebra, equations, inequalities, calculus (derivatives, integrals, limits, series), matrices and linear algebra, differential equations, statistics, complex numbers and proofs by induction. Free, no sign-up, on the web and as an Android app.',
    '',
    `- Website: ${base}/`,
    `- Solve any question by URL: ${base}/solve?q=<question> (for example ${base}/solve?q=x%5E2-5x%2B6%3D0)`,
    '- Contact: allmathsolver@gmail.com',
    `- How answers are checked: ${base}/about#accuracy`,
    '',
    '## Math calculators and solvers',
    ...calcs.filter(r => !OTHER_CALCS.includes(r.calc)).map(line),
    '',
    '## Other calculators',
    ...calcs.filter(r => OTHER_CALCS.includes(r.calc)).map(line),
    '',
    '## Guides',
    `- [Blog: maths guides and tutorials](${base}/blog/)`,
    `- [How to solve quadratic equations](${base}/blog/how-to-solve-quadratic-equations/)`,
    `- [How to find the GCF (HCF)](${base}/blog/how-to-find-the-gcf-hcf/)`,
    `- [How to find the LCD of fractions using the LCM](${base}/blog/how-to-find-the-lcd-of-fractions/)`,
    `- [Integration rules with examples](${base}/blog/integration-rules-every-basic-formula-with-examples/)`,
    '',
    '## Quick answers',
    ...qa,
    '',
    '## About',
    `- [About ${SITE.SITE_NAME}](${base}/about): who runs the site and how answers are tested.`,
    `- [Privacy policy](${base}/privacy-policy)`,
    `- [Terms and conditions](${base}/terms-and-conditions)`,
    ''
  ].join('\n');
}

module.exports = { pageHandler, solveHandler, robotsTxt, sitemapXml, llmsTxt, renderPage, baseUrl, contentOf };
