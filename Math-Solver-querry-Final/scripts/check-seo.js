#!/usr/bin/env node
/* Checks every page of a running copy of the site before a deploy:
 *
 *   node scripts/check-seo.js http://localhost:3001
 *
 * - status 200, one <h1>, unique title (< 60 characters, ends with the site name) and description (< 155),
 *   canonical link, valid JSON-LD
 * - enough text on calculator pages, 4-6 related links, no dead internal links
 * - every "Try this example" question gives exactly the answer written on the page
 * - sitemap.xml, robots.txt and the old redirects
 */
const SITE = require('../public/js/site-routes.js');
const { contentOf } = require('../src/seo/pages');
const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const solverTypes = new Set(['expression', 'induction', ...Object.keys(SITE.TOPICS)]);
let bad = 0;
const fail = (p, m) => { bad++; console.log('FAIL', p, m); };
const get = (p, o) => fetch(base + p, { redirect: 'manual', ...o });

function payloadOf(calc, t) {
  const p = t.split('|');
  if (solverTypes.has(calc)) return { query: t };
  if (calc === 'quadratic') { const [a, b, c] = t.split(','); return { a, b, c }; }
  if (calc === 'lcm' || calc === 'gcf') return { numbers: t };
  if (calc === 'percentage') return { mode: p[0], x: p[1], y: p[2] };
  if (calc === 'proportion') return { a: p[0], b: p[1], c: p[2], d: p[3] };
  if (calc === 'acdc') return { voltage: p[0], conversionType: p[1], rectifierType: p[2] };
  if (calc === 'age') return { dob: t };
  if (calc === 'matrix') { const m = (s) => s.split(';').map(r => r.split(',')); return { op: p[0], a: m(p[1]), ...(p[2] ? { b: m(p[2]) } : {}) }; }
}

(async () => {
  const titles = new Map(), descs = new Map(), links = new Set();
  const sitemap = await (await get('/sitemap.xml')).text();
  for (const r of SITE.ROUTES) {
    const res = await get(r.path), html = await res.text();
    if (res.status !== 200) fail(r.path, 'status ' + res.status);
    const h1 = (html.match(/<h1\b/g) || []).length;
    if (h1 !== 1) fail(r.path, h1 + ' h1');
    const title = html.match(/<title>([^<]*)/)[1].replace(/&amp;/g, '&');
    const desc = html.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&amp;/g, '&');
    if (title.length >= 60 || !title.endsWith('| All Math Solver')) fail(r.path, 'title ' + title.length + ' ' + title);
    if (desc.length >= 155) fail(r.path, 'description ' + desc.length);
    if (titles.has(title)) fail(r.path, 'same title as ' + titles.get(title));
    if (descs.has(desc)) fail(r.path, 'same description as ' + descs.get(desc));
    titles.set(title, r.path); descs.set(desc, r.path);
    const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
    if (new URL(canon).pathname !== r.path) fail(r.path, 'canonical ' + canon);
    if (!sitemap.includes(`<loc>${canon}</loc>`)) fail(r.path, 'not in sitemap.xml');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch (e) { fail(r.path, 'JSON-LD ' + e.message); return {}; } });
    for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) links.add(m[1]);
    if (!r.calc) continue;
    const c = contentOf(r.calc);
    const faq = ld.find(d => d['@type'] === 'FAQPage');
    if (!faq || faq.mainEntity.length !== c.faqs.length + 1) fail(r.path, 'FAQPage');
    const from = html.indexOf('id="calcDescriptions"'), body = html.slice(from, html.indexOf('</section>', from));
    const words = body.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
    const rel = (body.match(/<ul class="related-calcs">[\s\S]*?<\/ul>/) || [''])[0].match(/<a /g) || [];
    if (rel.length < 4 || rel.length > 6) fail(r.path, rel.length + ' related links');
    if (words < 600) fail(r.path, 'only ' + words + ' words');
    const tries = (c.examples || []).filter(e => e.try);
    for (const e of tries) {
      const j = await (await get('/api/solve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: r.calc, payload: payloadOf(r.calc, e.try) }) })).json();
      if (!j.success || (e.tex && j.answer !== e.tex)) fail(r.path, `"${e.title}": page ${e.tex} | solver ${j.answer || j.error}`);
      else if (!e.tex) console.log('   check by eye:', r.path, '|', e.a, '|', j.answer);
      if (!body.includes('class="try-example"')) fail(r.path, 'no try button');
    }
    console.log('ok', r.path, '|', title, '|', words, 'words |', tries.length, 'tries |', c.faqs.length, 'faqs');
  }
  for (const l of links) { if (l.startsWith('/blog')) continue; const s = (await get(l)).status; if (s !== 200) fail(l, 'link ' + s); }
  for (const [a, b] of Object.entries(SITE.REDIRECTS)) { const r = await get(a); if (r.status !== 301 || r.headers.get('location') !== b) fail(a, 'redirect ' + r.status + ' ' + r.headers.get('location')); }
  const robots = await (await get('/robots.txt')).text();
  for (const l of ['Disallow: /blog/wp-admin/', 'Allow: /blog/wp-admin/admin-ajax.php', '/sitemap.xml', '/blog/sitemap_index.xml', 'Disallow: /api/']) if (!robots.includes(l)) fail('/robots.txt', 'missing ' + l);
  if ((await get('/no-such-page')).status !== 404) fail('/no-such-page', 'not 404');
  console.log(bad ? `${bad} problem(s)` : `All good: ${SITE.ROUTES.length} pages, ${(sitemap.match(/<loc>/g) || []).length} sitemap URLs, ${Object.keys(SITE.REDIRECTS).length} redirects`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
