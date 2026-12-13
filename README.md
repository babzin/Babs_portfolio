# Babs Portfolio

A lightweight static portfolio and CV built with HTML, CSS, and vanilla JavaScript.

## Local development

Requires Node.js 18 or newer.

```bash
npm start
```

Open the local address printed by the server. The server binds to `127.0.0.1` by default. Set `HOST` or `PORT` explicitly if you need a different binding.

For automatic restarts during development:

```bash
npm run dev
```

## Tests

Run the built-in Node.js test suite:

```bash
npm test
```

The tests cover URL path resolution, traversal attempts, malformed paths, and hidden-file restrictions.

## Project structure

- `index.html`: Main portfolio.
- `cv.html`: Standalone CV with print styling and plain-text export.
- `assets/js/main.js`: Portfolio interactions.
- `assets/js/cv.js`: CV theme and text-export interactions.
- `server.js`: Dependency-free local static server.
- `_headers`, `vercel.json`, `.htaccess`: Hosting-specific security headers and routing.
- `test/server.test.js`: Static-server path validation tests.

## Deployment notes

The site is static and can be deployed from the repository root to a static hosting provider. Confirm the provider's publish-directory settings and test the deployed routes and response headers.

Inline JavaScript has been moved into same-origin files, so the script Content Security Policy does not need `unsafe-inline`. Inline CSS and style attributes remain, so the style policy still permits inline styles.

Project descriptions should distinguish prototypes, evolving projects, deployed applications, and measured results. Do not publish user counts, latency, availability, conversion, or load-test claims without reproducible evidence and the environment details needed to interpret them.
