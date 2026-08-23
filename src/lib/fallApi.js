// Wraps the same Flask endpoints Analyzer.html used to poll:
//   GET  /health   -> { status, classes: [...] }
//   GET  /latest   -> { ax, ay, az, gx, gy, gz, mag }
//   POST /predict  -> { label, confidence, probabilities, context }
//
// Set VITE_API_BASE_URL in your .env file if server.py isn't running
// on the default http://127.0.0.1:5050.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5050";

async function getJSON(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`${path} responded ${res.status}`);
  return res.json();
}

async function postJSON(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`${path} responded ${res.status}`);
  return res.json();
}

export const fallApi = {
  health: () => getJSON("/health"),
  latest: () => getJSON("/latest"),
  predict: (window) => postJSON("/predict", { window })
};

export const WINDOW_SIZE = 20; // must match server.py / train.py
export const PRED_EVERY = 10; // run a new prediction every N samples
export const POLL_INTERVAL_MS = 100; // matches the 10Hz publish rate
