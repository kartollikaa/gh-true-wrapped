const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

const QUERY = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    login avatarUrl(size:400)
    contributionsCollection(from:$from,to:$to){
      restrictedContributionsCount
      contributionCalendar{weeks{contributionDays{date contributionCount}}}
      commitContributionsByRepository(maxRepositories:100){
        contributions{totalCount}
        repository{nameWithOwner isPrivate languages(first:6,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
      }
    }
    repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,orderBy:{field:STARGAZERS,direction:DESC}){nodes{stargazerCount}}
  }
}`;

const json = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': cache },
  });

export function shapeStats(user, today) {
  const c = user.contributionsCollection;
  return {
    login: user.login,
    avatar: user.avatarUrl,
    privateCount: c.restrictedContributionsCount,
    days: c.contributionCalendar.weeks
      .flatMap((w) => w.contributionDays)
      .filter((d) => d.date <= today)
      .map((d) => [d.date, d.contributionCount]),
    stars: user.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
    // The server token may see its owner's private repos; they must never reach a visitor.
    repos: c.commitContributionsByRepository
      .filter((r) => !r.repository.isPrivate)
      .map((r) => ({
        name: r.repository.nameWithOwner,
        commits: r.contributions.totalCount,
        languages: Object.fromEntries(r.repository.languages.edges.map((e) => [e.node.name, e.size])),
      })),
  };
}

async function stats(url, env) {
  const login = url.searchParams.get('u') ?? '';
  const year = Number(url.searchParams.get('y'));
  const now = new Date();
  if (!LOGIN.test(login) || !Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear()) {
    return json({ error: 'bad_request' }, 400);
  }
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, 'user-agent': 'true-github-wrapped' },
    body: JSON.stringify({
      query: QUERY,
      variables: { login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    }),
  });
  const body = await res.json().catch(() => null);
  if (body?.errors?.some((e) => e.type === 'NOT_FOUND')) return json({ error: 'not_found' }, 404);
  if (!res.ok || !body?.data?.user) return json({ error: 'github' }, 502);
  // Calendar dates follow the user's time zone, which can be a day ahead of UTC.
  const today = new Date(now.getTime() + 14 * 3600e3).toISOString().slice(0, 10);
  return json(shapeStats(body.data.user, today), 200, 'public, max-age=600');
}

async function exchangeCode(request, url, env) {
  if (request.headers.get('origin') !== url.origin) return json({ error: 'forbidden' }, 403);
  const { code, verifier } = await request.json().catch(() => ({}));
  if (typeof code !== 'string' || typeof verifier !== 'string') return json({ error: 'bad_request' }, 400);
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      code_verifier: verifier,
      redirect_uri: `${url.origin}/`,
    }),
  });
  const body = await res.json().catch(() => null);
  return body?.access_token ? json({ token: body.access_token }) : json({ error: 'login_failed' }, 401);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = `${request.method} ${url.pathname}`;
    if (route === 'GET /api/stats') return stats(url, env);
    if (route === 'GET /api/config') return json({ clientId: env.GITHUB_CLIENT_ID, appSlug: env.GITHUB_APP_SLUG });
    if (route === 'POST /api/token') return exchangeCode(request, url, env);
    return json({ error: 'not_found' }, 404);
  },
};
