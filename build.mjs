// Builds the static site into ./site from data/songs.json and src/.
// Usage: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';

const songs = JSON.parse(readFileSync('data/songs.json', 'utf8'));
const OUT = 'site';
const TOTAL = songs.length;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/songs`, { recursive: true });
mkdirSync(`${OUT}/assets`, { recursive: true });
copyFileSync('src/style.css', `${OUT}/assets/style.css`);
copyFileSync('src/app.js', `${OUT}/assets/app.js`);
const PDF = 'christmas-songbook-2026.pdf';
copyFileSync(`src/${PDF}`, `${OUT}/${PDF}`);
// Social preview card; regenerate with `node tools/og-card.mjs`.
copyFileSync('src/og.png', `${OUT}/og.png`);
const SITE_URL = 'https://christmas4people.com';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Shared pieces ----------
const BULB = (fill) =>
  `<path d="M-8 22 C-18 22 -23 30 -23 42 C-23 60 -9 92 0 92 C9 92 23 60 23 42 C23 30 18 22 8 22 Z" fill="${fill}"></path>` +
  `<path d="M-10 24 L-10 7 C-10 2 -6 0 0 0 C6 0 10 2 10 7 L10 24 Z" fill="#C4ECE8"></path>` +
  `<path d="M-10 9 L10 7 M-10 15 L10 13 M-10 21 L10 19" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"></path>`;
const COLORS = ['#D9252E', '#3E9F2C', '#2466D6', '#F27A1C', '#F8C514'];
// Song numbers on the darker bulbs are white; on orange and yellow they stay dark.
const NUM_INK = { '#D9252E': '#FFFFFF', '#3E9F2C': '#FFFFFF', '#2466D6': '#FFFFFF' };

// String of lights: one gently wavy green wire, bulbs clipped on in green sockets.
// Each bulb twinkles: lit for a time that varies by bulb (3-6 s), then a 0.4 s fade,
// 0.5 s off and 0.4 s fade back (the @keyframes tw0-tw9 in style.css).
const GLASS = 'M-8 22 C-18 22 -23 30 -23 42 C-23 60 -9 92 0 92 C9 92 23 60 23 42 C23 30 18 22 8 22 Z';
const SOCKET =
  `<path d="M-12 -2 C-12 -8 -7 -10 0 -10 C7 -10 12 -8 12 -2 L12 24 C12 27 10 29 7 29 L-7 29 C-10 29 -12 27 -12 24 Z" fill="#2E7A55"></path>` +
  `<path d="M-6 -9 C-6 -14 -3 -15 0 -15 C3 -15 6 -14 6 -9 Z" fill="#1C5539"></path>` +
  `<path d="M-12 21 L12 21 L12 24 C12 27 10 29 7 29 L-7 29 C-10 29 -12 27 -12 24 Z" fill="#1C5539"></path>` +
  `<path d="M-12 1 L12 1" stroke="#1C5539" stroke-width="2" opacity="0.55"></path>` +
  `<path d="M-6 -4 L-6 17" stroke="#8FD1AE" stroke-width="2.4" stroke-linecap="round" opacity="0.5"></path>`;
