import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultYear, fullerDays, languageShares, parseCounted, shades, summarize } from '../public/core.js';
import worker, { shapeStats } from '../src/worker.js';

test('summary counts totals, longest streak and best periods', () => {
  const s = summarize([['2026-01-30', 1], ['2026-01-31', 2], ['2026-02-01', 9], ['2026-02-02', 0], ['2026-02-03', 1]]);
  assert.deepEqual([s.total, s.streak, s.bestMonth, s.bestDay], [13, 3, 'February', 'Sun']);
});

test('an empty year has no best month', () => {
  assert.equal(summarize([['2026-01-01', 0]]).bestMonth, '–');
});

test('language weight grows with the square root of commits', () => {
  const shares = languageShares([
    { commits: 900, languages: { Kotlin: 10 } },
    { commits: 100, languages: { Go: 5000 } },
  ]);
  assert.deepEqual(shares, [{ name: 'Kotlin', percent: 75 }, { name: 'Go', percent: 25 }]);
});

test('language percents always add up to 100', () => {
  const shares = languageShares([{ commits: 1, languages: { A: 1, B: 1, C: 1 } }]);
  assert.equal(shares.reduce((s, l) => s + l.percent, 0), 100);
});

test('link data from the command becomes days and percents', () => {
  const { days, languages } = parseCounted('#d=0.12.3&l=C%2B%2B:3000,Go:1000', 2026);
  assert.deepEqual(days, [['2026-01-01', 0], ['2026-01-02', 12], ['2026-01-03', 3]]);
  assert.deepEqual(languages, [{ name: 'C++', percent: 75 }, { name: 'Go', percent: 25 }]);
});

test('a link without a clean result flag counts as partial', () => {
  assert.equal(parseCounted('#d=1&l=Go:1', 2026).partial, true);
  assert.equal(parseCounted('#d=1&l=Go:1&partial=0', 2026).partial, false);
});

test('an incomplete GitHub answer is an error, not a card', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ data: { user: {} }, errors: [{ type: 'FORBIDDEN' }] }));
  globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
  const env = { LIMITER: { limit: async () => ({ success: true }) } };
  const res = await worker.fetch(new Request('https://x.dev/api/stats?u=me&y=2026'), env, { waitUntil() {} });
  assert.equal(res.status, 502);
});

test('broken or missing link data is ignored', () => {
  for (const hash of ['', '#d=', '#d=1.x', '#d=-5']) assert.equal(parseCounted(hash, 2026), null);
});

test('the command calendar wins unless the site clearly sees more', () => {
  const own = [['2026-01-01', 99]];
  assert.equal(fullerDays(own, [['2026-01-01', 100]]), own);
  assert.notEqual(fullerDays(own, [['2026-01-01', 150]]), own);
});

test('January shows the previous year', () => {
  assert.equal(defaultYear(new Date('2027-01-05')), 2026);
  assert.equal(defaultYear(new Date('2026-12-31')), 2026);
});

test('idle days get the empty shade', () => {
  assert.deepEqual(shades([['d', 0], ['d', 1], ['d', 100]]).at(0), 0);
});

test('private repos visible to the server token never reach visitors', () => {
  const repo = (totalCount, isPrivate) => ({ contributions: { totalCount }, repository: { isPrivate, languages: { edges: [] } } });
  const stats = shapeStats({
    login: 'me', avatarUrl: '', repositories: { nodes: [] },
    contributionsCollection: {
      restrictedContributionsCount: 0, contributionCalendar: { weeks: [] },
      commitContributionsByRepository: [repo(1, false), repo(2, true)],
    },
  }, '2026-12-30');
  assert.deepEqual(stats.repos.map((r) => r.commits), [1]);
});
