#!/usr/bin/env node
/* Builds the speed-optimised copies of the site's assets. Run after changing CSS/JS or icons:
 *
 *   npm install --no-save esbuild@0.24.2 subset-font@2.3.0   (build tools, not needed on the server)
 *   node scripts/build-assets.js
 *
 * 1. Minified copies: public/css/style.min.css, public/js/app.min.js, ... Each starts with the hash of
 *    its source file; the server only serves a minified copy while that hash still matches, so an
 *    edited source file is never hidden behind an old minified one (src/seo/minified.js).
 * 2. Font Awesome, self-hosted and cut down to the icons the site uses: public/vendor/fa/fa.css
 *    plus the three fonts (a few KB instead of ~380 KB, and font-display: swap).
 *    Font Awesome Free 6.4.0, https://fontawesome.com/license/free (Icons CC BY 4.0, Fonts SIL OFL 1.1, Code MIT).
 *    The original files are downloaded from cdnjs.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const MINIFY = ['/css/style.css', '/js/site-routes.js', '/js/app.js', '/js/lang.js', '/js/pwa.js', '/js/app-ui.js'];
const FA_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/';
const FA_FONTS = ['fa-solid-900', 'fa-regular-400', 'fa-brands-400'];

const hash10 = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) { reject(new Error(`${url}: HTTP ${res.statusCode}`)); res.resume(); return; }
      const parts = [];
      res.on('data', (c) => parts.push(c));
      res.on('end', () => resolve(Buffer.concat(parts)));
    }).on('error', reject);
  });
}

async function minify() {
  const esbuild = require('esbuild');
  for (const file of MINIFY) {
    const src = fs.readFileSync(path.join(PUB, file));
    const loader = file.endsWith('.css') ? 'css' : 'js';
    // plain scripts (not modules): esbuild keeps top-level names, which other files and onclick= use
    const out = esbuild.transformSync(src.toString('utf8'), { loader, minify: true, target: loader === 'js' ? 'es2019' : 'chrome80', legalComments: 'none' });
    const minFile = file.replace(/\.(css|js)$/, '.min.$1');
    fs.writeFileSync(path.join(PUB, minFile), `/*src:${hash10(src)}*/` + out.code);
    console.log(`${minFile}: ${src.length} -> ${out.code.length} bytes`);
  }
}

// every fa-* class written anywhere in the site's pages and scripts
function usedIcons() {
  const files = [path.join(PUB, 'index.html'), path.join(PUB, 'offline.html')];
  for (const dir of [path.join(PUB, 'js'), path.join(ROOT, 'src')]) {
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else if (/\.(js|html)$/.test(e.name) && !/\.min\.js$/.test(e.name)) files.push(p);
    });
    walk(dir);
  }
  const names = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/fa-[a-z0-9-]+/g)) names.add(m[0]);
  return names;
}

// Drops the helper rules (sizes, rotations, stacks, animations...) for classes the site never uses.
// A rule stays when one of its selectors names only classes in use (or no fa- class at all).
function pruneUnused(css, used) {
  const okSel = (sel) => (sel.match(/\.fa-[a-z0-9-]+/g) || []).every((c) => used.has(c.slice(1)));
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    const body = css.slice(open + 1, j - 1);
    if (head.startsWith('@keyframes')) {
      const name = head.split(/\s+/)[1];
      if (used.has(name)) out.push(`${head}{${body}}`); // fa-spin etc.
    } else if (head.startsWith('@media') || head.startsWith('@supports')) {
      const inner = pruneUnused(body, used);
      if (inner) out.push(`${head}{${inner}}`);
    } else if (head.startsWith('@')) {
      out.push(`${head}{${body}}`);
    } else {
      const keep = head.split(',').filter(okSel);
      if (keep.length) out.push(`${keep.join(',')}{${body}}`);
    }
    i = j;
  }
  return out.join('');
}

async function fontAwesome() {
  const subsetFont = require('subset-font');
  const css = (await get(FA_BASE + 'css/all.min.css')).toString('utf8');
  const used = usedIcons();
  const codepoints = new Set();
  // icon rules look like ".fa-a:before,.fa-b:before{content:"\f00d"}": keep only the icons in use
  let out = css.replace(/((?:\.fa-[a-z0-9-]+:(?:before|after),?)+)\{content:"([^"]*)"\}/g, (rule, selectors, content) => {
    const keep = selectors.split(',').filter((s) => used.has(s.replace(/:(?:before|after)$/, '').slice(1)));
    if (!keep.length) return '';
    for (const ch of content.replace(/\\([0-9a-f]+)/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))) codepoints.add(ch);
    return `${keep.join(',')}{content:"${content}"}`;
  });
  // fonts: only the current families (the v4/v5 compatibility names are not used), woff2, swap
  out = out.replace(/@font-face\{[^}]*\}/g, '');
  const faces = [
    ['Font Awesome 6 Brands', 400, 'fa-brands-400'],
    ['Font Awesome 6 Free', 400, 'fa-regular-400'],
    ['Font Awesome 6 Free', 900, 'fa-solid-900']
  ].map(([family, weight, file]) => `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(/vendor/fa/${file}.woff2?v=__${file}__) format("woff2")}`).join('');
  out = out.replace(/\/\*![\s\S]*?\*\//, '');
  out = pruneUnused(out, used);
  const text = [...codepoints].join('');
  fs.mkdirSync(path.join(PUB, 'vendor/fa'), { recursive: true });
  let final = faces + out;
  for (const f of FA_FONTS) {
    const font = await get(FA_BASE + `webfonts/${f}.woff2`);
    const small = await subsetFont(font, text, { targetFormat: 'woff2' });
    fs.writeFileSync(path.join(PUB, `vendor/fa/${f}.woff2`), small);
    final = final.replace(`__${f}__`, hash10(small));
    console.log(`vendor/fa/${f}.woff2: ${font.length} -> ${small.length} bytes`);
  }
  final = '/*! Font Awesome Free 6.4.0 (subset) by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2023 Fonticons, Inc. */\n' + final;
  fs.writeFileSync(path.join(PUB, 'vendor/fa/fa.css'), final);
  console.log(`vendor/fa/fa.css: ${css.length} -> ${final.length} bytes, ${codepoints.size} icons`);
}

(async () => {
  if (!process.argv.includes('--no-fa')) await fontAwesome();
  await minify();
})().catch((e) => { console.error(e); process.exit(1); });