const LIT_SECONDS = [3.6, 4.9, 3.0, 5.7, 4.3, 3.3, 6.0, 4.0, 5.3, 4.6]; // keep in step with @keyframes tw0-tw9
const FADE = 0.4, OFF = 0.5;
const STRING_TILTS = [-4, 3, -2, 5, -5, 2, -3, 4];
const glass = (cls, fill, extra = '') => `<path class="${cls}" d="${GLASS}" transform="translate(0 4)" fill="${fill}"${extra}></path>`;
const lightString = (count) => {
  const half = 80, base = 24, amp = 14;
  let wire = `M0 ${base}`;
  const bulbs = [];
  for (let i = 0; i < count; i++) {
    wire += ` Q${i * half + half / 2} ${base + (i % 2 ? -amp : amp)} ${(i + 1) * half} ${base}`;
    const color = COLORS[i % COLORS.length];
    const j = i % LIT_SECONDS.length;
    const cycle = +(LIT_SECONDS[j] + 2 * FADE + OFF).toFixed(2);
    const delay = -+((i * 1.37) % cycle).toFixed(2);
    bulbs.push(`<g transform="translate(${i * half + half / 2} ${base + (i % 2 ? -amp / 2 : amp / 2)}) rotate(${STRING_TILTS[i % STRING_TILTS.length]}) scale(0.78)">` +
      glass('unlit', color) + glass('shade', '#1B1F1D') +
      `<g class="lit" style="animation-name: tw${j}; animation-duration: ${cycle}s; animation-delay: ${delay}s">` +
      glass('glow', color, ' filter="url(#bulb-glow)"') + glass('glass', color) + `</g>` +
      SOCKET + `</g>`);
  }
  return `<defs><filter id="bulb-glow" x="-80%" y="-60%" width="260%" height="220%"><feGaussianBlur stdDeviation="8"></feGaussianBlur></filter></defs>
  <path class="wire" d="${wire}" fill="none" stroke="#2B6E4D" stroke-width="3.5" stroke-linecap="round"></path>
  ${bulbs.join('\n  ')}`;
};

// Home: full width along the top of the page. "slice" keeps the bulbs the same size
// on every screen; narrow screens show less of the string.
const LIGHTS_TOP = `<svg class="lights lights-top" viewBox="0 0 1920 140" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  ${lightString(24)}
</svg>`;

const LIGHTS_SONG = `<svg class="lights" viewBox="0 0 400 112" aria-hidden="true">
  ${lightString(5)}
</svg>`;

const SETTINGS_ICON = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"></path><circle cx="16" cy="7" r="2.2"></circle><circle cx="10" cy="17" r="2.2"></circle></svg>`;
// Same panel on every page; choices are saved and apply site-wide.
const SETTINGS_PANEL = `<div class="settings-panel" id="settings-panel" role="group" aria-label="Settings" hidden>
  <div class="setting">
    <span class="setting-label" id="lbl-chords">Chords</span>
    <button type="button" class="chords-btn" aria-pressed="false" aria-labelledby="lbl-chords">
      <span class="track" aria-hidden="true"><span class="knob"></span></span>
    </button>
  </div>
  <div class="setting">
    <span class="setting-label">Text size</span>
    <div class="size-group" role="group" aria-label="Text size">
      <button type="button" data-size-step="-1" aria-label="Smaller text">A−</button>
      <span class="sep" aria-hidden="true"></span>
      <button type="button" data-size-step="1" aria-label="Larger text">A+</button>
    </div>
  </div>
  <div class="setting">
    <span class="setting-label">Theme</span>
    <div class="size-group theme-group" role="group" aria-label="Theme">
      <button type="button" data-theme-set="light" aria-pressed="true">Light</button>
      <span class="sep" aria-hidden="true"></span>
      <button type="button" data-theme-set="dark" aria-pressed="false">Dark</button>
    </div>
  </div>
  <div class="setting">
    <span class="setting-label" id="lbl-twinkle">Twinkling lights</span>
    <button type="button" class="twinkle-btn" aria-pressed="true" aria-labelledby="lbl-twinkle">
      <span class="track" aria-hidden="true"><span class="knob"></span></span>
    </button>
  </div>
</div>`;

const FAVICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-28 -4 56 100">${BULB('#D7262E')}</svg>`
)}`;

// Applies saved preferences before first paint so nothing flashes.
const PREFS = `<script>(function(){var r=document.documentElement,g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};var t=g('c4p-theme');r.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.chords=g('c4p-chords')||'off';r.dataset.size=g('c4p-size')||'0';r.dataset.twinkle=g('c4p-twinkle')||'on';})();</script>`;

const head = ({ title, description, base, path }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE_URL}/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE_NAME)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE_URL}/${path}">
<meta property="og:image" content="${SITE_URL}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Christmas for People Who Like Christmas, with a string of colored lights">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${FAVICON}">
${PREFS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&amp;family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&amp;family=Sancreek&amp;display=swap">
<link rel="stylesheet" href="${base}assets/style.css">
</head>`;

