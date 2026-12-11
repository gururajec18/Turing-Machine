const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function ensureVisitsStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(VISITS_FILE)) {
    const initial = { totalVisits: 0, uniqueVisitors: 0, visitorHashes: [] };
    fs.writeFileSync(VISITS_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

let storeQueue = Promise.resolve();

function loadVisits() {
  ensureVisitsStore();
  try {
    const raw = fs.readFileSync(VISITS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      totalVisits: Number(parsed.totalVisits) || 0,
      uniqueVisitors: Number(parsed.uniqueVisitors) || 0,
      visitorHashes: Array.isArray(parsed.visitorHashes) ? parsed.visitorHashes : [],
    };
  } catch {
    return { totalVisits: 0, uniqueVisitors: 0, visitorHashes: [] };
  }
}

function saveVisits(data) {
  ensureVisitsStore();
  const tmpFile = `${VISITS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, VISITS_FILE);
}

function hashVisitorId(id) {
  return crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 24);
}

function recordVisit(clientId) {
  const run = storeQueue.then(() => {
    const data = loadVisits();
    const safeId =
      typeof clientId === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(clientId)
        ? clientId
        : crypto.randomUUID();

    const hash = hashVisitorId(safeId);
    data.totalVisits += 1;

    if (!data.visitorHashes.includes(hash)) {
      data.visitorHashes.push(hash);
      data.uniqueVisitors += 1;
    }

    saveVisits(data);
    return {
      totalVisits: data.totalVisits,
      uniqueVisitors: data.uniqueVisitors,
      visitorId: safeId,
    };
  });
  storeQueue = run.catch(() => {});
  return run;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res, urlPath) {
  let cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  if (cleanPath === '/' || cleanPath === '/alan-turing' || cleanPath === '/simulator') {
    cleanPath = '/index.html';
  }

  const resolvedPath = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolvedPath.startsWith(PUBLIC_DIR + path.sep) && resolvedPath !== PUBLIC_DIR) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stat) => {
    if (err || !stat.isFile()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallback, (fbErr, content) => {
        if (fbErr) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
      });
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    fs.readFile(resolvedPath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal server error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/visits' && req.method === 'GET') {
    const data = loadVisits();
    return sendJson(res, 200, {
      totalVisits: data.totalVisits,
      uniqueVisitors: data.uniqueVisitors,
    });
  }

  if (urlPath === '/api/visits' && req.method === 'POST') {
    try {
      const raw = await readRequestBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const result = await recordVisit(body.visitorId);
      return sendJson(res, 200, result);
    } catch {
      return sendJson(res, 400, { error: 'Invalid request body' });
    }
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, req.url || '/');
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

if (require.main === module) {
  ensureVisitsStore();
  server.listen(PORT, () => {
    console.log(`Turing Machine Webapp running at http://localhost:${PORT}`);
  });
}

module.exports = { server, recordVisit, loadVisits };
