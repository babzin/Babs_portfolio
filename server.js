const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = fs.realpathSync(__dirname);
const PORT_VALUE = Number(process.env.PORT);
const PORT = Number.isInteger(PORT_VALUE) && PORT_VALUE >= 0 && PORT_VALUE <= 65535 ? PORT_VALUE : 8080;
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf'
});

const SECURITY_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), screen-wake-lock=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me; frame-ancestors 'self';",
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cache-Control': 'no-cache'
});

function isWithinRoot(candidatePath) {
  const relativePath = path.relative(ROOT, candidatePath);
  return relativePath === '' || (
    relativePath !== '..' &&
    !relativePath.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativePath)
  );
}

/**
 * Resolve a URL pathname to a public file.
 * Returns null for malformed paths, traversal attempts, and dotfiles.
 */
function resolvePublicPath(requestPath) {
  if (typeof requestPath !== 'string') return null;

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(requestPath);
  } catch {
    return null;
  }

  if (!decodedPath.startsWith('/') || decodedPath.includes('\\') || decodedPath.includes('\0')) {
    return null;
  }

  if (decodedPath.split('/').some(segment =>
    segment.startsWith('.') && segment !== '.' && segment !== '..'
  )) {
    return null;
  }

  const routes = {
    '/': '/index.html',
    '/cv': '/cv.html',
    '/resume': '/cv.html'
  };
  const normalizedPath = routes[decodedPath] || decodedPath;
  const candidatePath = path.resolve(ROOT, `.${normalizedPath}`);

  return isWithinRoot(candidatePath) ? candidatePath : null;
}

function sendText(res, statusCode, message, method = 'GET') {
  const body = Buffer.from(message, 'utf8');
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length
  });
  res.end(method === 'HEAD' ? undefined : body);
}

async function handleRequest(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendText(res, 405, 'Method Not Allowed', req.method);
    return;
  }

  let requestUrl;
  try {
    requestUrl = new URL(req.url, 'http://localhost');
  } catch {
    sendText(res, 400, 'Bad Request', req.method);
    return;
  }

  const filePath = resolvePublicPath(requestUrl.pathname);
  if (!filePath) {
    sendText(res, 403, 'Forbidden', req.method);
    return;
  }

  try {
    const realPath = await fs.promises.realpath(filePath);
    if (!isWithinRoot(realPath)) {
      sendText(res, 403, 'Forbidden', req.method);
      return;
    }

    const stats = await fs.promises.stat(realPath);
    if (!stats.isFile()) {
      sendText(res, 404, 'Not Found', req.method);
      return;
    }

    const extension = path.extname(realPath).toLowerCase();
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
      'Content-Length': stats.size
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(realPath);
    stream.on('error', error => {
      console.error('Static file stream failed:', error.message);
      if (!res.headersSent) {
        sendText(res, 500, 'Internal Server Error');
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      sendText(res, 404, 'Not Found', req.method);
      return;
    }

    console.error('Request failed:', error.message);
    sendText(res, 500, 'Internal Server Error', req.method);
  }
}

function createServer() {
  return http.createServer((req, res) => {
    void handleRequest(req, res);
  });
}

if (require.main === module) {
  const server = createServer();
  server.on('error', error => {
    console.error('Portfolio server failed to start:', error.message);
    process.exitCode = 1;
  });
  server.listen(PORT, HOST, () => {
    console.log(`Portfolio server listening at http://${HOST}:${PORT}`);
  });
}

module.exports = { ROOT, resolvePublicPath, createServer };
