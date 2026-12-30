import { shades, weekday } from './core.js';

const INK = '#0B0B0B', PAPER = '#F6F4EE';
const LIME = '#D4FF3F', PINK = '#FF4FB0', BLUE = '#2E3BFF', ORANGE = '#FF6A1E', LILAC = '#C9B3FE';

export const THEMES = [
  { bg: PAPER, fg: INK, tiles: [BLUE, PINK, LIME, ORANGE, LILAC], heat: ['#DFDDD7', '#B4B2AD', '#83817D', '#484745', INK] },
  { bg: INK, fg: PAPER, tiles: [LIME, PINK, LILAC, ORANGE, BLUE], heat: ['#16241A', '#1C4527', '#267038', '#31A04B', '#43D663'] },
  { bg: '#17123A', fg: PAPER, tiles: [ORANGE, LILAC, PINK, LIME, BLUE], heat: ['#272052', '#46388A', '#6B57C4', '#957FF0', LILAC] },
  { bg: LIME, fg: INK, tiles: [INK, BLUE, ORANGE, PINK, PAPER], heat: ['#C0E838', '#98BA2C', '#6B8420', '#3C4B14', INK] },
];

const W = 720, H = 1280, SCALE = 2;
const DISPLAY = 'Archivo Expanded', MONO = 'JetBrains Mono';
const textOn = (color) => (color === BLUE || color === INK ? PAPER : INK);

export async function drawCard({ year, login, avatar, summary, stars, languages, days, theme, site }) {
  await Promise.all([document.fonts.load(`800 40px "${DISPLAY}"`), document.fonts.load(`600 20px "${MONO}"`)]);
  const canvas = Object.assign(document.createElement('canvas'), { width: W * SCALE, height: H * SCALE });
  const g = canvas.getContext('2d');
  g.scale(SCALE, SCALE);
  const { bg, fg, tiles, heat } = THEMES[theme];

  const box = (x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const mono = (text, x, y, color, size = 20, spacing = 0, align = 'left') => {
    g.font = `600 ${size}px "${MONO}"`; g.letterSpacing = `${spacing}px`; g.textAlign = align; g.fillStyle = color;
    g.fillText(text, x, y);
    const width = g.measureText(text).width; g.letterSpacing = '0px';
    return width;
  };
  const display = (text, x, y, color, size, maxWidth, align = 'left') => {
    const fit = (s) => { g.font = `800 ${s}px "${DISPLAY}"`; g.letterSpacing = `${-0.03 * s}px`; return g.measureText(text).width; };
    while (fit(size) > maxWidth && size > 10) size--;
    g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y); g.letterSpacing = '0px';
  };
  const label = (text, x, y, color) => mono(text, x, y, color, 20, 1.4);

  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  g.save(); g.beginPath(); g.roundRect(29, 29, 177, 177, 36); g.clip();
  if (avatar) g.drawImage(avatar, 29, 29, 177, 177); else { g.fillStyle = tiles[1]; g.fillRect(29, 29, 177, 177); }
  g.restore();
  display(`My ${year}`, 232, 118, fg, 72, 455);
  mono(`@${login}`, 232, 166, fg, login.length > 26 ? 18 : 24);

  const [c0, c1, c2, c3, c4] = tiles;
  box(29, 223, 372, 299, 36, c0);
  label('COMMITS', 55, 267, textOn(c0));
  display(summary.total.toLocaleString('en-US'), 55, 378, textOn(c0), 80, 320);
  const peak = Math.max(...summary.months, 1);
  summary.months.forEach((n, i) => {
    const h = Math.max(4, (68 * n) / peak);
    g.globalAlpha = n === peak ? 1 : 0.35;
    box(55 + i * 27.1, 499 - h, 23, h, Math.min(5, h / 2), textOn(c0));
  });
  g.globalAlpha = 1;

  box(418, 223, 273, 299, 36, c1);
  label('STREAK', 444, 267, textOn(c1));
  display(String(summary.streak), 444, 393, textOn(c1), 104, 222);
  display(summary.streak === 1 ? 'day in a row' : 'days in a row', 444, 431, textOn(c1), 25, 222);
  for (let i = 0; i < Math.min(7, summary.streak); i++) box(444 + i * 27.3, 475, 23, 24, 6, textOn(c1));

  box(29, 539, 230, 202, 36, c2);
  label('BEST MONTH', 55, 583, textOn(c2));
  display(summary.bestMonth, 55, 702, textOn(c2), 40, 178);
  box(276, 539, 198, 202, 36, c3);
  label('BEST DAY', 301, 583, textOn(c3));
  display(summary.bestDay, 301, 707, textOn(c3), 62, 148);
  box(491, 539, 200, 202, 36, c4);
  label('STARS', 517, 583, textOn(c4));
  display(stars.toLocaleString('en-US'), 517, 707, textOn(c4), 68, 148);
  g.fillStyle = textOn(c4); g.beginPath(); g.moveTo(646, 556);
  for (const [x, y] of [[673, 583], [646, 610], [619, 583], [646, 556]]) g.quadraticCurveTo(646, 583, x, y);
  g.fill();

  label('LANGUAGES', 34, 793, fg);
  let bottom = 859;
  if (languages.length) {
    display(languages[0].name, 686, 795, fg, 33, 420, 'right');
    g.save(); g.beginPath(); g.roundRect(34, 815, 652, 29, 10); g.clip();
    let x = 34;
    const barColors = tiles.map((c) => (c === bg ? fg : c));
    languages.forEach((l, i) => { const w = 6.52 * l.percent; g.fillStyle = barColors[i]; g.fillRect(x, 815, w + 1, 29); x += w; });
    g.restore();
    let lx = 34, ly = 880;
    languages.forEach((l, i) => {
      const text = `${l.name} ${l.percent}%`;
      g.font = `600 20px "${MONO}"`;
      const w = 25 + g.measureText(text).width;
      if (lx > 34 && lx + w > 686) { lx = 34; ly += 36; }
      box(lx, ly - 16, 17, 17, 5, barColors[i]);
      mono(text, lx + 25, ly, fg);
      lx += w + 21;
    });
    bottom = ly;
  } else {
    mono('no public code this year', 686, 793, fg, 20, 0, 'right');
    box(34, 815, 652, 29, 10, heat[0]);
  }

  const py = bottom + 30;
  g.strokeStyle = fg; g.lineWidth = 2; g.beginPath(); g.roundRect(30, py, 660, 78, 26); g.stroke();
  label('POWER LEVEL', 57, py + 46, fg);
  display(summary.level, 664, py + 52, fg, 37, 380, 'right');

  const levels = shades(days), offset = days.length ? weekday(days[0][0]) : 0;
  days.forEach((_, i) => {
    const cell = i + offset;
    box(29.5 + Math.floor(cell / 7) * 12.45, py + 96 + (cell % 7) * 12.4, 9.6, 9.4, 2.5, heat[levels[i]]);
  });

  box(29, 1223, 24, 24, 7, fg);
  mono(site, 67, 1243, fg, site.length > 36 ? 18 : 22);

  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}
