#!/usr/bin/env node
/* Bundles the maths engine (src/controllers/solverController.js + src/math + mathjs) into one
 * JavaScript file for the Android app, which runs it with QuickJS when the phone is offline.
 *
 *   NODE_PATH=<dir with esbuild@0.24.2> node scripts/build-offline-engine.js <output.js>
 *
 * The file starts with the engine version (hash of the sources) so the app can show it.
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const esbuild = require('esbuild');

const out = process.argv[2] || path.join(__dirname, '..', 'build', 'ams-engine.js');
const root = path.join(__dirname, '..');
(async () => {
await esbuild.build({
  entryPoints: [path.join(__dirname, 'offline', 'entry.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  legalComments: 'none',
  outfile: out,
  nodePaths: [path.join(root, 'node_modules')],
  plugins: [{
    name: 'stub-database',
    setup(b) {
      b.onResolve({ filter: /config\/database$/ }, () => ({ path: path.join(__dirname, 'offline', 'database-stub.js') }));
    }
  }],
  define: { 'process.env.NODE_ENV': '"production"' }
});
const code = fs.readFileSync(out);
const version = crypto.createHash('sha256').update(code).digest('hex').slice(0, 10);
fs.writeFileSync(out, `/* All Math Solver offline engine ${version} – built ${new Date().toISOString().slice(0, 10)} */\n` + code);
console.log(`${out}: ${(code.length / 1024).toFixed(0)} KB, version ${version}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
