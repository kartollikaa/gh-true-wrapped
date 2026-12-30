import { commitsInYear } from './core.js';

const API = 'https://api.github.com';
const PARALLEL = 6;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

const request = (path, token) =>
  fetch(API + path, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } });

async function getJson(path, token) {
  const res = await request(path, token);
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json();
}

async function getAll(path, key, token) {
  const items = [];
  for (let page = 1; ; page++) {
    const body = await getJson(`${path}?per_page=100&page=${page}`, token);
    items.push(...body[key]);
    if (body[key].length < 100) return items;
  }
}

/** GitHub answers 202 while it is still computing the statistics. */
async function contributors(name, token) {
  for (const wait of [0, 2000, 4000, 8000, 15000, 25000, 30000]) {
    await pause(wait);
    const res = await request(`/repos/${name}/stats/contributors`, token);
    if (res.status === 200) return res.json();
    if (res.status === 204) return [];
    if (res.status !== 202) return null;
  }
  return null;
}

export const viewerLogin = async (token) => (await getJson('/user', token)).login;

const CALENDAR = `query($from:DateTime!,$to:DateTime!){viewer{contributionsCollection(from:$from,to:$to){
  contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;

/** The viewer's own calendar holds private activity even when the profile hides it. */
export async function ownDays(token, year, lastDate) {
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: CALENDAR, variables: { from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` } }),
  });
  const weeks = (await res.json()).data?.viewer?.contributionsCollection?.contributionCalendar.weeks ?? [];
  return weeks.flatMap((w) => w.contributionDays).filter((d) => d.date <= lastDate).map((d) => [d.date, d.contributionCount]);
}

/** Returns null when the app is not installed anywhere yet. */
export async function loadAppRepos(token, login, year, onProgress) {
  const installations = await getAll('/user/installations', 'installations', token);
  if (!installations.length) return null;
  const lists = await Promise.all(
    installations.map((i) => getAll(`/user/installations/${i.id}/repositories`, 'repositories', token)),
  );
  const queue = lists.flat().filter((r) => r.pushed_at >= `${year}-01-01` && r.size > 0);
  const total = queue.length;
  const repos = [], skipped = [];
  let done = 0;
  onProgress(0, total);
  const worker = async () => {
    for (let repo = queue.shift(); repo; repo = queue.shift()) {
      const stats = await contributors(repo.full_name, token).catch(() => null);
      const commits = stats && commitsInYear(stats, login, year);
      if (stats === null) skipped.push(repo.full_name);
      else if (commits) {
        const languages = await getJson(`/repos/${repo.full_name}/languages`, token).catch(() => null);
        if (languages) repos.push({ name: repo.full_name, commits, languages });
        else skipped.push(repo.full_name);
      }
      onProgress(++done, total);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { repos, skipped };
}
