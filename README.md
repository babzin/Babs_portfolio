# Babs Portfolio

A lightweight static portfolio and CV built with HTML, CSS, and vanilla JavaScript.

## Local development

Requires Node.js 20 or newer.

```bash
npm start
```

Open the local address printed by the server. The server binds to `127.0.0.1` by default. Set `HOST` or `PORT` explicitly if needed.

For automatic restarts:

```bash
npm run dev
```

## Tests

```bash
npm test
```

The Node.js test suite covers path traversal, malformed URLs, static responses, security headers, HEAD requests, and unsupported methods.

## Project structure

- `index.html`: Main portfolio.
- `cv.html`: Standalone CV with print styling and plain-text export.
- `assets/js/main.js`: Portfolio interactions.
- `assets/js/cv.js`: CV theme and text-export interactions.
- `server.js`: Dependency-free local static server.
- `test/server.test.js`: Server path and HTTP behaviour tests.
- `_headers`, `vercel.json`, `.htaccess`: Hosting-specific security headers and routing.

## Deployment

The site can be deployed as a static site. Confirm the hosting provider's publish-directory settings and test the deployed routes and response headers.

Inline JavaScript has been moved into same-origin files, so the script Content Security Policy does not need `unsafe-inline`. Inline CSS remains in the current HTML, so the style policy still permits inline styles.

All product projects in this portfolio are MVPs. A live preview or demo does not mean a product is production-ready. Descriptions should distinguish implemented code from planned or incomplete work. Do not publish performance, user-count, availability, conversion, or load-test claims without reproducible evidence and the environment details needed to interpret them.
