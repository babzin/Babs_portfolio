const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { ROOT, resolvePublicPath, createServer } = require('../server');

test('resolves the public homepage and CV aliases', () => {
  assert.equal(resolvePublicPath('/'), path.join(ROOT, 'index.html'));
  assert.equal(resolvePublicPath('/cv'), path.join(ROOT, 'cv.html'));
  assert.equal(resolvePublicPath('/resume'), path.join(ROOT, 'cv.html'));
});

test('resolves same-origin assets', () => {
  assert.equal(resolvePublicPath('/assets/js/main.js'), path.join(ROOT, 'assets', 'js', 'main.js'));
});

test('rejects traversal and encoded traversal', () => {
  for (const input of ['/../../etc/passwd', '/%2e%2e/%2e%2e/etc/passwd', '/..%2f..%2fetc/passwd']) {
    assert.equal(resolvePublicPath(input), null, input);
  }
});

test('rejects hidden files and directories', () => {
  for (const input of ['/.env', '/.git/config', '/assets/.hidden/file.js']) {
    assert.equal(resolvePublicPath(input), null, input);
  }
});

test('rejects malformed paths', () => {
  for (const input of ['/%E0%A4%A', '/assets\\private.js', '/file%00.txt', 'index.html', null]) {
    assert.equal(resolvePublicPath(input), null, String(input));
  }
});

test('serves static content with security headers and supports HEAD', async t => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise(resolve => server.close(resolve)));

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
  assert.doesNotMatch(response.headers.get('content-security-policy'), /script-src[^;]*unsafe-inline/);

  const head = await fetch(base + '/cv', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('rejects unsupported methods and does not reveal filesystem details', async t => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise(resolve => server.close(resolve)));

  const base = `http://127.0.0.1:${server.address().port}`;
  const post = await fetch(base + '/', { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');

  const missing = await fetch(base + '/not-a-real-file');
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), 'Not Found');
});
