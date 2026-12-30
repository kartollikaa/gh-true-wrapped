const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LEVELS = [[9000, 'God Mode'], [4000, 'Legend'], [2000, 'Wizard'], [1000, 'Elite'], [500, 'Ninja'], [100, 'Explorer'], [0, 'Rookie']];

export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** January still shows the year that has just ended. */
export const defaultYear = (now) => now.getUTCFullYear() - (now.getUTCMonth() === 0 ? 1 : 0);

const indexOfMax = (list) => list.indexOf(Math.max(...list));

export function summarize(days) {
  const months = Array(12).fill(0);
  const weekdays = Array(7).fill(0);
  let total = 0, streak = 0, run = 0;
  for (const [date, count] of days) {
    total += count;
    months[Number(date.slice(5, 7)) - 1] += count;
    weekdays[weekday(date)] += count;
    run = count > 0 ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  return {
    total, streak, months,
    bestMonth: total ? MONTHS[indexOfMax(months)] : '–',
    bestDay: total ? WEEKDAYS[indexOfMax(weekdays)] : '–',
    level: LEVELS.find(([min]) => total >= min)[1],
  };
}

/** Shade 0–4 per day, by quartiles of the active days. */
export function shades(days) {
  const active = days.map((d) => d[1]).filter(Boolean).sort((a, b) => a - b);
  const q = [0.25, 0.5, 0.75].map((p) => active[Math.floor(p * active.length)]);
  return days.map(([, n]) => (n === 0 ? 0 : 1 + q.filter((limit) => n >= limit).length));
}

/** Square root keeps one very active repo from hiding all the others. */
export function languageShares(repos) {
  const weights = new Map();
  for (const { commits, languages } of repos) {
    const top = Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const bytes = top.reduce((sum, [, size]) => sum + size, 0);
    if (!bytes || !commits) continue;
    for (const [name, size] of top) {
      weights.set(name, (weights.get(name) ?? 0) + (Math.sqrt(commits) * size) / bytes);
    }
  }
  return toPercent([...weights].sort((a, b) => b[1] - a[1]).slice(0, 5));
}

function toPercent(entries) {
  const sum = entries.reduce((s, [, w]) => s + w, 0);
  const kept = entries.filter(([, w]) => w / sum >= 0.01);
  const keptSum = kept.reduce((s, [, w]) => s + w, 0);
  const parts = kept.map(([name, w]) => ({ name, exact: (100 * w) / keptSum }));
  const left = 100 - parts.reduce((s, p) => s + Math.floor(p.exact), 0);
  const bump = new Set([...parts].sort((a, b) => (b.exact % 1) - (a.exact % 1)).slice(0, left));
  return parts.map((p) => ({ name: p.name, percent: Math.floor(p.exact) + (bump.has(p) ? 1 : 0) }));
}

export function mergeRepos(publicRepos, appRepos) {
  const known = new Set(publicRepos.map((r) => r.name));
  return [...publicRepos, ...appRepos.filter((r) => !known.has(r.name))];
}

export function commitsInYear(contributors, login, year) {
  const mine = contributors.find((c) => c.author?.login.toLowerCase() === login.toLowerCase());
  const from = Date.UTC(year, 0, 1) / 1000, to = Date.UTC(year + 1, 0, 1) / 1000;
  return (mine?.weeks ?? []).filter((w) => w.w >= from && w.w < to).reduce((s, w) => s + w.c, 0);
}

/** The public and the signed-in calendar each miss some activity, so take the fuller one per day. */
export function mergeDays(a, b) {
  const merged = new Map(a);
  for (const [date, count] of b) merged.set(date, Math.max(count, merged.get(date) ?? 0));
  return [...merged].sort(([x], [y]) => (x < y ? -1 : 1));
}
