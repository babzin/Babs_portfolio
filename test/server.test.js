const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { ROOT, resolvePublicPath } = require('../server');

test('resolves the public homepage', () => {
  assert.equal(resolvePublicPath('/'), path.join(ROOT, 'index.html'));
});

test('supports the CV aliases', () => {
  assert.equal(resolvePublicPath('/cv'), path.join(ROOT, 'cv.html'));
  assert.equal(resolvePublicPath('/resume'), path.join(ROOT, 'cv.html'));
});

test('resolves ordinary nested assets', () => {
  assert.equal(resolvePublicPath('/assets/js/main.js'), path.join(ROOT, 'assets', 'js', 'main.js'));
});

test('rejects traversal outside the public root', () => {
  assert.equal(resolvePublicPath('/../../etc/passwd'), null);
  assert.equal(resolvePublicPath('/%2e%2e/%2e%2e/etc/passwd'), null);
  assert.equal(resolvePublicPath('/..%2f..%2fetc/passwd'), null);
});

test('rejects sibling paths that share the root name prefix', () => {
  assert.equal(resolvePublicPath('/../Babs_portfolio-secrets/private.txt'), null);
});

test('rejects dotfiles and hidden directories', () => {
  assert.equal(resolvePublicPath('/.env'), null);
  assert.equal(resolvePublicPath('/.git/config'), null);
  assert.equal(resolvePublicPath('/assets/.hidden/file.js'), null);
});

test('rejects malformed encoding, backslashes, and null bytes', () => {
  assert.equal(resolvePublicPath('/%E0%A4%A'), null);
  assert.equal(resolvePublicPath('/assets\\private.js'), null);
  assert.equal(resolvePublicPath('/file%00.txt'), null);
});

test('rejects non-absolute and non-string paths', () => {
  assert.equal(resolvePublicPath('index.html'), null);
  assert.equal(resolvePublicPath(null), null);
});
