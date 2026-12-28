import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatBookmark,
  generateSlug,
  loadBookmarks,
  normalizeUrl,
} from '../src/lib/bookmarks.ts';

test('normalizes URLs with or without https to the same value', () => {
  assert.equal(
    normalizeUrl('example.com/docs'),
    normalizeUrl('https://example.com/docs'),
  );
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
});

test('preserves bare host-and-port URLs while rejecting explicit non-web schemes', () => {
  assert.equal(
    normalizeUrl('example.com:8080/path'),
    'https://example.com:8080/path',
  );
  assert.throws(() => normalizeUrl('mailto:alice@example.com'), /HTTP or HTTPS/);
  assert.throws(() => normalizeUrl('ftp://example.com'), /HTTP or HTTPS/);
});

test('loads empty bookmark storage without throwing', () => {
  assert.deepEqual(loadBookmarks(null), []);
  assert.deepEqual(loadBookmarks(''), []);
  assert.deepEqual(loadBookmarks('   '), []);
});

test('loads corrupted bookmark storage without throwing', () => {
  assert.deepEqual(loadBookmarks('{not valid JSON'), []);
});

test('loads legacy bookmark values by recovering to an empty list', () => {
  assert.deepEqual(
    loadBookmarks(JSON.stringify(['https://legacy.example', 'mona-ab12'])),
    [],
  );
});

test('loads non-array bookmark storage without throwing', () => {
  assert.deepEqual(
    loadBookmarks(
      JSON.stringify({ url: 'https://example.com', slug: 'mona-ab12' }),
    ),
    [],
  );
});

test('drops malformed entries while preserving valid bookmarks', () => {
  const stored = JSON.stringify([
    { url: 'example.com', slug: 'mona-aB12' },
    { url: 'javascript:alert(1)', slug: 'mona-safe' },
    { url: 'https://valid.example', slug: 'not-a-mona-slug' },
    null,
  ]);

  assert.deepEqual(loadBookmarks(stored), [
    { url: 'https://example.com/', slug: 'mona-aB12' },
  ]);
});

test('formats a bookmark with the exact separator', () => {
  assert.equal(
    formatBookmark({
      url: 'https://www.example.com/',
      slug: 'mona-7fk2',
    }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generates a four-character base62 slug with the Mona prefix', () => {
  assert.match(generateSlug(new Uint8Array([0, 9, 36, 61])), /^mona-[0-9A-Za-z]{4}$/);
});
