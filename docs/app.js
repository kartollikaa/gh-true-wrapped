import { parseCard, summarize } from './core.js';
import { drawCard, THEMES } from './card.js';
import { countEvent, countPage } from './stats.js';
import { lang, t } from './text.js';

const $ = (id) => document.getElementById(id);
const card = parseCard(location.hash);
const fileName = card && `github-${card.year}-${card.login}.png`;

let theme = 0;
let blob = null;
let avatar = null;

const say = (text) => { $('status').textContent = text; };

function setText() {
  document.documentElement.lang = lang;
  const map = { lead: 'lead', save: 'save', share: 'share', about: 'about', footer: 'footer', 'full-title': 'fullTitle', 'full-text': 'fullText', 'need-gh': 'needGh', copy: 'copy' };
  for (const [id, key] of Object.entries(map)) $(id).textContent = t[key];
  $('share').hidden = !navigator.canShare?.({ files: [new File(['x'], 'x.png', { type: 'image/png' })] });
  THEMES.forEach((colors, i) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: t.theme(i + 1) });
    button.style.background = `linear-gradient(135deg, ${colors.bg} 50%, ${colors.tiles[0]} 50%)`;
    button.onclick = () => { theme = i; render(); };
    $('themes').append(button);
  });
}

const loadAvatar = (id) => new Promise((done) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = `https://avatars.githubusercontent.com/u/${id}?s=400`;
});

async function render() {
  const shown = theme;
  [...$('themes').children].forEach((b, i) => { b.ariaPressed = String(i === theme); });
  const picture = await drawCard({ ...card, avatar, theme, summary: summarize(card.days), site: 'kartollikaa/gh-true-wrapped' });
  if (shown !== theme) return;
  blob = picture;
  URL.revokeObjectURL($('card').src);
  $('card').src = URL.createObjectURL(blob);
  $('card').alt = t.alt(card.login, card.year);
  $('result').hidden = false;
}

$('save').onclick = () => {
  Object.assign(document.createElement('a'), { href: $('card').src, download: fileName }).click();
  countEvent('save');
};

async function start() {
  const broken = !card && location.hash.length > 1;
  countPage(card ? '/card' : broken ? '/broken-link' : '/');
  if (!card) { say(broken ? t.broken : ''); return; }
  $('intro').hidden = true;
  say(t.loading);
  avatar = await loadAvatar(card.avatarId);
  try { await render(); } catch { say(t.old_browser); return; }
  say(card.partial ? t.counted_partly : t.counted);
}

$('share').onclick = () => navigator.share({ files: [new File([blob], fileName, { type: 'image/png' })] }).then(() => countEvent('share'), () => {});
$('copy').onclick = async () => {
  await navigator.clipboard.writeText($('command').textContent);
  $('copy').textContent = t.copied;
  countEvent('copy-command');
};

setText();
start();
