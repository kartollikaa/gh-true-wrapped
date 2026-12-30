import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCard, shades, summarize } from '../docs/core.js';

const link = (changes = {}) => `#${new URLSearchParams({ u: 'me', y: '2026', a: '1', s: '5', d: '0.12.3', l: 'Go:1', partial: '0', ...changes })}`;

test('summary counts totals, longest streak and best periods', () => {
  const s = summarize([['2026-01-30', 1], ['2026-01-31', 2], ['2026-02-01', 9], ['2026-02-02', 0], ['2026-02-03', 1]]);
  assert.deepEqual([s.total, s.streak, s.bestMonth, s.bestDay], [13, 3, 'February', 'Sun']);
});

test('an empty year has no best month', () => {
  assert.equal(summarize([['2026-01-01', 0]]).bestMonth, '–');
});

test('idle days get the empty shade', () => {
  assert.equal(shades([['d', 0], ['d', 1], ['d', 100]])[0], 0);
});

test('link data becomes days and language percents', () => {
  const card = parseCard(link({ l: 'C++:3000,Go:1000' }));
  assert.deepEqual(card.days, [['2026-01-01', 0], ['2026-01-02', 12], ['2026-01-03', 3]]);
  assert.deepEqual(card.languages, [{ name: 'C++', percent: 75 }, { name: 'Go', percent: 25 }]);
  assert.deepEqual([card.login, card.stars, card.partial], ['me', 5, false]);
});

test('language percents always add up to 100', () => {
  const { languages } = parseCard(link({ l: 'A:1,B:1,C:1' }));
  assert.equal(languages.reduce((sum, l) => sum + l.percent, 0), 100);
});

test('damaged links are refused', () => {
  const bad = [{ u: '<img>' }, { u: '' }, { y: '1999' }, { a: '../x' }, { s: 'x' }, { d: '' }, { d: '1.x' }, { d: '-5' }, { d: Array(367).fill(1).join('.') }];
  for (const changes of bad) assert.equal(parseCard(link(changes)), null, JSON.stringify(changes));
  assert.equal(parseCard(''), null);
});

test('a card without commits has no languages', () => {
  assert.deepEqual(parseCard(link({ l: '' })).languages, []);
});

test('a link without a clean result flag counts as partial', () => {
  assert.equal(parseCard(link({ partial: '' })).partial, true);
});
