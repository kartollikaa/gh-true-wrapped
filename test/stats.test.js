import test from 'node:test';
import assert from 'node:assert/strict';

const requests = [];
const visit = (url) => { globalThis.location = new URL(url); requests.length = 0; };
globalThis.document = { referrer: 'https://example.com/' };
globalThis.Image = class { set src(url) { requests.push(new URL(url)); } };
const { countEvent, countPage } = await import('../docs/stats.js');

test('a card visit is counted without the data from the link', () => {
  visit('https://kartollikaa.github.io/gh-true-wrapped/?q=secret#u=secret&y=2026');
  countPage('/card');
  countEvent('save');
  assert.deepEqual(requests.map((r) => [r.searchParams.get('p'), r.searchParams.get('e'), r.searchParams.get('r')]),
    [['/card', 'false', 'https://example.com/'], ['save', 'true', '']]);
  assert.doesNotMatch(requests.join(), /secret/);
});

test('visits outside the live site are not counted', () => {
  visit('http://localhost:8787/');
  countPage('/');
  assert.equal(requests.length, 0);
});
