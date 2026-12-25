// Turns the web export (dist/) into one self-contained HTML page: all JS inlined, the
// app fonts embedded as data URIs, no absolute paths. Used to share the
// prototype as a Claude Artifact or from any static host without path configuration.
//
// Usage: npm run build:preview   →   dist-preview/shuka.html

import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const out = 'dist-preview/shuka.html';
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const scripts = [...html.matchAll(/<script src="\/([^"]+)"[^>]*><\/script>/g)].map((m) =>
  fs
    .readFileSync(path.join(dist, m[1]), 'utf8')
    // Keep the bundle from ending or confusing the inline <script> element.
    .replaceAll('</script', '<\\/script')
    .replaceAll('<!--', '<\\!--'),
);
if (scripts.length === 0) throw new Error('no scripts found in dist/index.html');

function fontFace(family, folder, name) {
  const dir = path.join(dist, 'assets', folder);
  const file = fs.readdirSync(dir).find((f) => f.startsWith(name) && f.endsWith('.ttf'));
  const data = fs.readFileSync(path.join(dir, file)).toString('base64');
  return `@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${data}) format("truetype")}`;
}

const reset = html.match(/<style id="expo-reset">([\s\S]*?)<\/style>/)[1];

// expo-font treats families already declared in #expo-generated-fonts as loaded, so the
// app starts immediately with the embedded faces instead of fetching them.
const page = `<title>Shuka</title>
<style>${reset} html { box-sizing: border-box; } body { background: #ffffff; color-scheme: light; }</style>
<style id="expo-generated-fonts">${fontFace('ShukaText_Regular', 'assets/fonts', 'ShukaText-Regular')}${fontFace('ShukaText_Bold', 'assets/fonts', 'ShukaText-Bold')}${fontFace('TiroDevanagariSanskrit_400Regular', 'node_modules/@expo-google-fonts/tiro-devanagari-sanskrit/400Regular', 'TiroDevanagariSanskrit')}</style>
<div id="root"></div>
<script>try { history.replaceState(null, '', '/'); } catch (e) {}</script>
${scripts.map((s) => `<script>${s}</script>`).join('\n')}
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page);
console.log(`${out}: ${(page.length / 1e6).toFixed(1)} MB, ${scripts.length} scripts inlined`);
