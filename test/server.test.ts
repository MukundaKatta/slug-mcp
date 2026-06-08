import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { slugify } from '../src/server.js';

test('basic slugify', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});

test('strips diacritics', () => {
  assert.equal(slugify('Crème brûlée'), 'creme-brulee');
});

test('collapses non-alphanumeric runs', () => {
  assert.equal(slugify("what's the deal?!"), 'what-s-the-deal');
});

test('respects custom separator', () => {
  assert.equal(slugify('hello world', { separator: '_' }), 'hello_world');
});

test('preserves case when lowercase=false', () => {
  assert.equal(slugify('Hello World', { lowercase: false }), 'Hello-World');
});

test('caps at max_length on word boundary', () => {
  const r = slugify('alpha beta gamma delta epsilon', { maxLength: 12 });
  assert.ok(r.length <= 12);
  assert.ok(!r.endsWith('-'));
});

test('empty input returns empty string', () => {
  assert.equal(slugify(''), '');
});

test('all-non-alphanumeric input returns empty', () => {
  assert.equal(slugify('!!!'), '');
});

test('non-positive max_length yields empty string, not a tail-truncated slug', () => {
  assert.equal(slugify('alpha beta', { maxLength: 0 }), '');
  assert.equal(slugify('alpha beta', { maxLength: -5 }), '');
});

test('strips diacritics with custom separator', () => {
  assert.equal(slugify('Crème brûlée', { separator: '_' }), 'creme_brulee');
});
