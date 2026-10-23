// Shuka brand art: a rose-ringed parakeet (शुक) head in profile, drawn as SVG and rendered to
// the app icons (app/assets) and Play Store art (docs/launch/play) with Playwright + Chromium.
// Run: node tools/brand/parrot.mjs <outDir>   (needs `playwright`; CHROMIUM=<path> to pick a browser)
import { chromium } from 'playwright';
import fs from 'node:fs';

// Parrot drawn in a 100×100 box, facing right.
export const parrot = (mono = false) => {
  const c = mono
    ? { head: '#fff', neck: '#fff', ring: 'none', rose: 'none', beak: '#fff', beakLow: '#fff', eyeW: '#000', eye: '#fff', cheek: 'none', crest: '#fff' }
    : { head: '#2BB673', neck: '#1F9D63', ring: '#1F2937', rose: '#F472B6', beak: '#E11D48', beakLow: '#9F1239', eyeW: '#FFFFFF', eye: '#1F2937', cheek: '#7DD3A8', crest: '#38C985' };
  return `
  <path d="M16 140 C10 100 14 56 30 40 L58 58 C60 80 56 110 56 140 Z" fill="${c.neck}"/>
  <circle cx="45" cy="44" r="27" fill="${c.head}"/>
  <path d="M26 24 C32 14 46 12 56 17 C46 18 36 22 30 30 Z" fill="${c.crest}"/>
  <path d="M20 66 C30 76 46 78 60 66" fill="none" stroke="${c.ring}" stroke-width="4" stroke-linecap="round"/>
  <path d="M21 71 C31 81 47 82 60 71" fill="none" stroke="${c.rose}" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M62 30 C76 28 88 36 88 52 C88 58 85 62 82 64 C82 56 78 50 70 50 L64 50 C60 44 59 36 62 30 Z" fill="${c.beak}"/>
  <path d="M64 50 L72 50 C76 51 78 54 77 58 C72 60 66 57 63 53 Z" fill="${c.beakLow}"/>
  <circle cx="55" cy="38" r="6" fill="${c.eyeW}"/>
  <circle cx="56" cy="38" r="3.4" fill="${c.eye}"/>
  <circle cx="57.2" cy="36.8" r="1.1" fill="${c.eyeW}"/>`;
};

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const bgGrad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>`;
// place the 100-box parrot at (x,y) with size s
const at = (x, y, s, mono) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${parrot(mono)}</g>`;

const out = process.argv[2];
const jobs = [
  // full icon (iOS/web/Play hi-res): saffron square, parrot centred
  ['icon.png', 1024, 1024, svg(1024, 1024, `${bgGrad}<rect width="1024" height="1024" fill="url(#g)"/>${at(150, 120, 760)}`)],
  ['play-icon-512.png', 512, 512, svg(512, 512, `${bgGrad}<rect width="512" height="512" fill="url(#g)"/>${at(75, 60, 380)}`)],
  // adaptive icon: foreground inside the 66% safe zone, transparent; background solid
  ['android-icon-foreground.png', 1024, 1024, svg(1024, 1024, at(222, 205, 580))],
  ['android-icon-background.png', 1024, 1024, svg(1024, 1024, `${bgGrad}<rect width="1024" height="1024" fill="url(#g)"/>`)],
  ['android-icon-monochrome.png', 1024, 1024, svg(1024, 1024, at(222, 205, 580, true))],
  ['splash-icon.png', 1024, 1024, svg(1024, 1024, at(112, 100, 800))],
  ['favicon.png', 48, 48, svg(48, 48, `${bgGrad}<rect width="48" height="48" rx="10" fill="url(#g)"/>${at(5, 4, 40)}`)],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage();
for (const [name, w, h, s] of jobs) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
  await page.screenshot({ path: `${out}/${name}`, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  fs.writeFileSync(`${out}/${name.replace('.png', '.svg')}`, s);
}
await browser.close();

// Play Store feature graphic, 1024×500 (no transparency).
{
  const F = new URL('../../app/node_modules/@expo-google-fonts/noto-sans-devanagari', import.meta.url).pathname;
  const html = `<html><head><style>
    @font-face { font-family: N; unicode-range: U+0900-097F, U+1CD0-1CFF, U+A8E0-A8FF; font-weight: 700; src: url(file://${F}/700Bold/NotoSansDevanagari_700Bold.ttf); }
    @font-face { font-family: N; unicode-range: U+0900-097F, U+1CD0-1CFF, U+A8E0-A8FF; font-weight: 400; src: url(file://${F}/400Regular/NotoSansDevanagari_400Regular.ttf); }
    body { margin: 0; } .t { position: absolute; left: 470px; font-family: Inter, N; color: #1F2937; }
  </style></head><body>
  <div style="position:relative;width:1024px;height:500px;overflow:hidden">
    ${svg(1024, 500, `${bgGrad}<rect width="1024" height="500" fill="url(#g)"/>${at(40, 40, 400)}`)}
    <div class="t" style="top:92px;font-size:76px;font-weight:700;color:#14532D">Shuka · शुकः</div>
    <div class="t" style="top:210px;font-size:38px;font-weight:700">Learn Sanskrit, free</div>
    <div class="t" style="top:262px;font-size:34px;font-weight:700">संस्कृत सीखें, निःशुल्क</div>
    <div class="t" style="top:340px;font-size:26px;font-weight:400">For grown-ups and kids · English & हिन्दी</div>
  </div></body></html>`;
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const p = await b.newPage({ viewport: { width: 1024, height: 500 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${out}/feature-graphic.png`, clip: { x: 0, y: 0, width: 1024, height: 500 } });
  await b.close();
}
