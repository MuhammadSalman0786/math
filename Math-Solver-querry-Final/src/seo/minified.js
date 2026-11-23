// Serves the minified copy of a CSS/JS file (built by scripts/build-assets.js) instead of the
// source file, but only while the copy was built from the current source: each minified file starts
// with /*src:<hash of its source>*/. If the source was edited and not rebuilt, the source is served.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PUBLIC_DIR = path.join(__dirname, '../../public');
const FILES = ['/css/style.css', '/js/site-routes.js', '/js/app.js', '/js/lang.js', '/js/pwa.js', '/js/app-ui.js'];
const cache = new Map();

function minifiedFor(file) {
  if (cache.has(file) && process.env.NODE_ENV !== 'development') return cache.get(file);
  let body = null;
  try {
    const src = fs.readFileSync(path.join(PUBLIC_DIR, file));
    const min = fs.readFileSync(path.join(PUBLIC_DIR, file.replace(/\.(css|js)$/, '.min.$1')), 'utf8');
    const want = `/*src:${crypto.createHash('sha256').update(src).digest('hex').slice(0, 10)}*/`;
    if (min.startsWith(want)) body = min.slice(want.length);
  } catch (e) { /* no minified copy */ }
  cache.set(file, body);
  return body;
}

function minifiedMiddleware(req, res, next) {
  const body = minifiedFor(req.path);
  if (body === null) return next();
  res.type(req.path.endsWith('.css') ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', req.query && req.query.v ? 'public, max-age=31536000, immutable' : 'public, max-age=0');
  res.send(body);
}

module.exports = { minifiedMiddleware, MINIFIED_FILES: FILES };
