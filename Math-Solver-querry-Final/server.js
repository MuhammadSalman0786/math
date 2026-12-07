const express = require('express');
const path = require('path');
const solverRoutes = require('./src/routes/solverRoutes');
const historyRoutes = require('./src/routes/historyRoutes');
const authRoutes = require('./src/routes/authRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const { attachUser } = require('./src/config/security');
const seo = require('./src/seo/pages');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.set('trust proxy', true); // Render / Vercel sit behind a proxy: use the real protocol and host

// ---- One main domain: SITE_URL (e.g. https://allmathsolver.com) for canonical links,
// og:url, structured data, robots.txt and sitemap.xml; every other host -> 301 to it.
const domain = require('./src/seo/domain');
app.get('/healthz', (req, res) => res.type('text/plain').send('ok')); // for uptime monitors
const pwa = require('./src/app/pwa');
// Digital Asset Links for the Google Play app (must be reachable on the main domain, no redirect)
app.get('/.well-known/assetlinks.json', pwa.assetLinks);
app.use(domain.redirectToMainDomain);
// small JSON bodies everywhere, except the photo reader, which parses its own (a few MB) body
const smallJson = express.json({ limit: '20kb' });
app.use((req, res, next) => (req.path.startsWith('/api/ocr') ? next() : smallJson(req, res, next)));

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// robots.txt and sitemap.xml (real files for search engines)
app.get('/robots.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').send(seo.robotsTxt(req));
});
app.get('/llms.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(seo.llmsTxt(req));
});
app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml; charset=utf-8').send(seo.sitemapXml(req));
});

// Private page for reading contact-form messages (password = ADMIN_TOKEN). Not indexed.
app.get('/admin/messages', (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.sendFile(path.join(__dirname, 'admin', 'messages.html'));
});

// Account deletion page (linked from the app and from Google Play's Data safety section)
app.get('/delete-account', (req, res) => res.sendFile(path.join(__dirname, 'public', 'delete-account.html')));

// Installable app: service worker (always revalidated) and the offline page (not indexed)
app.get('/sw.js', pwa.serviceWorker);
app.get('/offline.html', (req, res, next) => { res.setHeader('X-Robots-Tag', 'noindex'); next(); });

// The page template must not be served raw (duplicate of the home page)
app.get('/index.html', (req, res) => res.redirect(301, '/'));

// Minified CSS/JS (built by scripts/build-assets.js; falls back to the source file when out of date)
const { minifiedMiddleware, MINIFIED_FILES } = require('./src/seo/minified');
app.get(MINIFIED_FILES, minifiedMiddleware);

// Static files (CSS, JS, images). index: false so "/" is rendered by the page handler below.
app.use(express.static(path.join(__dirname, 'public'), {
  index: false, redirect: false,
  setHeaders: (res, filePath) => {
    const req = res.req;
    if (/\.(css|js)$/.test(filePath) && req && req.query && req.query.v) {
      // versioned URL (?v=<content hash>): the file at this URL never changes
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (/\.(png|jpe?g|webp|gif|svg|ico|woff2?)$/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=2592000'); // images and icons: 30 days
    } else if (/\.apk$/.test(filePath)) {
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="all-math-solver.apk"');
      res.setHeader('Cache-Control', 'public, max-age=3600');
    } else if (/sw\.js$/.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    }
  }
}));

// Reads the login token (if any) for every API request
app.use('/api', attachUser);
app.use('/api/ocr', require('./src/routes/ocrRoutes'));
app.use('/api/solve', solverRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);

app.use('/api', (req, res) => res.status(404).json({ success: false, error: 'Not found' }));

// Every page URL (/, /age-calculator, /about, ...) gets its own server-rendered HTML. (/blog is the WordPress site.)
// Unknown URLs return a real 404 page.
app.get('/solve', seo.solveHandler);
app.get('*', seo.pageHandler);

// Bad JSON bodies etc.
app.use((err, req, res, next) => {
  console.error('Request Error:', err.message);
  res.status(err.status || 500).json({ success: false, error: 'Invalid request.' });
});

// On Vercel the app is exported and Vercel runs it; locally we start a server.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 AllMath App Running at: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
}

module.exports = app;
