import test from 'node:test';
import assert from 'node:assert/strict';
import { commitsInYear, defaultYear, languageShares, mergeDays, mergeRepos, shades, summarize } from '../public/core.js';
import { shapeStats } from '../src/worker.js';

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

test('a repo seen both publicly and by the app counts once', () => {
  assert.equal(mergeRepos([{ name: 'a/x' }], [{ name: 'a/x' }, { name: 'a/y' }]).length, 2);
});

test('merged calendar keeps the larger count of each day', () => {
  assert.deepEqual(mergeDays([['2026-01-01', 5], ['2026-01-02', 1]], [['2026-01-02', 4]]), [['2026-01-01', 5], ['2026-01-02', 4]]);
});

test('only the viewer’s own weeks of the year are counted', () => {
  const week = (iso, c) => ({ w: Date.parse(iso) / 1000, c });
  const list = [
    { author: { login: 'Me' }, weeks: [week('2025-12-21', 7), week('2026-01-04', 3)] },
    { author: null, weeks: [week('2026-01-04', 50)] },
  ];
  assert.equal(commitsInYear(list, 'me', 2026), 3);
});

test('January shows the previous year', () => {
  assert.equal(defaultYear(new Date('2027-01-05')), 2026);
  assert.equal(defaultYear(new Date('2026-12-31')), 2026);
});

test('idle days get the empty shade', () => {
  assert.deepEqual(shades([['d', 0], ['d', 1], ['d', 100]]).at(0), 0);
});

test('private repos visible to the server token never reach visitors', () => {
  const repo = (nameWithOwner, isPrivate) => ({ contributions: { totalCount: 1 }, repository: { nameWithOwner, isPrivate, languages: { edges: [] } } });
  const stats = shapeStats({
    login: 'me', avatarUrl: '', repositories: { nodes: [] },
    contributionsCollection: {
      restrictedContributionsCount: 0, contributionCalendar: { weeks: [] },
      commitContributionsByRepository: [repo('me/open', false), repo('me/secret', true)],
    },
  }, '2026-12-30');
  assert.deepEqual(stats.repos.map((r) => r.name), ['me/open']);
});
