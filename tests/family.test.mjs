// switcher.js check(): the family list is data from another origin, so every
// field a hostile or broken file could use to reach a page must be refused.
//   node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const src = readFileSync(fileURLToPath(new URL('../switcher.js', import.meta.url)), 'utf8');
const ctx = { window: {}, document: { readyState: 'complete', querySelectorAll: () => [] } };
vm.runInNewContext(src, ctx);
const { check, builtin } = ctx.window.Switcher;
const plain = (x) => JSON.parse(JSON.stringify(x));
const one = (site) => ({ version: 1, sites: [site] });
const ok = { domain: 'cad.place', name: 'CAD Place', mark: { viewBox: '0 0 24 24', paths: [{ d: 'M3 3h18' }] } };

test('the built-in list passes, unchanged', () => {
  assert.deepEqual(plain(check(builtin)), plain(builtin));
});

test('a good site passes; extra fields are dropped', () => {
  const r = check(one({ ...ok, href: 'javascript:alert(1)', mark: { ...ok.mark, onload: 'x', paths: [{ d: 'M3 3h18', style: 'x' }] } }));
  assert.deepEqual(plain(r), plain(one(ok)));
});

test('refused: anything but a list of sites', () => {
  for (const f of [null, 'x', {}, { version: 2, sites: [ok] }, { version: 1, sites: [] }, { version: 1, sites: ok },
    { version: 1, sites: Array.from({ length: 25 }, (_, i) => ({ ...ok, domain: `s${i}.place` })) }]) {
    assert.equal(check(f), null, JSON.stringify(f).slice(0, 60));
  }
});

test('refused: a domain that is not a plain host name', () => {
  for (const domain of ['javascript:alert(1)', 'evil.com/x', 'a.b@evil.com', 'localhost', 'cad.place.', 'CAD.place', '-a.place', 'a..place', '', 3]) {
    assert.equal(check(one({ ...ok, domain })), null, String(domain));
  }
  assert.equal(check({ version: 1, sites: [ok, ok] }), null, 'a duplicate');
});

test('refused: a name with markup or out of range', () => {
  for (const name of ['<img src=x onerror=alert(1)>', 'a"b', 'x'.repeat(41), '', null]) {
    assert.equal(check(one({ ...ok, name })), null, String(name));
  }
});

test('refused: a mark that is not plain path data', () => {
  const bad = [
    { viewBox: '0 0 100 100', paths: [{ d: 'M0 0' }] },
    { viewBox: '0 0 24 24', paths: [] },
    { viewBox: '0 0 24 24', paths: Array(9).fill({ d: 'M0 0' }) },
    { viewBox: '0 0 24 24', paths: [{ d: '"/><script>alert(1)</script>' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'url(javascript:x)' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'M0 0', fill: 'url(#x)' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'M0 0', fill: 'red' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'M'.repeat(2001) }] },
    // names every object has, and a list that reads as a listed string
    { viewBox: 'constructor', paths: [{ d: 'M0 0' }] },
    { viewBox: ['0 0 24 24'], paths: [{ d: 'M0 0' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'M0 0', fill: 'constructor' }] },
    { viewBox: '0 0 24 24', paths: [{ d: 'M0 0', fill: ['#fff'] }] },
  ];
  for (const mark of bad) assert.equal(check(one({ ...ok, mark })), null, JSON.stringify(mark).slice(0, 60));
});