const SITE_NAME = 'Christmas for People Who Like Christmas';

// ---------- Home ----------
const TILTS = [-8, 5, -3, 8, -6, 3];
const card = (s) => {
  const i = s.n - 1;
  const color = COLORS[i % COLORS.length];
  return `<li data-title="${esc(s.title)}"><a class="card" href="songs/${s.slug}.html" style="--bulb: ${color}">
        <svg width="31" height="56" viewBox="-28 -4 56 100" aria-hidden="true"><g transform="rotate(${TILTS[i % 6]} 0 46)"><g transform="rotate(180 0 46)">${BULB(color)}</g><text x="0" y="58" text-anchor="middle" font-family="'IBM Plex Sans', system-ui, sans-serif" font-weight="600" font-size="21" fill="${NUM_INK[color] || '#231F20'}">${s.n}</text></g></svg>
        <span class="title"><span class="visually-hidden">${s.n}. </span>${esc(s.title)}</span>
      </a></li>`;
};

const groupNames = [...new Set(songs.map((s) => s.group))];
const groupsHtml = groupNames.map((g) => {
  const list = songs.filter((s) => s.group === g);
  const id = 'g-' + g.toLowerCase().replace(/[^a-z]+/g, '-');
  return `<section class="group" aria-labelledby="${id}">
      <div class="group-head"><h3 id="${id}">${esc(g)}</h3><span class="count">${list.length} songs</span></div>
      <ul class="cards">
      ${list.map(card).join('\n      ')}
      </ul>
    </section>`;
}).join('\n    ');

writeFileSync(`${OUT}/index.html`, `${head({ title: `${SITE_NAME} — Songbook`, description: `Lyrics and chords for ${TOTAL} Christmas songs and carols.`, base: '', path: '' })}
<body>
${LIGHTS_TOP}
<main>
  <section class="wrap hero" id="top">
    <h1>
      <span class="big">CHRISTMAS</span>
      <span class="small">For People Who Like</span>
      <span class="big">CHRISTMAS</span>
    </h1>
  </section>

  <section class="songs" id="songs" aria-labelledby="songs-title">
    <div class="wrap">
    <div class="songs-head">
      <h2 id="songs-title">Songs</h2>
      <div class="find">
        <label for="find">Find a song</label>
        <input id="find" type="search" placeholder="Try “silent” or “snow”" autocomplete="off">
      </div>
    </div>

    ${groupsHtml}

    <p class="no-match" hidden>No songs match “<span class="no-match-q"></span>”.</p>
    </div>
  </section>
</main>

<footer class="wrap home-footer">
  <span class="merry">Merry Christmas</span>
  <div class="settings home-settings">
    <button type="button" class="settings-btn settings-pill" aria-expanded="false" aria-controls="settings-panel">
      ${SETTINGS_ICON}<span>Chords, text size, and dark mode</span>
    </button>
    ${SETTINGS_PANEL}
  </div>
  <a class="pdf-link" href="${PDF}" download>Download songs as PDF</a>
</footer>
<script src="assets/app.js"></script>
</body>
</html>
`);

