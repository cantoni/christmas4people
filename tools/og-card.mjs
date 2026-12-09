// Renders the social-media preview card (src/og.png, 1200×630).
// Needs a Chromium-based browser; set BROWSER to its binary if it isn't Chrome or Brave.
//   node tools/og-card.mjs
import { writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const songs = JSON.parse((await import('node:fs')).readFileSync('data/songs.json', 'utf8'));

const BULB = (fill) =>
  `<path d="M-8 22 C-18 22 -23 30 -23 42 C-23 60 -9 92 0 92 C9 92 23 60 23 42 C23 30 18 22 8 22 Z" fill="${fill}"/>` +
  `<path d="M-10 24 L-10 7 C-10 2 -6 0 0 0 C6 0 10 2 10 7 L10 24 Z" fill="#C4ECE8"/>` +
  `<path d="M-10 9 L10 7 M-10 15 L10 13 M-10 21 L10 19" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>`;
const COLORS = ['#D9252E', '#3E9F2C', '#2466D6', '#F27A1C', '#F8C514'];
const TILTS = [-14, 6, -4, 10, -10, 4, -7, 12, -5, 8];

const bulbs = TILTS.map((r, i) =>
  `<g transform="translate(${60 + i * 120} ${i % 2 ? 30 : 26}) rotate(${r}) scale(1.05)">${BULB(COLORS[i % COLORS.length])}</g>`).join('');

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&family=Sancreek&display=block">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #FFFCF6; }
  .lights { position: absolute; top: 0; left: 0; }
  .title { position: absolute; top: 150px; left: 0; right: 0; text-align: center; font-family: Sancreek; line-height: 1; }
  .big { display: block; font-size: 150px; color: #D7262E; letter-spacing: 0.03em; }
  .small { display: block; font-size: 40px; color: #1A7F3C; margin: 10px 0 14px; }
  .sub { position: absolute; bottom: 44px; left: 0; right: 0; text-align: center;
         font-family: 'IBM Plex Sans'; font-size: 28px; color: #6B6560; }
  .sub b { color: #231F20; font-weight: 600; }
</style></head>
<body>
<svg class="lights" width="1200" height="140" viewBox="0 0 1200 140">
  <path d="M0 18 Q60 44 120 26 T240 28 T360 26 T480 28 T600 26 T720 28 T840 26 T960 28 T1080 26 T1200 16"
        fill="none" stroke="#A3DDD9" stroke-width="4" stroke-linecap="round"/>
  ${bulbs}
</svg>
<div class="title"><span class="big">CHRISTMAS</span><span class="small">For People Who Like</span><span class="big">CHRISTMAS</span></div>
<div class="sub">Lyrics and chords for ${songs.length} songs and carols · <b>christmas4people.com</b></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const page = join(dir, 'card.html');
writeFileSync(page, html);

const candidates = [
  process.env.BROWSER,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error('No Chromium-based browser found; set BROWSER=/path/to/binary');

const out = resolve('src/og.png');
execFileSync(browser, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--virtual-time-budget=5000', '--window-size=1200,630', `--screenshot=${out}`, `file://${page}`,
], { stdio: 'inherit' });
console.log(`Wrote ${out}`);
