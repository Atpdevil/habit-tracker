const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3456;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'journal.json');
const LOCAL_FIREBASE_FILE = path.join(__dirname, 'firebase-config.local.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

/**
 * Create a default empty journal payload used on first launch.
 */
function createDefaultJournal() {
  return {
    version: 1,
    habits: [
      { id: 'h-exercise', name: 'Exercise', gapAfter: false },
      { id: 'h-water', name: 'Drink Water', gapAfter: false },
      { id: 'h-journal', name: 'Journaling', gapAfter: false },
      { id: 'h-med', name: 'Morning Med', gapAfter: true },
      { id: 'h-nophone', name: 'No Phone 1h', gapAfter: false },
      { id: 'h-nosugar', name: 'No Sugar', gapAfter: false },
      { id: 'h-read', name: 'Read', gapAfter: false },
      { id: 'h-plan', name: 'Daily Plan', gapAfter: true },
      { id: 'h-floss', name: 'Floss', gapAfter: false }
    ],
    graphConfig: {
      title: 'Sleep (hrs)',
      min: 4,
      max: 9,
      step: 0.5
    },
    headings: {
      moments: 'Memorable Moments',
      wins: 'Monthly Wins',
      stats: 'Month Snapshot',
      notes: 'Notes & Reflection',
      habits: 'Habits'
    },
    preferences: {
      fontStyle: 'handwritten',
      tickStyle: 'hatch',
      inkColor: 'charcoal',
      penModel: 'matte-black',
      penWeight: 'medium',
      bookTheme: 'classic-walnut',
      gridStyle: 'square'
    },
    months: {}
  };
}

/**
 * Ensure the local data directory and journal.json file exist.
 */
async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initial = createDefaultJournal();
    await writeJsonAtomic(DATA_FILE, initial);
  }
}

/**
 * Atomically write JSON data to disk via a temporary file rename.
 */
async function writeJsonAtomic(filePath, payload) {
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf8');
  await fs.rename(tempPath, filePath);
}

/**
 * Send a JSON response with status code and headers.
 */
function sendJson(res, statusCode, body) {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

/**
 * Read the full request body up to a safe byte limit and parse as JSON.
 */
function readRequestJson(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { statusCode: 400 }));
      }
    });

    req.on('error', reject);
  });
}

/**
 * Resolve a safe static file path inside PUBLIC_DIR.
 */
function resolvePublicPath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  const relative = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relative);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    return null;
  }
  return resolved;
}

/**
 * Resolve Firebase config from environment variables or gitignored firebase-config.local.json.
 */
async function readLocalFirebaseConfig() {
  const fromEnv = {
    apiKey: process.env.FIREBASE_API_KEY || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.FIREBASE_APP_ID || ''
  };
  if (fromEnv.apiKey && fromEnv.authDomain && fromEnv.projectId && fromEnv.appId) {
    return fromEnv;
  }
  try {
    const raw = await fs.readFile(LOCAL_FIREBASE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.apiKey && parsed.authDomain && parsed.projectId && parsed.appId) {
      return parsed;
    }
  } catch {
    // No local Firebase config file present
  }
  return null;
}

/**
 * Handle API and static file HTTP requests.
 */
async function handleRequest(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, localDisk: true, dataFile: DATA_FILE });
  }

  if (urlPath === '/api/firebase-config' && req.method === 'GET') {
    const firebaseConfig = await readLocalFirebaseConfig();
    return sendJson(
      res,
      200,
      firebaseConfig ? { configured: true, firebaseConfig } : { configured: false }
    );
  }

  if (urlPath === '/api/journal' && req.method === 'GET') {
    try {
      await ensureDataFile();
      const raw = await fs.readFile(DATA_FILE, 'utf8');
      return sendJson(res, 200, JSON.parse(raw));
    } catch (err) {
      return sendJson(res, 500, { error: 'Failed to read journal data', detail: err.message });
    }
  }

  if (urlPath === '/api/journal' && req.method === 'PUT') {
    try {
      const payload = await readRequestJson(req);
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return sendJson(res, 400, { error: 'Journal payload must be a JSON object' });
      }
      await fs.mkdir(DATA_DIR, { recursive: true });
      await writeJsonAtomic(DATA_FILE, payload);
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
    } catch (err) {
      const status = err.statusCode || 500;
      return sendJson(res, status, { error: err.message || 'Failed to save journal data' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const filePath = resolvePublicPath(req.url || '/');
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  try {
    const stat = await fs.stat(filePath);
    const target = stat.isDirectory() ? path.join(filePath, 'index.html') : filePath;
    const ext = path.extname(target).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const content = await fs.readFile(target);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    return req.method === 'HEAD' ? res.end() : res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
}

async function main() {
  await ensureDataFile();
  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      console.error('Unhandled server error:', err);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Internal server error' });
      }
    });
  });

  server.listen(PORT, HOST, () => {
    console.log(`Habit Tracker Book running locally at http://${HOST}:${PORT}`);
    console.log(`Journal data stored in: ${DATA_FILE}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