// ---------- Song pages ----------
// Split a lyric line into chord segments: each chord sits over the text from its
// character index up to the next chord.
function lineHtml(line) {
  const runs = line.lyric || [];
  const text = runs.map((r) => r[0]).join('');
  if (!text) {
    const ch = line.chords.map((c) => c[1]).join('  ');
    return `<div class="ln chords-only"><span class="seg"><span class="ch">${esc(ch)}</span></span></div>`;
  }
  // character -> italic flag
  const ital = [];
  runs.forEach((r) => { for (const _ of r[0]) ital.push(!!r[1]); });
  const chars = [...text];
  const slice = (a, b) => {
    let out = '', cur = null, buf = '';
    for (let i = a; i < b; i++) {
      if (ital[i] !== cur) { if (buf) out += cur ? `<i>${esc(buf)}</i>` : esc(buf); buf = ''; cur = ital[i]; }
      buf += chars[i];
    }
    if (buf) out += cur ? `<i>${esc(buf)}</i>` : esc(buf);
    return out || '&#8203;';
  };
  const marks = line.chords.slice();
  const segs = [];
  const first = marks.length ? marks[0][0] : chars.length;
  if (first > 0 || !marks.length) segs.push([' ', 0, first]);
  marks.forEach(([idx, chord], k) => {
    const end = k + 1 < marks.length ? marks[k + 1][0] : chars.length;
    segs.push([chord, idx, end]);
  });
  return `<div class="ln">${segs.map(([c, a, b]) => `<span class="seg"><span class="ch"${c === ' ' ? ' aria-hidden="true"' : ''}>${esc(c)}</span><span class="ly">${slice(a, b)}</span></span>`).join('')}</div>`;
}

function itemHtml(it) {
  if (it.gap) return `<div class="gap" aria-hidden="true"></div>`;
  if (it.cue) return `<p class="cue">${esc(it.cue)}</p>`;
  return lineHtml(it);
}

for (const s of songs) {
  const prev = songs[s.n - 2];
  const next = songs[s.n];
  const chips = s.chips.map((c) => `<span class="chip">${esc(c)}</span>`);
  if (s.chordList.length) chips.push(`<span class="chip chord-chip">Chords: ${esc(s.chordList.join(' · '))}</span>`);
  const firstLine = s.sections.flatMap((x) => x.items).find((x) => x.lyric);
  const desc = `Lyrics and chords for “${s.title}”${s.credit ? ` (${s.credit})` : ''}.${firstLine ? ' ' + firstLine.lyric.map((r) => r[0]).join('') + '…' : ''}`;

  const sections = s.sections.map((sec) => `<section class="section">
      ${sec.label ? `<h2>${esc(sec.label)}</h2>` : ''}
      ${sec.items.map(itemHtml).join('\n      ')}
    </section>`).join('\n    ');

  writeFileSync(`${OUT}/songs/${s.slug}.html`, `${head({ title: `${s.title} — ${SITE_NAME}`, description: desc, base: '../', path: `songs/${s.slug}.html` })}
<body>
<div class="float-bar">
  <div class="float-inner">
    <a class="home-bulb" href="../index.html" aria-label="All songs" title="All songs">
      <svg width="26" height="44" viewBox="-28 -4 56 100" aria-hidden="true"><g transform="rotate(-10 0 46)"><g transform="rotate(180 0 46)">${BULB('#D7262E')}</g></g></svg>
    </a>
    <div class="settings">
      <button type="button" class="icon-btn settings-btn" aria-label="Settings" aria-expanded="false" aria-controls="settings-panel">
        ${SETTINGS_ICON}
      </button>
${SETTINGS_PANEL}
    </div>
  </div>
</div>

<main class="song">
  <header class="song-head">
    <h1>${esc(s.title)}</h1>
    ${s.credit ? `<p class="credit">${esc(s.credit)}</p>` : ''}
    ${chips.length ? `<div class="chips">${chips.join('')}</div>` : ''}
  </header>

  <div class="lyrics">
    ${sections}
  </div>

  <nav class="pager" aria-label="More songs">
    ${prev ? `<a class="prev" href="${prev.slug}.html"><span class="label">← Previous</span><span class="name">${esc(prev.title)}</span></a>` : '<span></span>'}
    ${next ? `<a class="next" href="${next.slug}.html"><span class="label">Next →</span><span class="name">${esc(next.title)}</span></a>` : ''}
  </nav>
</main>

<footer class="song-footer">
  ${LIGHTS_SONG}
</footer>
<script src="../assets/app.js"></script>
</body>
</html>
`);
}

console.log(`Built ${TOTAL} song pages + index into ./${OUT}`);
