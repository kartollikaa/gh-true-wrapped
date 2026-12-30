import { defaultYear, languageShares, mergeDays, mergeRepos, summarize } from './core.js';
import { drawCard, THEMES } from './card.js';
import { loadAppRepos, ownDays, viewerLogin } from './github.js';
import { lang, t } from './text.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const year = /^20\d\d$/.test(params.get('y') ?? '') ? Number(params.get('y')) : defaultYear(new Date());
const config = await fetch('/api/config').then((r) => r.json()).catch(() => ({}));

let theme = 0;
let current = null;
let blob = null;
let loads = 0;

const say = (text) => { $('status').textContent = text; };

function setText() {
  document.documentElement.lang = lang;
  const map = { lead: 'lead', 'login-label': 'login', go: 'go', save: 'save', share: 'share', hold: 'hold', about: 'about', footer: 'footer' };
  for (const [id, key] of Object.entries(map)) $(id).textContent = t[key];
  $('share').hidden = !navigator.canShare;
  THEMES.forEach((colors, i) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: t.theme(i + 1) });
    button.style.background = `linear-gradient(135deg, ${colors.bg} 50%, ${colors.tiles[0]} 50%)`;
    button.onclick = () => { theme = i; render(); };
    $('themes').append(button);
  });
}

function offer(title, text, action, onclick) {
  $('private').hidden = !config.clientId;
  $('private-title').textContent = title;
  $('private-text').textContent = text;
  $('connect').textContent = action;
  $('connect').onclick = onclick;
}

const loadAvatar = (url) => new Promise((done) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = url;
});

async function render() {
  const { login, avatarImage, stars, days, repos } = current;
  [...$('themes').children].forEach((b, i) => { b.ariaPressed = String(i === theme); });
  blob = await drawCard({
    year, login, stars, days, theme, avatar: avatarImage,
    summary: summarize(days), languages: languageShares(repos), site: location.host,
  });
  URL.revokeObjectURL($('card').src);
  $('card').src = URL.createObjectURL(blob);
  $('card').alt = t.alt(login, year);
  $('result').hidden = false;
}

async function show(login) {
  const mine = ++loads;
  say(t.loading);
  $('skipped').textContent = '';
  const res = await fetch(`/api/stats?${new URLSearchParams({ u: login, y: year })}`).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (mine !== loads) return false;
  if (!res?.ok || !data) { say(res?.status === 404 || res?.status === 400 ? t.not_found : t.failed); return false; }
  const avatarImage = await loadAvatar(data.avatar);
  if (mine !== loads) return false;
  current = { ...data, avatarImage };
  $('login').value = data.login;
  await render();
  say('');
  offer(t.privateTitle, t.privateText, t.connect, signIn);
  return true;
}

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)));

async function signIn() {
  const state = random(), verifier = random();
  sessionStorage.setItem('oauth', JSON.stringify({ state, verifier }));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  location.assign(`https://github.com/login/oauth/authorize?${new URLSearchParams({
    client_id: config.clientId, redirect_uri: `${location.origin}/`, state,
    code_challenge: base64url(new Uint8Array(hash)), code_challenge_method: 'S256',
  })}`);
}

async function finishSignIn() {
  const saved = JSON.parse(sessionStorage.getItem('oauth') ?? 'null');
  sessionStorage.removeItem('oauth');
  const code = params.get('code');
  if (!saved || saved.state !== params.get('state')) return null;
  const res = await fetch('/api/token', { method: 'POST', body: JSON.stringify({ code, verifier: saved.verifier }) });
  return res.ok ? (await res.json()).token : null;
}

async function showWithPrivate(token) {
  const login = await viewerLogin(token);
  if (!(await show(login))) return;
  const mine = loads;
  const lastDate = current.days.at(-1)?.[0] ?? '';
  const days = await ownDays(token, year, lastDate).catch(() => []);
  if (mine !== loads) return;
  current.days = mergeDays(current.days, days);
  await render();
  const found = await loadAppRepos(token, login, year, (a, b) => { if (mine === loads) say(t.counting(a, b)); });
  if (mine !== loads) return;
  if (!found) {
    offer(t.installTitle, t.installText, t.install, () => location.assign(`https://github.com/apps/${config.appSlug}/installations/new`));
    return;
  }
  current.repos = mergeRepos(current.repos, found.repos);
  await render();
  $('private').hidden = true;
  say(t.counted(found.repos.length));
  if (found.skipped.length) $('skipped').textContent = t.skipped(found.skipped.length);
}

$('form').onsubmit = (event) => {
  event.preventDefault();
  const login = $('login').value.trim().replace(/^@/, '');
  history.replaceState(null, '', `/?${new URLSearchParams({ u: login })}`);
  show(login);
};
$('save').onclick = () => {
  const link = Object.assign(document.createElement('a'), { href: $('card').src, download: `github-${year}-${current.login}.png` });
  link.click();
};
$('share').onclick = () => {
  const files = [new File([blob], `github-${year}.png`, { type: 'image/png' })];
  navigator.share(navigator.canShare({ files }) ? { files } : { url: location.origin }).catch(() => {});
};

setText();
if (params.has('installation_id') && config.clientId) {
  signIn();
} else if (params.has('code')) {
  history.replaceState(null, '', '/');
  say(t.loading);
  const token = await finishSignIn().catch(() => null);
  if (token) await showWithPrivate(token).catch(() => say(t.failed));
  else say(t.login_failed);
} else if (params.get('u')) {
  $('login').value = params.get('u');
  show(params.get('u'));
}
