const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LEVELS = [[9000, 'God Mode'], [4000, 'Legend'], [2000, 'Wizard'], [1000, 'Elite'], [500, 'Ninja'], [100, 'Explorer'], [0, 'Rookie']];

export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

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

function toPercent(entries) {
  const sum = entries.reduce((s, [, w]) => s + w, 0);
  const kept = entries.filter(([, w]) => w / sum >= 0.01);
  const keptSum = kept.reduce((s, [, w]) => s + w, 0);
  const parts = kept.map(([name, w]) => ({ name, exact: (100 * w) / keptSum }));
  const left = 100 - parts.reduce((s, p) => s + Math.floor(p.exact), 0);
  const bump = new Set([...parts].sort((a, b) => (b.exact % 1) - (a.exact % 1)).slice(0, left));
  return parts.map((p) => ({ name: p.name, percent: Math.floor(p.exact) + (bump.has(p) ? 1 : 0) }));
}

/** Reads the totals that the gh command puts after "#" in the link. */
export function parseCard(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const get = (key) => params.get(key) ?? '';
  const counts = get('d').split('.');
  const valid = /^[a-z\d][a-z\d_-]{0,60}$/i.test(get('u')) && /^20\d\d$/.test(get('y')) && /^\d{1,12}$/.test(get('a'))
    && /^\d{1,9}$/.test(get('s')) && counts.length <= 366 && counts.every((n) => /^\d{1,5}$/.test(n));
  if (!valid) return null;
  const year = Number(get('y'));
  const weights = get('l').split(',').slice(0, 5).map((part) => {
    const at = part.lastIndexOf(':');
    return [part.slice(0, Math.max(at, 0)).slice(0, 24), Number(part.slice(at + 1))];
  }).filter(([name, weight]) => name && weight > 0 && Number.isFinite(weight));
  return {
    login: get('u'), year, avatarId: get('a'), stars: Number(get('s')),
    days: counts.map((n, i) => [new Date(Date.UTC(year, 0, 1 + i)).toISOString().slice(0, 10), Number(n)]),
    languages: weights.length ? toPercent(weights) : [],
    partial: get('partial') !== '0',
  };
}
