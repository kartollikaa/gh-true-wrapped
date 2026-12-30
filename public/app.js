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
  $('share').hidden = !navigator.canShare?.({ files: [new File(['x'], 'x.png', { type: 'image/png' })] });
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
  const mine = loads, shown = theme;
  const { login, avatarImage, stars, days, languages } = current;
  [...$('themes').children].forEach((b, i) => { b.ariaPressed = String(i === theme); });
  const picture = await drawCard({
    year, login, stars, days, theme, avatar: avatarImage,
    summary: summarize(days), languages, site: location.host,
  });
  if (mine !== loads || shown !== theme) return;
  blob = picture;
  URL.revokeObjectURL($('card').src);
  $('card').src = URL.createObjectURL(blob);
  $('card').alt = t.alt(login, year);
  $('result').hidden = false;
}

async function show(login, own = null) {
  const mine = ++loads;
  say(t.loading);
  $('result').hidden = true;
  const res = await fetch(`/api/stats?${new URLSearchParams({ u: login, y: year })}`).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (mine !== loads) return;
  if (!res?.ok || !data) { say({ 400: t.not_found, 404: t.not_found, 429: t.too_many }[res?.status] ?? t.failed); return; }
  const avatarImage = await loadAvatar(data.avatar);
  if (mine !== loads) return;
  current = {
    ...data, avatarImage,
    days: own ? fullerDays(own.days, data.days).filter(([date]) => date <= data.days.at(-1)?.[0]) : data.days,
    languages: own?.languages.length ? own.languages : languageShares(data.repos),
  };
  $('login').value = data.login;
  try { await render(); } catch { if (mine === loads) say(t.old_browser); return; }
  if (mine !== loads) return;
  const complete = own?.languages.length > 0;
  say(!own ? '' : !complete ? t.no_languages : own.partial ? t.counted_partly : t.counted);
  $('full').hidden = complete;
  $('hidden-tip').hidden = Boolean(own) || data.privateCount > 0;
}

$('form').onsubmit = (event) => {
  event.preventDefault();
  const login = $('login').value.trim().replace(/^@/, '');
  history.replaceState(null, '', `/?${new URLSearchParams(params.has('y') ? { u: login, y: year } : { u: login })}`);
  show(login);
};
$('save').onclick = () => {
  const link = Object.assign(document.createElement('a'), { href: $('card').src, download: `github-${year}-${current.login}.png` });
  link.click();
};
$('share').onclick = () => {
  const files = [new File([blob], `github-${year}.png`, { type: 'image/png' })];
  navigator.share({ files }).catch(() => {});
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
