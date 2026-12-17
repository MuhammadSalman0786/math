'use strict';
/* Photo questions: POST /api/ocr { image: "data:image/jpeg;base64,...", highAccuracy?: true }
 *   -> always 200: { success, text, engine, highAccuracy } or { success: false, friendly: true, message, tryBrowser }
 * GET /api/ocr          -> { available: true }  (the app and the website ask this first)
 * GET /api/ocr/config   -> which readers are on (no keys, ever)
 * GET /api/ocr/stats    -> counts only, admin password (ADMIN_TOKEN) as Bearer token
 * The routing between our own OCR service, Mathpix and Tesseract is in src/controllers/ocrController.js.
 */
const express = require('express');
const ocr = require('../controllers/ocrController');
const { isAdmin } = require('../controllers/contactController');

const router = express.Router();

router.get('/', (req, res) => res.json({ available: true, reader: 'auto' }));
router.get('/config', ocr.config);
router.get('/stats', (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!isAdmin(req)) return res.status(401).json({ success: false, error: 'Admin password needed.' });
  return ocr.statsView(req, res);
});
// a body that is too large or not JSON still gets a friendly answer
router.post('/', express.json({ limit: '8mb' }), ocr.read, (err, req, res, next) => {
  const message = err && err.type === 'entity.too.large' ? 'This photo is too large. Please crop it closer to the question.' : 'Please choose a photo (JPG, PNG or WebP).';
  res.json({ success: false, friendly: true, message, error: message });
});

module.exports = router;
module.exports._fromMathpix = ocr._fromMathpix;
