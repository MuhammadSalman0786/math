'use strict';
/* Settings. Everything comes from the environment (the .env file next to this one, or systemd).
 * ANTHROPIC_API_KEY is read by the SDK itself; it is never logged and never sent to the app. */
const fs = require('fs');
const path = require('path');

const envFile = process.env.APP_API_ENV_FILE || path.join(__dirname, '.env');
try { if (fs.existsSync(envFile)) process.loadEnvFile(envFile); } catch (e) { console.error('[app-api] could not read the .env file'); }

const int = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : d; };

module.exports = {
  PORT: int(process.env.APP_API_PORT, 3010),
  HOST: '127.0.0.1',                                   // never public: Nginx forwards /api/app/ here
  // free photo / fallback / "Explain more" solves per visitor per day (the one number to change)
  FREE_DAILY_SOLVES: int(process.env.FREE_DAILY_SOLVES, 3),
  PER_MINUTE: 10,                                      // requests per minute per IP
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
  MODEL_EASY: 'claude-haiku-5-5',
  MODEL_HARD: 'claude-sonnet-5-5',
  MAX_TOKENS: { read: 300, solve: 1500, explain: 2500 },
  STATE_DIR: process.env.APP_API_STATE_DIR || path.join(__dirname, 'state'),
  WEBSITE: process.env.APP_API_WEBSITE || 'http://127.0.0.1:3000',   // to check app logins (read only)
  ANTHROPIC_BASE_URL: process.env.ANTHROPIC_BASE_URL || undefined,    // tests only (mock server)
  hasKey: () => !!(process.env.ANTHROPIC_API_KEY || '').trim(),
};
