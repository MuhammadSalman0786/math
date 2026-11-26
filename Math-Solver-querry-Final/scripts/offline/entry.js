// Entry of the offline engine used by the Android app (no server, no database).
// It exposes amsSolve(type, payloadJson) -> JSON string, the same reply as POST /api/solve.
const { solveRequest } = require('../../src/controllers/solverController');

globalThis.amsSolve = function amsSolve(type, payloadJson) {
  try {
    const payload = JSON.parse(payloadJson || '{}');
    if (!payload || typeof payload !== 'object') return JSON.stringify({ success: false, error: 'Missing input.' });
    const out = solveRequest(type, payload);
    if (out.error) return JSON.stringify({ success: false, error: out.error });
    return JSON.stringify({ success: true, title: out.title, answer: out.result.answer, steps: out.result.steps });
  } catch (e) {
    return JSON.stringify({ success: false, error: 'Something went wrong while solving. Please check the expression and try again.' });
  }
};
