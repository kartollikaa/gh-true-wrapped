import { defaultYear, fullerDays, languageShares, parseCounted, summarize } from './core.js';
import { drawCard, THEMES } from './card.js';
import { lang, t } from './text.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const year = /^20\d\d$/.test(params.get('y') ?? '') ? Number(params.get('y')) : defaultYear(new Date());
const counted = parseCounted(location.hash, year);

let theme = 0;
let current = null;
let blob = null;
let loads = 0;

const say = (text) => { $('status').textContent = text; };

function setText() {
  document.documentElement.lang = lang;
  const map = { lead: 'lead', 'login-label': 'login', go: 'go', save: 'save', share: 'share', hold: 'hold', about: 'about', footer: 'footer', 'hidden-tip': 'hiddenTip', 'full-title': 'fullTitle', 'full-text': 'fullText', 'need-gh': 'needGh', copy: 'copy' };
  for (const [id, key] of Object.entries(map)) $(id).textContent = t[key];
  $('share').hidden = !navigator.canShare;
  THEMES.forEach((colors, i) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: t.theme(i + 1) });
    button.style.background = `linear-gradient(135deg, ${colors.bg} 50%, ${colors.tiles[0]} 50%)`;
    button.onclick = () => { theme = i; render(); };
    $('themes').append(button);
  });
}

const loadAvatar = (url) => new Promise((done) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = url;
});

async function render() {
  const { login, avatarImage, stars, days, languages } = current;
  [...$('themes').children].forEach((b, i) => { b.ariaPressed = String(i === theme); });
  blob = await drawCard({
    year, login, stars, days, theme, avatar: avatarImage,
    summary: summarize(days), languages, site: location.host,
  });
  URL.revokeObjectURL($('card').src);
  $('card').src = URL.createObjectURL(blob);
  $('card').alt = t.alt(login, year);
  $('result').hidden = false;
}

async function show(login, own = null) {
  const mine = ++loads;
  say(t.loading);
  const res = await fetch(`/api/stats?${new URLSearchParams({ u: login, y: year })}`).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (mine !== loads) return;
  if (!res?.ok || !data) { say(res?.status === 404 || res?.status === 400 ? t.not_found : t.failed); return; }
  const avatarImage = await loadAvatar(data.avatar);
  if (mine !== loads) return;
  current = {
    ...data, avatarImage,
    days: own ? fullerDays(own.days, data.days).filter(([date]) => date <= data.days.at(-1)?.[0]) : data.days,
    languages: own?.languages.length ? own.languages : languageShares(data.repos),
  };
  $('login').value = data.login;
  await render();
  say(own ? t.counted : '');
  $('full').hidden = Boolean(own);
  $('hidden-tip').hidden = Boolean(own) || data.privateCount > 0;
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

$('copy').onclick = async () => {
  await navigator.clipboard.writeText($('command').textContent);
  $('copy').textContent = t.copied;
};

setText();
if (params.get('u')) {
  $('login').value = params.get('u');
  show(params.get('u'), counted);
}
