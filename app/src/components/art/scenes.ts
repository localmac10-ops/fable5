// The places on the journey, one per unit of the main course: a flat landscape each, drawn for
// this app. 680 × 280, with nothing important in the outer 40 at left and right (cropped on
// narrow cards).

export type PlaceId =
  | 'varanasi'
  | 'jaipur'
  | 'kutch'
  | 'srinagar'
  | 'punjab'
  | 'hampi'
  | 'konark'
  | 'kaziranga'
  | 'kerala'
  | 'kanyakumari'
  | 'madurai'
  | 'mysuru'
  | 'hyderabad'
  | 'mumbai'
  | 'ujjain'
  | 'rishikesh'
  | 'nalanda'
  | 'darjeeling'
  | 'kolkata'
  | 'sundarbans'
  | 'puri'
  | 'mahabalipuram'
  | 'goa'
  | 'ajanta'
  | 'jaisalmer'
  | 'delhi'
  | 'ladakh'
  | 'shimla'
  | 'meghalaya'
  | 'narmada';

const W = 680;
const H = 280;

/** Gradient ids are unique per place: several scenes share one page on the web. */
const scene = (id: string, top: string, bottom: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky-${id})"/>${body}</svg>`;

const rep = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const circle = (x: number, y: number, r: number, fill: string, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}"/>`;
const path = (d: string, fill: string, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
const line = (d: string, stroke: string, w: number, o = 1) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;

const sun = (x: number, y: number, r: number, c = '#FFF3C9') => circle(x, y, r * 1.7, c, 0.25) + circle(x, y, r * 1.3, c, 0.35) + circle(x, y, r, c);
const cloud = (x: number, y: number, k: number, c = '#FFFFFF', o = 0.8) =>
  at(x, y, k, path('M0 30 C-14 30 -16 12 -2 10 C0 -4 22 -8 30 4 C42 -4 58 4 56 16 C68 16 68 30 56 30 Z', c, o));
const birds = (x: number, y: number, c = '#23213A') =>
  line(`M${x} ${y} q7 -8 13 0 q7 -8 13 0 M${x + 34} ${y + 14} q6 -7 11 0 q6 -7 11 0 M${x + 48} ${y - 12} q5 -6 9 0 q5 -6 9 0`, c, 2.4, 0.6);
const ripples = (c: string, rows: [number, number, number][]) => line(rows.map(([x, y, w]) => `M${x} ${y} h${w}`).join(' '), c, 3, 0.55);

const palm = (x: number, y: number, k: number, leaf: string, trunk = '#7A4E32') =>
  at(
    x,
    y,
    k,
    line('M0 0 C4 -40 14 -80 6 -118', trunk, 8) +
      path('M6 -118 C-20 -140 -48 -128 -58 -104 C-38 -116 -18 -118 6 -114 Z M6 -118 C-14 -154 -40 -156 -56 -146 C-34 -142 -14 -134 4 -114 Z M6 -118 C24 -152 54 -152 68 -138 C46 -138 26 -132 8 -114 Z M6 -118 C36 -134 60 -120 66 -96 C48 -110 28 -116 6 -114 Z M6 -118 C2 -150 12 -168 26 -174 C20 -152 16 -136 10 -116 Z', leaf) +
      circle(0, -108, 5, '#8A4B08') + circle(11, -107, 5, '#8A4B08'),
  );

const kite = (x: number, y: number, k: number, a: string, b: string) =>
  at(x, y, k, path('M0 -20 L16 0 L0 20 L-16 0 Z', a) + path('M0 -20 L16 0 L0 20 Z', b) + line('M0 20 q8 12 -2 22 q-8 10 2 20', a, 2));

/** A northern temple tower (śikhara) standing on y = 0. */
const tower = (x: number, y: number, k: number, wall: string, shade: string, flag = '#E0662B') =>
  at(
    x,
    y,
    k,
    path('M-26 0 V-46 C-24 -86 -12 -112 0 -128 C12 -112 24 -86 26 -46 V0 Z', wall) +
      path('M4 0 V-124 C14 -110 24 -86 26 -46 V0 Z', shade) +
      line('M-14 -50 C-12 -80 -6 -100 0 -114 M14 -50 C12 -80 6 -100 0 -114', shade, 3, 0.7) +
      rect(-30, -50, 60, 7, shade, 2) + path('M-9 0 V-22 C-9 -34 9 -34 9 -22 V0 Z', '#5B3420') +
      circle(0, -130, 6, '#F7C948') + line('M0 -134 V-160', '#7A4E32', 2.5) + path('M0 -160 L22 -152 L0 -144 Z', flag),
  );

const umbrella = (x: number, y: number, c: string, d: string) => line(`M${x} ${y} v-26`, '#7A4E32', 3) + path(`M${x - 24} ${y - 24} C${x - 20} ${y - 44} ${x + 20} ${y - 44} ${x + 24} ${y - 24} Z`, c) + path(`M${x - 6} ${y - 24} C${x - 6} ${y - 40} ${x + 6} ${y - 40} ${x + 6} ${y - 24} Z`, d);

const rowboat = (x: number, y: number, k: number, hull: string, trim: string) =>
  at(x, y, k, path('M-62 -14 C-40 -6 40 -6 66 -18 C54 8 34 14 -4 14 C-36 14 -54 6 -62 -14 Z', hull) + line('M-60 -12 C-38 -4 40 -4 64 -16', trim, 4) + circle(-6, -30, 8, '#8F5B3A') + path('M-16 -8 C-16 -24 4 -24 4 -8 Z', '#FFFFFF') + line('M2 -18 L34 12', '#7A4E32', 3.5));

const varanasi = scene(
  'varanasi',
  '#F6A56B',
  '#FDE6B8',
  sun(500, 108, 32) + birds(410, 60) + cloud(120, 40, 1.1, '#FFFFFF', 0.45) +
    path('M0 170 H680 V210 H0 Z', '#D98B5A', 0.5) +
    rect(0, 118, 92, 70, '#D9875A') + rect(14, 132, 14, 22, '#A9563A', 7) + rect(44, 132, 14, 22, '#A9563A', 7) + rect(70, 132, 14, 22, '#A9563A', 7) +
    rect(372, 128, 116, 60, '#E39A67') + rep(4, (i) => rect(384 + i * 26, 140, 13, 22, '#B4623F', 6)) +
    rect(568, 108, 112, 80, '#D9875A') + rep(3, (i) => rect(582 + i * 32, 122, 15, 26, '#A9563A', 7)) + rect(568, 104, 112, 7, '#F0B98A') +
    tower(140, 188, 0.95, '#C8553A', '#A53F2B') + tower(206, 188, 0.7, '#F2E2C4', '#D9C19A') + tower(318, 188, 1.12, '#F0C27B', '#D79D4E') + tower(530, 188, 0.82, '#C8553A', '#A53F2B') +
    rep(5, (i) => rect(0, 186 + i * 9, 680, 9, ['#F3D3A6', '#E4B982', '#EFCB9B', '#DDAF77', '#E9C18C'][i])) +
    umbrella(92, 206, '#E0662B', '#F7C948') + umbrella(262, 214, '#C8402F', '#FBEBB8') + umbrella(444, 206, '#E0662B', '#F7C948') + umbrella(600, 216, '#C8402F', '#FBEBB8') +
    rect(0, 230, 680, 50, '#5E8FB0') + path('M440 230 H560 L590 280 H410 Z', '#FDE6B8', 0.35) + ripples('#DCEBF2', [[40, 246, 50], [180, 264, 70], [330, 244, 36], [600, 250, 50], [470, 270, 60]]) +
    rowboat(210, 250, 0.8, '#7A3B2A', '#F7C948') + rowboat(486, 258, 0.95, '#2E3A8C', '#F7C948'),
);

const jaipur = (() => {
  const wall = '#E58A73';
  const deep = '#C9654F';
  const trim = '#FCE6D8';
  // The Hawa Mahal: bays of little windows, one storey narrower each time.
  const bay = (x: number, y: number) =>
    rect(x, y - 38, 34, 38, wall) + path(`M${x - 2} ${y - 38} C${x + 4} ${y - 52} ${x + 30} ${y - 52} ${x + 36} ${y - 38} Z`, deep) + circle(x + 17, y - 52, 3, '#F7C948') +
    path(`M${x + 5} ${y - 6} V${y - 24} C${x + 5} ${y - 33} ${x + 15} ${y - 33} ${x + 15} ${y - 24} V${y - 6} Z M${x + 19} ${y - 6} V${y - 24} C${x + 19} ${y - 33} ${x + 29} ${y - 33} ${x + 29} ${y - 24} V${y - 6} Z`, '#8E3B34') +
    line(`M${x + 5} ${y - 6} H${x + 29}`, trim, 2.5);
  const storey = (n: number, y: number) => rect(340 - n * 19 - 6, y - 38, n * 38 + 12, 40, deep) + rep(n, (i) => bay(340 - n * 19 + 2 + i * 38, y));
  return scene(
    'jaipur',
    '#8FC7E8',
    '#FBE3D3',
    cloud(70, 50, 1.2) + cloud(530, 34, 1) + kite(130, 84, 1, '#C8402F', '#F2A31B') + kite(560, 104, 0.85, '#2E3A8C', '#8FC7E8') + kite(494, 56, 0.65, '#2E7D4F', '#F7C948') +
      path('M0 214 C80 176 150 196 210 206 V280 H0 Z M470 206 C540 186 610 172 680 204 V280 H470 Z', '#E9C7A6') +
      storey(3, 82) + storey(5, 126) + storey(7, 170) + storey(9, 214) +
      rect(150, 212, 380, 34, wall) + rep(9, (i) => path(`M${166 + i * 40} 246 V${228} C${166 + i * 40} ${216} ${188 + i * 40} ${216} ${188 + i * 40} 228 V246 Z`, i === 4 ? '#5B2620' : '#A94C40')) + line('M150 214 H530', trim, 4) +
      rect(0, 244, 680, 36, '#EBC49B') + ripples('#D7A877', [[40, 262, 60], [250, 268, 90], [560, 260, 60]]) +
      palm(76, 250, 0.7, '#4E8F5A') + palm(612, 250, 0.8, '#3F7F4E'),
  );
})();

const camel = path('M-56 0 V-46 C-58 -66 -40 -72 -32 -84 C-26 -92 -14 -92 -8 -82 C0 -92 14 -92 20 -80 C26 -70 34 -68 40 -76 C46 -88 46 -104 56 -112 C66 -116 78 -110 82 -102 L70 -96 C62 -92 62 -78 56 -62 C52 -52 42 -44 36 -42 V0 H28 V-38 H22 V0 H14 V-40 C0 -36 -18 -36 -32 -40 V0 H-40 V-36 L-46 -34 V0 Z', '#C8965A') + path('M-30 -84 C-24 -94 8 -94 18 -82 L22 -56 H-32 Z', '#C8402F') + line('M-30 -62 H20', '#F7C948', 4) + line('M-20 -54 v10 M-8 -54 v10 M4 -54 v10', '#F7C948', 3) + circle(66, -104, 2, '#23213A');

const kutch = (() => {
  const hut = (x: number, y: number, k: number, wall: string, dots: string) =>
    at(x, y, k, rect(-44, -44, 88, 44, wall) + path('M-60 -42 C-40 -78 -14 -96 0 -106 C14 -96 40 -78 60 -42 Z', '#B98A4C') + line('M-46 -50 C-30 -76 -12 -92 0 -102 M46 -50 C30 -76 12 -92 0 -102 M0 -102 V-46 M-24 -48 C-18 -72 -8 -90 0 -102 M24 -48 C18 -72 8 -90 0 -102', '#93683A', 2.5) + path('M-13 0 V-26 C-13 -36 13 -36 13 -26 V0 Z', '#5B3420') + rep(3, (i) => circle(-36, -10 - i * 12, 3.4, dots) + circle(-24, -10 - i * 12, 3.4, dots) + circle(24, -10 - i * 12, 3.4, dots) + circle(36, -10 - i * 12, 3.4, dots)));
  return scene(
    'kutch',
    '#1B2350',
    '#8C7BB8',
    circle(500, 74, 62, '#FFF7DC', 0.12) + circle(500, 74, 40, '#FFF7DC') + circle(488, 64, 7, '#EADFB6') + circle(512, 84, 9, '#EADFB6') + circle(510, 60, 4, '#EADFB6') +
      rep(22, (i) => circle((i * 97) % 680, 14 + ((i * 53) % 108), i % 3 ? 1.6 : 2.6, '#FFFFFF', 0.85)) +
      path('M0 176 C120 160 220 172 340 164 C460 156 560 170 680 160 V200 H0 Z', '#5D5492') +
      rect(0, 178, 680, 102, '#EEF0FB') + path('M420 178 H580 L640 280 H360 Z', '#FFFFFF', 0.8) +
      line('M0 206 L110 196 L190 214 L330 200 L420 216 L560 200 L680 212 M110 196 L80 178 M190 214 L160 246 L40 252 M330 200 L350 178 M420 216 L400 250 L250 256 L160 246 M560 200 L590 250 L400 250 M250 256 L240 280 M590 250 L620 280', '#C6CBE8', 2.5) +
      hut(128, 220, 0.95, '#C8553A', '#FFF3DC') + hut(236, 206, 0.66, '#F4E7CE', '#C8402F') + at(410, 236, 0.95, camel),
  );
})();

const srinagar = scene(
  'srinagar',
  '#9CCBE8',
  '#EAF4F8',
  sun(560, 56, 22, '#FFF7DC') + cloud(90, 34, 1.1) + cloud(330, 24, 0.9) +
    path('M-20 168 L90 62 L150 116 L240 40 L330 128 L410 66 L520 150 L600 92 L700 168 Z', '#8DA7CE') +
    path('M90 62 L62 90 L84 86 L98 98 L116 86 Z M240 40 L198 78 L226 76 L240 92 L258 74 L280 78 Z M410 66 L380 92 L404 90 L416 100 L436 88 Z M600 92 L574 112 L596 110 L612 118 L624 110 Z', '#FFFFFF') +
    path('M0 170 C90 126 170 150 250 160 C330 134 420 142 500 158 C570 136 640 144 680 156 V190 H0 Z', '#5B8F6E') +
    rep(13, (i) => path(`M${24 + i * 52} 184 C${14 + i * 52} 164 ${20 + i * 52} 140 ${26 + i * 52} 128 C${34 + i * 52} 142 ${38 + i * 52} 166 ${30 + i * 52} 184 Z`, i % 2 ? '#3F7655' : '#4C8763')) +
    rect(0, 182, 680, 98, '#6FA9C4') + path('M0 182 H680 V200 C560 206 460 194 340 202 C220 208 110 196 0 204 Z', '#4F8AA6', 0.55) +
    ripples('#DDEFF6', [[30, 216, 60], [150, 262, 80], [300, 222, 50], [540, 218, 70], [600, 262, 50], [420, 270, 60]]) +
    // Shikara: a covered boat with curtains and a paddler.
    at(330, 244, 1.05, path('M-150 -26 C-100 -6 100 -6 160 -30 C140 4 100 14 0 14 C-90 14 -136 0 -150 -26 Z', '#8A4B2A') + line('M-146 -24 C-98 -4 100 -4 156 -28', '#F2A31B', 5) + rect(-60, -62, 6, 54, '#6B3A22') + rect(54, -62, 6, 54, '#6B3A22') + path('M-78 -60 C-60 -84 60 -84 78 -60 Z', '#C8402F') + line('M-78 -60 H78', '#F7C948', 5) + rep(9, (i) => path(`M${-72 + i * 16} -58 h16 l-8 11 Z`, i % 2 ? '#F7C948' : '#E0662B')) + path('M-54 -48 C-44 -32 -48 -20 -54 -8 Z M54 -48 C44 -32 48 -20 54 -8 Z', '#FBE0C4') + rect(-36, -24, 72, 16, '#2E3A8C', 6) + circle(106, -60, 10, '#D9A273') + path('M92 -14 C92 -48 120 -48 120 -14 Z', '#F4E7CE') + line('M98 -34 L132 10', '#5B3420', 4.5) + path('M126 2 L142 18 L134 24 L122 8 Z', '#5B3420')) +
    rep(4, (i) => at([86, 128, 566, 612][i], [246, 260, 246, 262][i], 0.8, path('M-26 4 C-14 -4 14 -4 26 4 C14 12 -14 12 -26 4 Z', '#4C8763') + path('M0 -22 C10 -12 8 -2 0 2 C-8 -2 -10 -12 0 -22 Z M-16 -12 C-4 -10 -2 -2 0 2 C-10 4 -18 -2 -16 -12 Z M16 -12 C4 -10 2 -2 0 2 C10 4 18 -2 16 -12 Z', '#EE8AA8'))),
);

const punjab = (() => {
  const flowers = rep(6, (r) => rep(24 - r, (i) => circle(((i * 31 + r * 17) % 700) - 8, 206 + r * 14, 3 + r * 0.9, r % 2 ? '#F7D23E' : '#FFE680')));
  return scene(
    'punjab',
    '#A8D8F0',
    '#FFF1C9',
    sun(150, 72, 26) + cloud(280, 40, 1.1) + cloud(520, 54, 1.3) + birds(400, 70) +
      path('M0 184 C120 168 260 180 400 172 C520 166 600 176 680 170 V210 H0 Z', '#6FA860') +
      rep(9, (i) => circle(18 + i * 26, 176 - (i % 3) * 5, 16, i % 2 ? '#4C8B4C' : '#5B9C56')) +
      // A roadside kitchen with string beds outside.
      rect(452, 116, 164, 82, '#F4E7CE') + path('M436 120 L460 86 H608 L632 120 Z', '#C8402F') + rep(6, (i) => path(`M${440 + i * 32} 118 h32 v10 c0 12 -32 12 -32 0 Z`, i % 2 ? '#FFFFFF' : '#2E7D4F')) + rect(472, 144, 58, 54, '#7A3B2A') + rect(478, 150, 46, 26, '#FBD48A') + circle(492, 168, 8, '#6B3A22') + circle(510, 168, 8, '#6B3A22') + rect(546, 146, 52, 34, '#2E3A8C', 4) + line('M554 156 H590 M554 166 H582', '#F7C948', 4) +
      rect(0, 196, 680, 84, '#7BB35F') + flowers +
      // Tractor.
      at(250, 222, 1.12, rect(-50, -54, 70, 32, '#2E5FA8', 6) + path('M10 -54 V-92 H64 V-22 H10 Z', '#2E5FA8') + rect(20, -84, 34, 30, '#DDF0F8', 3) + rect(2, -98, 72, 8, '#C8402F', 4) + rect(-38, -80, 6, 28, '#4A4A5C') + circle(44, -12, 28, '#2B2B38') + circle(44, -12, 14, '#F7C948') + circle(44, -12, 5, '#2B2B38') + circle(-32, -4, 18, '#2B2B38') + circle(-32, -4, 8, '#F7C948') + circle(36, -70, 8, '#C08656') + path('M26 -72 C26 -84 46 -84 46 -72 Z', '#E0662B')) +
      rep(5, (i) => circle(80 + i * 128, 270, 7, '#F7D23E')),
  );
})();

const hampi = (() => {
  const boulder = (x: number, y: number, rx: number, ry: number, c: string, d: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>` + path(`M${x - rx * 0.7} ${y + ry * 0.45} C${x - rx * 0.2} ${y + ry * 0.9} ${x + rx * 0.6} ${y + ry * 0.8} ${x + rx * 0.95} ${y + ry * 0.2} C${x + rx} ${y + ry * 0.8} ${x + rx * 0.4} ${y + ry} ${x} ${y + ry} C${x - rx * 0.4} ${y + ry} ${x - rx * 0.7} ${y + ry * 0.8} ${x - rx * 0.7} ${y + ry * 0.45} Z`, d);
  const wheel = (x: number, y: number, r: number) => circle(x, y, r, '#A9764A') + circle(x, y, r * 0.78, '#D9A871') + rep(8, (i) => line(`M${x} ${y} L${(x + Math.cos((i * Math.PI) / 4) * r * 0.74).toFixed(1)} ${(y + Math.sin((i * Math.PI) / 4) * r * 0.74).toFixed(1)}`, '#A9764A', 4)) + circle(x, y, r * 0.24, '#8A5A34');
  return scene(
    'hampi',
    '#F4B184',
    '#FFEFD2',
    sun(120, 80, 26) + cloud(470, 36, 1.1, '#FFFFFF', 0.5) + birds(214, 56) +
      path('M0 190 C60 150 140 160 200 178 C300 150 420 160 520 176 C580 150 640 156 680 168 V230 H0 Z', '#D99A6C') +
      // Gopuram.
      path('M556 200 L588 74 H612 L644 200 Z', '#A9764A') + path('M548 200 L560 158 H640 L652 200 Z M564 154 L574 124 H626 L636 154 Z M577 120 L585 96 H615 L623 120 Z M587 92 L592 74 H608 L613 92 Z', '#C98B57') + line('M556 178 H644 M570 140 H630 M581 108 H619', '#A9764A', 4) + path('M588 200 V178 C588 168 612 168 612 178 V200 Z', '#5B3420') + circle(594, 70, 3.5, '#F7C948') + circle(600, 68, 4, '#F7C948') + circle(606, 70, 3.5, '#F7C948') +
      boulder(60, 194, 58, 34, '#D08F62', '#B87749') + boulder(106, 150, 30, 24, '#DDA077', '#C08355') + boulder(480, 190, 44, 28, '#D08F62', '#B87749') + boulder(502, 154, 22, 18, '#DDA077', '#C08355') +
      rect(0, 212, 680, 68, '#E9BE8C') + ripples('#D3A069', [[60, 262, 70], [520, 256, 80], [380, 270, 50]]) +
      // The stone chariot.
      at(296, 236, 1.02, rect(-92, -52, 184, 16, '#B87F4F') + rect(-82, -66, 164, 14, '#CF9A66') + rect(-66, -124, 132, 58, '#D9A871') + rep(5, (i) => rect(-64 + i * 29.5, -124, 10, 58, '#BC8655')) + path('M-22 -66 V-98 C-22 -112 22 -112 22 -98 V-66 Z', '#5B3420') + rect(-84, -134, 168, 11, '#B87F4F', 3) + path('M-66 -134 L-52 -152 H52 L66 -134 Z', '#CF9A66') + path('M-40 -152 L-30 -168 H30 L40 -152 Z', '#D9A871') + path('M-16 -168 C-14 -186 14 -186 16 -168 Z', '#B87F4F') + circle(0, -188, 4, '#F7C948')) +
      wheel(236, 224, 30) + wheel(356, 224, 30) + boulder(610, 226, 40, 22, '#C98558', '#AF7042') + palm(438, 236, 0.75, '#5C9156'),
  );
})();

const konark = (() => {
  const cx = 340;
  const cy = 158;
  const pt = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  const spoke = (i: number) => {
    const a = (i * Math.PI) / 4;
    return path(`M${pt(a - 0.5, 22)} L${pt(a - 0.09, 58)} L${pt(a - 0.05, 90)} L${pt(a + 0.05, 90)} L${pt(a + 0.09, 58)} L${pt(a + 0.5, 22)} Z`, '#B27A49') + `<circle cx="${pt(a, 58).split(' ')[0]}" cy="${pt(a, 58).split(' ')[1]}" r="10" fill="#8F5C33"/><circle cx="${pt(a, 58).split(' ')[0]}" cy="${pt(a, 58).split(' ')[1]}" r="5" fill="#E8BE88"/>` + line(`M${pt(a + Math.PI / 8, 26)} L${pt(a + Math.PI / 8, 90)}`, '#A06C3E', 4);
  };
  return scene(
    'konark',
    '#F08A4B',
    '#FFE3A3',
    sun(500, 74, 34) + rep(12, (i) => line(`M${(500 + Math.cos((i * Math.PI) / 6) * 62).toFixed(1)} ${(74 + Math.sin((i * Math.PI) / 6) * 62).toFixed(1)} L${(500 + Math.cos((i * Math.PI) / 6) * 76).toFixed(1)} ${(74 + Math.sin((i * Math.PI) / 6) * 76).toFixed(1)}`, '#FFF3C9', 5, 0.8)) + birds(130, 54) +
      path('M0 210 C90 196 160 206 220 210 H680 V280 H0 Z', '#C9925A') +
      // Temple base with a frieze.
      rect(84, 176, 512, 84, '#CF9A66') + rect(70, 168, 540, 14, '#B27A49', 3) + rect(70, 248, 540, 14, '#B27A49', 3) + rep(14, (i) => (i > 4 && i < 9 ? '' : path(`M${98 + i * 36} 244 V${212} C${98 + i * 36} 196 ${120 + i * 36} 196 ${120 + i * 36} 212 V244 Z`, '#A06C3E') + circle(109 + i * 36, 216, 4.5, '#E8BE88') + path(`M${103 + i * 36} 244 V228 H${115 + i * 36} V244 Z`, '#E8BE88'))) +
      path('M120 168 L136 132 H210 L226 168 Z', '#D9A871') + path('M140 130 L152 104 H194 L206 130 Z', '#C98F5A') + path('M156 102 C158 84 188 84 190 102 Z', '#B27A49') +
      // The wheel.
      circle(cx, cy, 112, '#8F5C33') + circle(cx, cy, 106, '#D9A871') + rep(28, (i) => { const [x, y] = pt((i * Math.PI) / 14, 97).split(' '); return `<circle cx="${x}" cy="${y}" r="4.6" fill="#8F5C33"/>`; }) + circle(cx, cy, 88, '#F0CC98') + rep(8, spoke) + circle(cx, cy, 24, '#8F5C33') + circle(cx, cy, 16, '#E8BE88') + circle(cx, cy, 7, '#8F5C33') +
      rect(0, 262, 680, 18, '#B9824C') + palm(638, 264, 0.8, '#5C8A4C'),
  );
})();

const kaziranga = (() => {
  const grass = (y: number, h: number, c: string, step: number) => path(`M0 280 ${rep(Math.ceil(700 / step), (i) => `L${i * step} ${y + (i % 3) * 5} Q${i * step + step * 0.3} ${y - h * (0.7 + ((i * 7) % 5) / 10)} ${i * step + step * 0.7} ${y - h * (0.8 + ((i * 3) % 4) / 10)} Q${i * step + step * 0.7} ${y - 6} ${i * step + step * 0.9} ${y}`)} L680 280 Z`, c);
  const rhino = path('M-88 0 V-34 C-100 -44 -100 -74 -80 -84 C-50 -98 -6 -96 24 -88 C44 -90 56 -82 66 -74 C78 -72 92 -66 100 -56 C104 -48 98 -38 88 -38 C72 -38 58 -32 46 -30 V0 H24 V-26 C0 -22 -30 -22 -50 -26 V0 H-72 V-22 L-74 0 Z', '#8B8FA3') + path('M94 -58 C98 -70 104 -80 112 -86 C112 -70 108 -58 101 -50 Z', '#F4F0E4') + path('M24 -88 C16 -70 18 -44 26 -26 M-46 -92 C-56 -70 -56 -46 -50 -26', 'none') + line('M22 -88 C14 -66 16 -44 24 -28 M-46 -92 C-58 -70 -58 -46 -52 -28 M44 -82 C40 -66 42 -50 48 -40', '#6D7188', 4) + path('M50 -84 C48 -98 58 -102 62 -92 L62 -78 Z', '#6D7188') + circle(76, -58, 3, '#23213A');
  const egret = (x: number, y: number, k: number) => at(x, y, k, line('M0 0 V-22 M8 0 V-22', '#4A4A5C', 2.5) + path('M-18 -22 C-10 -40 10 -42 18 -32 C14 -20 -4 -16 -18 -22 Z', '#FFFFFF') + line('M14 -32 C26 -42 10 -52 18 -62', '#FFFFFF', 5) + path('M18 -66 L34 -62 L18 -59 Z', '#F2A31B'));
  return scene(
    'kaziranga',
    '#BFE3D8',
    '#F6F3CF',
    sun(520, 66, 26, '#FFF7DC') + cloud(100, 40, 1.1) + birds(330, 58) +
      path('M0 170 C80 130 160 146 240 160 C340 124 470 132 560 158 C610 146 650 148 680 154 V280 H0 Z', '#8DBD94') +
      rect(150, 98, 14, 124, '#6B4A32') + circle(130, 96, 34, '#4C8B5A') + circle(172, 80, 38, '#5B9C66') + circle(204, 106, 28, '#4C8B5A') + circle(104, 116, 22, '#5B9C66') +
      grass(206, 44, '#9DBB5A', 17) + at(384, 244, 1.05, rhino) + egret(366, 144, 0.75) + grass(236, 34, '#7FA347', 19) +
      rect(0, 252, 680, 28, '#7DB8BE') + ripples('#E4F3F2', [[60, 264, 70], [260, 270, 60], [520, 262, 80]]) + egret(566, 256, 1.05) + egret(620, 262, 0.8) + grass(284, 40, '#5E8538', 23),
  );
})();

const kerala = scene(
  'kerala',
  '#7CC6D8',
  '#F3F6D8',
  sun(170, 64, 24, '#FFF7DC') + cloud(280, 36, 1.2) + cloud(520, 28, 1) +
    path('M0 178 C100 158 240 166 340 172 C460 160 580 164 680 172 V206 H0 Z', '#4C9A62') +
    rep(8, (i) => palm(30 + i * 90, 190 + (i % 2) * 6, 0.62 + (i % 3) * 0.1, i % 2 ? '#2F7F4F' : '#3E9159')) +
    rect(0, 194, 680, 86, '#4F9FA8') + path('M0 194 H680 V210 C520 218 380 204 240 212 C140 218 60 208 0 212 Z', '#2F7F78', 0.55) +
    ripples('#D7F0EC', [[40, 228, 70], [80, 264, 60], [560, 226, 60], [600, 262, 50], [320, 272, 80]]) +
    // Houseboat with a thatched roof.
    at(340, 244, 1.08, path('M-172 -30 C-150 -4 -100 12 0 12 C100 12 156 -4 182 -34 C120 -18 -110 -18 -172 -30 Z', '#4A2E22') + line('M-168 -28 C-108 -14 118 -14 178 -32', '#F2A31B', 4) + rect(-118, -62, 232, 44, '#E8C587') + rep(5, (i) => rect(-104 + i * 46, -54, 26, 24, '#7A4E32', 3) + rect(-100 + i * 46, -50, 18, 16, '#FBEBB8', 2)) + path('M-136 -58 C-130 -104 -84 -112 0 -112 C84 -112 130 -104 134 -58 C100 -66 -100 -66 -136 -58 Z', '#C79452') + line('M-116 -66 C-110 -92 -84 -102 -70 -106 M-72 -66 C-68 -92 -52 -104 -36 -110 M-24 -66 C-22 -92 -14 -106 -6 -112 M26 -66 C26 -92 24 -104 20 -112 M74 -66 C72 -92 60 -104 48 -110 M116 -64 C112 -90 96 -102 80 -106', '#A06F35', 3) + circle(150, -62, 9, '#8F5B3A') + path('M138 -24 C138 -52 162 -52 162 -24 Z', '#FFFFFF') + line('M158 -44 L190 14', '#5B3420', 4)) +
    at(110, 252, 0.9, path('M-26 4 C-14 -4 14 -4 26 4 C14 12 -14 12 -26 4 Z', '#3E9159') + path('M0 -22 C10 -12 8 -2 0 2 C-8 -2 -10 -12 0 -22 Z M-16 -12 C-4 -10 -2 -2 0 2 C-10 4 -18 -2 -16 -12 Z M16 -12 C4 -10 2 -2 0 2 C10 4 18 -2 16 -12 Z', '#F7F3FF')) +
    palm(652, 272, 1.25, '#24693F') + palm(24, 270, 1.15, '#24693F'),
);

const kanyakumari = (() => {
  const wave = (y: number, c: string, step: number) => path(`M0 280 V${y} ${rep(Math.ceil(680 / step), (i) => `q${step / 4} -9 ${step / 2} 0 q${step / 4} 9 ${step / 2} 0`)} V280 Z`, c);
  return scene(
    'kanyakumari',
    '#6B4FA0',
    '#FFC07A',
    sun(340, 176, 46, '#FFE9A8') + cloud(90, 56, 1.3, '#FFD9B0', 0.55) + cloud(500, 40, 1.2, '#FFD9B0', 0.5) + birds(240, 74, '#3A2A5C') +
      rect(0, 184, 680, 96, '#3F5FA0') + path('M290 184 H390 L450 280 H230 Z', '#FFD98C', 0.55) +
      // The memorial on its rock.
      path('M96 214 C104 186 130 176 170 178 C214 170 262 182 276 214 Z', '#4A3A52') + rect(126, 158, 124, 22, '#D98B5A') + rect(134, 128, 108, 32, '#E8A673') + rep(6, (i) => rect(140 + i * 17.4, 132, 7, 28, '#B4623F')) + rect(128, 122, 120, 8, '#C9754A', 2) + path('M160 122 C160 88 216 88 216 122 Z', '#C8553A') + circle(188, 94, 5, '#F7C948') + line('M188 90 V78', '#F7C948', 3) + path('M136 122 C136 108 156 108 156 122 Z M220 122 C220 108 240 108 240 122 Z', '#C8553A') +
      // The poet's statue on its plinth.
      path('M456 214 C462 196 486 188 514 188 C544 188 562 198 568 214 Z', '#4A3A52') + rect(488, 146, 50, 44, '#B98F86') + rect(482, 142, 62, 7, '#D9B3A6', 2) + path('M500 142 C496 112 500 92 513 88 C526 92 530 112 526 142 Z', '#8E7A98') + circle(513, 80, 9, '#8E7A98') + path('M508 72 C509 62 517 62 518 72 Z', '#8E7A98') + line('M524 104 L536 82', '#8E7A98', 6) + line('M502 108 L494 124', '#8E7A98', 6) +
      wave(214, '#3A5796', 58) + wave(236, '#324C88', 70) + wave(258, '#2A3F78', 64) + ripples('#C9D6F4', [[60, 232, 40], [300, 250, 70], [440, 230, 40], [600, 252, 50]]) +
      rowboat(620, 232, 0.6, '#C8402F', '#F7C948'),
  );
})();

const madurai = (() => {
  // A southern gateway tower: narrowing storeys crowded with painted figures.
  const gopuram = (x: number, y: number, k: number) => {
    const c = ['#D9534F', '#2E8B8B', '#F2A31B', '#3E6DB5', '#D9534F', '#2E8B8B', '#F2A31B'];
    const w = (i: number) => 62 - i * 6.4;
    return at(
      x,
      y,
      k,
      rect(-68, -34, 136, 34, '#E9D3A8') + path('M-13 0 V-26 H13 V0 Z', '#5B3420') + rep(4, (i) => rect(-60 + i * 12 + (i > 1 ? 74 : 0), -26, 7, 26, '#CDB07C')) +
        rep(7, (i) => rect(-w(i), -34 - (i + 1) * 20, w(i) * 2, 20, c[i]) + rect(-w(i) - 3, -36 - (i + 1) * 20, w(i) * 2 + 6, 4, '#FBEBB8', 1) +
          rep(9 - i, (j) => circle(-w(i) + 7 + (j * (w(i) * 2 - 14)) / (8 - i), -44 - i * 20, 3.4, j % 2 ? '#FFFFFF' : '#FBD9A0') + rect(-w(i) + 4.5 + (j * (w(i) * 2 - 14)) / (8 - i), -41 - i * 20, 5, 7, j % 2 ? '#FBEBB8' : '#F6B9A8', 1))) +
        path('M-24 -176 C-24 -200 24 -200 24 -176 Z', '#D9534F') + rep(5, (i) => circle(-16 + i * 8, -196 - (i === 2 ? 2 : i % 2 ? 1 : -3), 3, '#F7C948')),
    );
  };
  return scene(
    'madurai',
    '#7CC4E4',
    '#FDEFD0',
    sun(340, 60, 24) + cloud(110, 34, 1) + cloud(480, 40, 1.1) +
      palm(60, 214, 0.8, '#4E8F5A') + palm(624, 214, 0.8, '#3F7F4E') +
      gopuram(196, 212, 0.98) + gopuram(492, 212, 0.98) + gopuram(344, 208, 0.62) +
      rep(4, (i) => rect(0, 206 + i * 8, 680, 8, ['#EBCB9B', '#D9B47F', '#EBCB9B', '#D9B47F'][i])) +
      rect(0, 238, 680, 42, '#4F9AA8') + ripples('#D8EFF2', [[50, 250, 60], [230, 262, 80], [440, 250, 60], [580, 266, 50]]) +
      // The golden lotus of the temple tank.
      at(344, 262, 0.9, path('M0 -34 C12 -20 10 -4 0 2 C-10 -4 -12 -20 0 -34 Z M-26 -22 C-10 -20 -2 -8 0 2 C-14 4 -28 -6 -26 -22 Z M26 -22 C10 -20 2 -8 0 2 C14 4 28 -6 26 -22 Z', '#F7C948') + path('M-38 -6 C-22 -10 -8 -4 0 4 C-14 10 -32 6 -38 -6 Z M38 -6 C22 -10 8 -4 0 4 C14 10 32 6 38 -6 Z', '#E8A42B')),
  );
})();

const mysuru = (() => {
  const dome = (x: number, y: number, r: number) => path(`M${x - r} ${y} C${x - r * 1.25} ${y - r * 1.1} ${x - r * 0.4} ${y - r * 1.4} ${x} ${y - r * 1.9} C${x + r * 0.4} ${y - r * 1.4} ${x + r * 1.25} ${y - r * 1.1} ${x + r} ${y} Z`, '#B5414E') + line(`M${x} ${y - r * 1.8} v${-r * 0.7}`, '#F7C948', 3) + circle(x, y - r * 2.5, 3, '#F7C948');
  const arch = (x: number, y: number, w: number, h: number) => path(`M${x} ${y} V${y - h * 0.55} C${x} ${y - h} ${x + w} ${y - h} ${x + w} ${y - h * 0.55} V${y} Z`, '#8A4B3A');
  const lights = (y: number, x0: number, x1: number) => rep(Math.floor((x1 - x0) / 12) + 1, (i) => circle(x0 + i * 12, y, 1.9, '#FFF3B0'));
  return scene(
    'mysuru',
    '#2B2A66',
    '#F2A36B',
    path('M126 36 A22 22 0 1 0 142 68 A18 18 0 0 1 126 36 Z', '#FFF7DC') + rep(16, (i) => circle((i * 83 + 40) % 660, 14 + ((i * 37) % 60), i % 3 ? 1.4 : 2.2, '#FFFFFF', 0.8)) +
      path('M0 206 C120 178 240 186 340 184 C460 182 580 178 680 204 V280 H0 Z', '#5B4A7A') +
      dome(154, 130, 17) + dome(526, 130, 17) + dome(236, 112, 18) + dome(444, 112, 18) +
      rect(136, 128, 36, 92, '#F0D9AE') + rect(508, 128, 36, 92, '#F0D9AE') + rect(218, 110, 36, 110, '#F0D9AE') + rect(426, 110, 36, 110, '#F0D9AE') +
      rect(170, 146, 340, 74, '#FBEBC8') + rect(170, 180, 340, 5, '#D9B47F') + rep(13, (i) => arch(179 + i * 25.4, 178, 15, 26)) + rep(13, (i) => arch(179 + i * 25.4, 220, 15, 32)) +
      rect(306, 92, 68, 60, '#FBEBC8') + rep(3, (i) => arch(312 + i * 20, 146, 14, 30)) + rect(300, 88, 80, 7, '#D9B47F', 2) + at(340, 90, 1, path('M-26 0 C-34 -28 -12 -40 0 -54 C12 -40 34 -28 26 0 Z', '#F2B83B') + line('M0 -52 V-70', '#F7C948', 3) + circle(0, -72, 3.6, '#F7C948')) +
      rep(2, (i) => arch([146, 518][i], 164, 16, 26) + arch([146, 518][i], 218, 16, 30)) +
      lights(145, 176, 506) + lights(183, 176, 506) + lights(221, 140, 544) + lights(90, 304, 376) +
      rect(0, 220, 680, 60, '#C98B57') + path('M300 220 H380 L430 280 H250 Z', '#E9BE8C') +
      // A decorated elephant walks in the procession.
      at(556, 268, 0.62, path('M-60 0 V-44 C-66 -84 -30 -96 4 -92 C24 -108 62 -104 66 -74 C74 -60 72 -30 82 -14 C84 -4 72 -2 68 -12 C60 -26 58 -40 54 -46 C46 -40 40 -38 36 -38 V0 H16 V-28 H-20 V0 H-40 V-26 L-44 0 Z', '#7D8096') + path('M-40 -92 H10 V-46 C0 -38 -30 -38 -40 -46 Z', '#C8402F') + line('M-40 -50 C-30 -42 0 -42 10 -50', '#F7C948', 5) + path('M22 -92 C8 -88 6 -58 24 -52 C40 -54 40 -86 22 -92 Z', '#6A6D84') + circle(54, -78, 3, '#23213A') + path('M-34 -92 L-15 -122 L4 -92 Z', '#F7C948') + path('M56 -58 L78 -48 L58 -50 Z', '#FFFFFF')) +
      palm(66, 236, 0.75, '#3A5F52') + palm(634, 232, 0.55, '#3A5F52'),
  );
})();

const hyderabad = (() => {
  const wall = '#E8CFA0';
  const deep = '#C9A56C';
  const minaret = (x: number) =>
    rect(x - 10, 70, 20, 150, wall) + rect(x + 3, 70, 7, 150, deep) + rep(4, (i) => rect(x - 14, 84 + i * 34, 28, 6, '#B98A4C', 2)) + path(`M${x - 11} 70 C${x - 14} 54 ${x - 4} 48 ${x} 38 C${x + 4} 48 ${x + 14} 54 ${x + 11} 70 Z`, wall) + line(`M${x} 40 v-14`, '#B98A4C', 2.6) + circle(x, 25, 2.6, '#F7C948');
  const stall = (x: number, a: string, b: string) => rect(x, 214, 66, 34, '#7A4E32') + rep(6, (i) => path(`M${x - 5 + i * 12.6} 206 h12.6 v14 c0 7 -12.6 7 -12.6 0 Z`, i % 2 ? a : b)) + rep(6, (i) => circle(x + 8 + i * 10, 240, 5, ['#F7C948', '#D9534F', '#2E8B8B'][i % 3]));
  return scene(
    'hyderabad',
    '#F2B07A',
    '#FFF0CF',
    sun(150, 76, 26) + cloud(470, 40, 1.1, '#FFFFFF', 0.6) + birds(560, 96) +
      path('M0 210 V176 H34 V160 H70 V184 H110 V168 H150 V190 H530 V166 H574 V182 H612 V158 H650 V178 H680 V220 H0 Z', '#D9A06C', 0.7) +
      // Charminar: four towers around four great arches.
      rect(258, 132, 164, 88, wall) + rect(258, 128, 164, 8, '#B98A4C', 2) + rep(9, (i) => path(`M${264 + i * 17.4} 128 v-12 c0 -9 11 -9 11 0 v12 Z`, deep)) + rect(258, 108, 164, 5, '#B98A4C', 2) +
      path('M300 220 V178 C300 154 326 146 340 136 C354 146 380 154 380 178 V220 Z', '#8A5B3A') + path('M308 220 V180 C308 160 328 154 340 146 C352 154 372 160 372 180 V220 Z', '#5B3420') +
      minaret(254) + minaret(426) +
      rect(0, 220, 680, 60, '#D9B78A') + path('M306 220 H374 L430 280 H250 Z', '#EBD2A8') +
      stall(66, '#FFFFFF', '#C8402F') + stall(150, '#FFFFFF', '#2E7D4F') + stall(478, '#FFFFFF', '#2E5FA8') + stall(562, '#FFFFFF', '#E0662B') +
      // An auto-rickshaw.
      at(468, 268, 0.66, path('M-46 -14 V-52 C-44 -66 28 -66 34 -52 L48 -26 V-14 Z', '#2E7D4F') + path('M-48 -50 C-44 -70 28 -70 34 -52 Z', '#F7C948') + rect(-34, -48, 28, 22, '#DDF0F8', 3) + rect(0, -48, 26, 22, '#DDF0F8', 3) + circle(-28, -10, 11, '#2B2B38') + circle(-28, -10, 4, '#C9CBD6') + circle(34, -10, 11, '#2B2B38') + circle(34, -10, 4, '#C9CBD6')),
  );
})();

const mumbai = (() => {
  const block = (x: number, w: number, h: number, c: string) => rect(x, 190 - h, w, h, c) + rep(Math.floor(h / 15), (r) => rep(Math.floor(w / 13), (i) => rect(x + 5 + i * 13, 190 - h + 8 + r * 15, 6, 7, (i * 3 + r * 5) % 4 ? '#FBEBB8' : '#6E86B8', 1)));
  const car = (x: number) => rect(x, 206, 128, 36, '#6A3FA0', 5) + rect(x, 222, 128, 7, '#FFFFFF') + rep(4, (i) => rect(x + 8 + i * 31, 211, 18, 9, '#DDF0F8', 2)) + rep(2, (i) => rect(x + 38 + i * 46, 210, 8, 30, '#4D2C78', 1)) + rep(4, (i) => circle(x + 18 + i * 30, 244, 5, '#2B2B38'));
  return scene(
    'mumbai',
    '#5E7FC0',
    '#FFD9A8',
    sun(566, 118, 28, '#FFF0C0') + cloud(90, 34, 1.1, '#FFFFFF', 0.6) + cloud(420, 26, 1.2, '#FFFFFF', 0.55) + birds(480, 66) +
      block(40, 46, 92, '#8193C4') + block(92, 34, 128, '#6F82B6') + block(132, 52, 74, '#8FA0CE') + block(188, 30, 110, '#7488BC') +
      block(520, 40, 60, '#8FA0CE') + block(596, 46, 100, '#7488BC') +
      // The gateway by the sea.
      rect(262, 98, 156, 92, '#E0B070') + rect(254, 92, 172, 9, '#F0CB94', 2) + path('M312 190 V142 C312 112 368 112 368 142 V190 Z', '#7A4E32') + rep(2, (i) => path(`M${276 + i * 104} 190 V160 C${276 + i * 104} 146 ${300 + i * 104} 146 ${300 + i * 104} 160 V190 Z`, '#A9764A')) +
      rep(4, (i) => { const x = [266, 304, 364, 402][i]; return rect(x, 66, 12, 28, '#E0B070') + path(`M${x - 2} 66 C${x - 2} 54 ${x + 14} 54 ${x + 14} 66 Z`, '#C98B57') + circle(x + 6, 54, 2.4, '#F7C948'); }) + line('M270 108 H410 M270 118 H410', '#C98B57', 2.6) +
      rect(0, 188, 680, 14, '#4F7BA8') + ripples('#CFE0F0', [[40, 194, 60], [470, 195, 60], [590, 193, 40]]) +
      // The local train.
      rect(0, 200, 680, 80, '#8C8798') + car(96) + car(228) + car(360) + path('M488 242 V206 H540 C562 208 572 226 574 242 Z', '#6A3FA0') + path('M534 211 H546 C556 213 562 219 564 226 H534 Z', '#DDF0F8') + rect(488, 222, 84, 7, '#FFFFFF') + circle(506, 244, 5, '#2B2B38') + circle(546, 244, 5, '#2B2B38') +
      line('M0 251 H680', '#4A4658', 4) + rep(24, (i) => rect(4 + i * 29, 254, 15, 5, '#6B5A52', 1)) + rect(0, 264, 680, 16, '#6B6678'),
  );
})();

const ujjain = (() => {
  const star = (x: number, y: number, r: number) => path(`M${x} ${y - r} Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y} Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r} Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y} Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r} Z`, '#FFF3B0');
  return scene(
    'ujjain',
    '#141B4A',
    '#5B5AA0',
    circle(560, 66, 46, '#FFF7DC', 0.14) + circle(560, 66, 30, '#FFF7DC') + circle(552, 58, 5, '#EADFB6') + circle(568, 76, 7, '#EADFB6') +
      rep(34, (i) => circle((i * 101 + 17) % 676, 10 + ((i * 47) % 124), i % 4 ? 1.3 : 2.3, '#FFFFFF', 0.85)) + star(98, 46, 10) + star(250, 30, 7) + star(410, 54, 9) + star(300, 92, 6) +
      path('M0 200 C140 176 260 186 380 180 C500 176 600 182 680 192 V280 H0 Z', '#3A3A78') +
      tower(118, 212, 0.9, '#8C86B8', '#6F69A0') + tower(176, 212, 0.62, '#8C86B8', '#6F69A0') + tower(64, 212, 0.5, '#8C86B8', '#6F69A0') +
      rect(0, 208, 680, 72, '#7A6F8E') + ripples('#938AA8', [[50, 266, 70], [560, 264, 60], [250, 272, 60]]) +
      // The old observatory: a great sundial, its stair rising between two arcs.
      at(376, 246, 1, path('M-100 0 L96 -132 V0 Z', '#E9D9BE') + path('M96 -132 L112 -126 V0 H96 Z', '#BFA98A') + line(rep(12, (i) => `M${-84 + i * 14} ${-(i * 9.4 + 4)} v-7 h12 `), '#A98F6E', 3) +
        path('M-6 0 V-34 C-6 -48 14 -48 14 -34 V0 Z M34 0 V-52 C34 -68 58 -68 58 -52 V0 Z', '#7D6A5A') + rect(90, -152, 28, 6, '#E9D9BE') + rect(94, -146, 5, 22, '#E9D9BE') + rect(109, -146, 5, 22, '#BFA98A') + path('M88 -152 C90 -168 118 -168 120 -152 Z', '#D8C4A2') +
        line('M-50 0 C-46 -44 -14 -64 22 -66', '#F7C948', 9) + line('M-50 0 C-46 -44 -14 -64 22 -66', '#B98A4C', 2) + line('M150 0 C148 -34 134 -54 114 -62', '#F7C948', 9) + line('M150 0 C148 -34 134 -54 114 -62', '#B98A4C', 2)) +
      at(560, 252, 1, rect(-26, -12, 52, 12, '#BFA98A', 2) + path('M-32 -12 C-32 -40 32 -40 32 -12 Z', '#E9D9BE') + `<ellipse cx="0" cy="-26" rx="22" ry="7" fill="#7D6A5A"/>` + line('M0 -26 V-40', '#F7C948', 3)),
  );
})();

const rishikesh = scene(
  'rishikesh',
  '#A5D8EE',
  '#F3F8E6',
  sun(340, 58, 24) + cloud(80, 30, 1) + cloud(490, 38, 1.2) +
    path('M-20 210 L80 72 L170 150 L250 92 L350 196 L430 104 L520 160 L610 66 L700 190 V230 H-20 Z', '#7FB08A') +
    path('M-20 230 L60 128 C110 150 150 180 210 206 L260 230 Z M700 230 L640 120 C580 146 540 180 470 208 L430 230 Z', '#4C8763') +
    rep(8, (i) => circle([40, 72, 108, 146, 536, 574, 612, 648][i], [178, 164, 182, 202, 200, 180, 164, 178][i], 17, i % 2 ? '#3F7655' : '#5B9C66')) +
    rect(0, 212, 680, 68, '#4FA3B8') + path('M0 212 H680 V226 C540 236 420 222 300 232 C180 238 80 226 0 234 Z', '#3B8AA0', 0.6) + ripples('#E0F4F6', [[60, 250, 80], [230, 266, 60], [360, 246, 90], [540, 262, 80]]) +
    // Temples and steps on both banks.
    rect(0, 200, 150, 14, '#E9CB9B') + rect(0, 212, 128, 10, '#D9B47F') + rect(530, 200, 150, 14, '#E9CB9B') + rect(552, 212, 128, 10, '#D9B47F') +
    tower(70, 200, 0.72, '#F3E3C6', '#DCC49C') + tower(616, 200, 0.8, '#E8895B', '#CC6C42') + rect(572, 160, 26, 40, '#FBEBC8') + rect(568, 156, 34, 6, '#E0662B', 2) + rect(98, 170, 34, 30, '#FBEBC8') + rect(94, 166, 42, 6, '#E0662B', 2) +
    // The hanging footbridge.
    rect(150, 100, 12, 114, '#C8553A') + rect(170, 100, 12, 114, '#C8553A') + rect(146, 104, 40, 8, '#A53F2B', 2) + rect(498, 100, 12, 114, '#C8553A') + rect(518, 100, 12, 114, '#C8553A') + rect(494, 104, 40, 8, '#A53F2B', 2) +
    line('M116 190 L166 102 Q340 236 514 102 L564 190', '#7A3B2A', 4) + rep(15, (i) => { const u = (i + 1) / 16; const x = 166 + u * 348; const y = 102 + 4 * u * (1 - u) * 67; return line(`M${x.toFixed(1)} ${y.toFixed(1)} V188`, '#7A3B2A', 2); }) + rect(120, 186, 440, 7, '#8A4B2A', 2) +
    rep(4, (i) => { const x = [246, 300, 392, 430][i]; return circle(x, 164, 4.6, '#8F5B3A') + path(`M${x - 6} 187 C${x - 6} 168 ${x + 6} 168 ${x + 6} 187 Z`, ['#E0662B', '#2E3A8C', '#F7C948', '#C8402F'][i]); }) +
    // A leaf lamp floating by.
    at(340, 262, 1, path('M-22 0 C-12 10 12 10 22 0 C10 -5 -10 -5 -22 0 Z', '#3F7655') + circle(-8, -3, 4, '#F2A31B') + circle(8, -3, 4, '#D9534F') + path('M0 -18 C5 -11 4 -6 0 -4 C-4 -6 -5 -11 0 -18 Z', '#F7C948')),
);

const nalanda = (() => {
  const brick = '#B9583C';
  const deep = '#94412B';
  const courses = (x: number, y: number, w: number, n: number) => line(rep(n, (i) => `M${x} ${y + i * 9} h${w} `), deep, 1.8, 0.75);
  const cell = (x: number, y: number) => path(`M${x} ${y} V${y - 18} C${x} ${y - 28} ${x + 16} ${y - 28} ${x + 16} ${y - 18} V${y} Z`, '#5B2A20');
  return scene(
    'nalanda',
    '#9ED3EA',
    '#FFF4D6',
    sun(116, 66, 26) + cloud(200, 34, 1.1) + cloud(540, 46, 1.1) + birds(250, 84) +
      path('M0 206 C100 186 220 194 340 190 C460 186 580 188 680 202 V280 H0 Z', '#A9C878') + rep(7, (i) => circle([30, 58, 84, 590, 618, 646, 664][i], [186, 176, 188, 188, 176, 184, 194][i], 17, i % 2 ? '#4C8B4C' : '#5B9C56')) +
      // The great stupa in stepped brick, with its long stair.
      path('M250 220 V166 H278 V130 H308 V98 H332 V74 H396 V98 H420 V130 H450 V166 H478 V220 Z', brick) + courses(254, 175, 220, 5) + courses(282, 139, 164, 3) + courses(312, 107, 104, 3) + courses(336, 83, 56, 2) +
      path('M344 74 V60 C344 48 384 48 384 60 V74 Z', '#C96A4B') + rep(3, (i) => cell([258, 428, 452][i], 220)) + cell(286, 164) + cell(426, 164) +
      path('M344 98 H384 L406 220 H322 Z', '#D98B6A') + line(rep(12, (i) => `M${343 - i * 1.8} ${106 + i * 9.6} h${42 + i * 3.6} `), '#A9563A', 2.4) +
      // Low walls: the rooms where the pupils lived.
      rect(60, 196, 150, 30, brick) + courses(60, 204, 150, 3) + rep(5, (i) => cell(70 + i * 28, 226)) + rect(520, 196, 110, 30, brick) + courses(520, 204, 110, 3) + rep(4, (i) => cell(528 + i * 26, 226)) + rect(52, 190, 166, 7, '#C96A4B') + rect(512, 190, 126, 7, '#C96A4B') +
      rect(0, 224, 680, 56, '#8FB65C') + path('M322 224 H406 L440 280 H290 Z', '#E9CB9B') + ripples('#759C47', [[70, 252, 60], [180, 268, 50], [500, 250, 70], [590, 270, 50]]) +
      // A pupil reading under the open sky.
      at(516, 266, 0.95, path('M-24 0 C-24 -10 -12 -12 0 -12 C12 -12 24 -10 24 0 Z', '#D9771E') + path('M-13 -8 C-14 -34 14 -34 13 -8 Z', '#E88A2E') + circle(0, -40, 9, '#8F5B3A') + path('M-9 -42 C-8 -53 8 -53 9 -42 C4 -46 -4 -46 -9 -42 Z', '#3A2A22') + path('M-15 -18 L0 -13 L15 -18 V-7 L0 -2 L-15 -7 Z', '#FFFFFF') + line('M0 -13 V-2', '#C9CBD6', 2)),
  );
})();

const darjeeling = (() => {
  const row = (y: number, a: number, c: string) => line(`M-10 ${y} C120 ${y - a} 260 ${y + a * 0.5} 380 ${y - a * 0.3} C500 ${y - a} 600 ${y + a * 0.2} 690 ${y - a * 0.4}`, c, 11);
  return scene(
    'darjeeling',
    '#7DB4E0',
    '#FCE9D8',
    cloud(70, 96, 1, '#FFFFFF', 0.7) + cloud(560, 88, 1.1, '#FFFFFF', 0.7) +
      path('M-20 176 L70 116 L130 136 L220 70 L262 92 L330 22 L394 84 L440 62 L520 128 L590 100 L700 170 V200 H-20 Z', '#8FA9D6') +
      path('M330 22 L250 104 L276 98 L296 118 L324 86 L346 120 L372 92 L402 108 L394 84 Z M220 70 L178 102 L204 96 L222 112 L240 94 L262 92 Z M440 62 L420 74 L406 108 L436 90 L458 108 L484 100 Z M590 100 L556 118 L584 114 L604 124 L622 116 Z M70 116 L40 134 L68 130 L92 136 L96 126 Z', '#FFFFFF') +
      path('M0 190 C90 158 190 168 290 180 C390 160 500 158 680 186 V230 H0 Z', '#5E9A78') + rep(12, (i) => path(`M${34 + i * 56} 190 l-10 0 l10 -34 l10 34 Z`, i % 2 ? '#3F7655' : '#4C8763')) +
      rect(0, 206, 680, 74, '#5B9C4C') + row(216, 10, '#6FB35A') + row(234, 12, '#4C8B42') + row(252, 12, '#6FB35A') + row(270, 12, '#4C8B42') +
      // The little steam train.
      path('M0 214 C160 196 300 206 420 206 C540 206 620 202 680 206 V214 C600 212 520 216 420 216 C300 216 160 206 0 224 Z', '#B9A58C') +
      at(412, 206, 0.95, rect(-168, -40, 72, 32, '#2E5FA8', 4) + rect(-88, -40, 72, 32, '#2E5FA8', 4) + rect(-168, -44, 72, 6, '#F4E7CE', 2) + rect(-88, -44, 72, 6, '#F4E7CE', 2) + rep(3, (i) => rect(-160 + i * 21, -34, 14, 13, '#FBEBB8', 2) + rect(-80 + i * 21, -34, 14, 13, '#FBEBB8', 2)) +
        rect(-8, -50, 30, 42, '#1F4680', 3) + rect(-12, -55, 38, 6, '#C8402F', 2) + rect(-3, -44, 18, 14, '#FBEBB8', 2) + rect(20, -34, 46, 26, '#2E5FA8', 6) + rect(50, -50, 9, 18, '#2B2B38') + rect(47, -54, 15, 5, '#2B2B38', 2) + path('M64 -8 L78 -8 L66 -18 Z', '#C8402F') + rep(9, (i) => circle([-156, -108, -76, -28, 0, 18, 34, 48, 62][i], -5, i > 3 ? 6 : 5, '#2B2B38'))) +
      circle(470, 136, 9, '#FFFFFF', 0.85) + circle(486, 122, 12, '#FFFFFF', 0.75) + circle(508, 108, 15, '#FFFFFF', 0.6) +
      // Picking tea.
      rep(3, (i) => at([120, 236, 566][i], [262, 254, 262][i], 0.9, path('M-12 0 C-12 -30 12 -30 12 0 Z', ['#C8402F', '#F2A31B', '#6A3FA0'][i]) + circle(0, -34, 7, '#8F5B3A') + path('M-8 -35 C-8 -46 8 -46 8 -35 C4 -38 -4 -38 -8 -35 Z', '#FBEBB8') + path('M-22 -26 H-8 L-10 -4 H-20 Z', '#C98B57'))),
  );
})();

const kolkata = (() => {
  const steel = '#6D7FA0';
  const top = (x: number) => { const u = (x - 340) / 170; return 78 + 40 * (1 - u * u); };
  const lamps = (y: number) => rep(23, (i) => circle(10 + i * 30, y, 2.4, '#FFE9A0'));
  return scene(
    'kolkata',
    '#F08C5A',
    '#FFE6B0',
    sun(340, 150, 34, '#FFF3C9') + cloud(90, 40, 1.1, '#FFFFFF', 0.5) + cloud(500, 30, 1.2, '#FFFFFF', 0.5) + birds(226, 58) +
      rect(0, 172, 680, 24, '#B9785A') + rep(12, (i) => rect(i * 58, 160 - ((i * 7) % 4) * 6, 44, 40, i % 2 ? '#C98B6A' : '#A9694C')) + tower(86, 194, 0.55, '#F3E3C6', '#DCC49C') + tower(604, 194, 0.55, '#F3E3C6', '#DCC49C') +
      rect(0, 192, 680, 88, '#7A6FA0') + path('M286 192 H394 L450 280 H230 Z', '#FFD98C', 0.45) +
      // The great steel bridge.
      line('M40 160 L170 78 M510 78 L640 160', steel, 8) + line(`M170 78 Q340 158 510 78`, steel, 8) +
      rep(7, (i) => { const x = 60 + i * 18; const y = 160 - ((x - 40) / 130) * 82; return line(`M${x} ${y.toFixed(0)} V164 M${680 - x} ${y.toFixed(0)} V164`, steel, 3); }) +
      rep(17, (i) => { const x = 180 + i * 20; return line(`M${x} ${top(x).toFixed(0)} V164`, steel, 3) + (i < 16 ? line(`M${x} ${top(x).toFixed(0)} L${x + 20} 164`, steel, 2, 0.8) : ''); }) +
      rep(2, (i) => rect(162 + i * 340, 70, 14, 130, '#54658A') + rect(154 + i * 340, 194, 30, 16, '#8C7B70')) + rect(0, 160, 680, 10, '#54658A') + lamps(158) +
      rect(196, 146, 46, 14, '#C8402F', 3) + rep(4, (i) => rect(201 + i * 10, 149, 6, 6, '#FBEBB8')) + rect(420, 144, 40, 16, '#F7C948', 5) + rep(3, (i) => rect(425 + i * 11, 147, 7, 6, '#DDF0F8')) +
      ripples('#D8CDEB', [[50, 214, 60], [210, 236, 70], [460, 216, 60], [580, 246, 60], [330, 268, 60]]) +
      rowboat(180, 246, 0.95, '#5B3420', '#F2A31B') + rowboat(516, 256, 0.85, '#2E3A8C', '#F7C948') +
      // Lamps set on the water.
      rep(5, (i) => at([300, 344, 392, 90, 620][i], [250, 240, 256, 262, 226][i], 0.8, path('M-14 0 C-8 9 8 9 14 0 Z', '#B9583C') + path('M0 -15 C5 -8 4 -3 0 -1 C-4 -3 -5 -8 0 -15 Z', '#F7C948'))),
  );
})();

const sundarbans = (() => {
  const mangrove = (x: number, y: number, k: number, a: string, b: string) =>
    at(x, y, k, line('M0 -44 C-4 -26 -20 -10 -26 6 M0 -44 C-2 -24 -8 -8 -10 6 M0 -44 C2 -24 8 -8 10 6 M0 -44 C4 -26 20 -10 28 6 M0 -40 V-84', '#6B4A32', 5) + circle(-22, -88, 24, a) + circle(20, -92, 26, b) + circle(0, -110, 26, a) + circle(-2, -80, 20, b));
  const tiger =
    path('M-70 0 V-34 C-76 -58 -44 -66 -14 -62 C4 -62 18 -64 30 -60 V0 H14 V-24 C-6 -18 -26 -18 -46 -22 V0 Z', '#F08A2B') + path('M-46 -22 C-26 -18 -6 -18 14 -24 V-32 C-6 -28 -26 -28 -50 -32 Z', '#FFF1DC') + line('M-68 -44 C-92 -48 -98 -70 -88 -84', '#F08A2B', 8) + line('M-91 -76 L-83 -84', '#2B2B38', 8) +
    line('M-52 -60 L-46 -44 M-36 -63 L-32 -46 M-20 -62 L-18 -46 M-4 -62 L-4 -47 M-62 -24 L-54 -20 M18 -20 H26 M18 -12 H26 M-68 -14 H-54', '#2B2B38', 4) +
    circle(24, -86, 7, '#F08A2B') + circle(62, -86, 7, '#F08A2B') + circle(24, -86, 3, '#2B2B38') + circle(62, -86, 3, '#2B2B38') + circle(43, -68, 24, '#F08A2B') + `<ellipse cx="43" cy="-58" rx="14" ry="11" fill="#FFF1DC"/>` + circle(34, -72, 3.2, '#2B2B38') + circle(52, -72, 3.2, '#2B2B38') + path('M38 -63 H48 L43 -57 Z', '#D9534F') + line('M43 -57 V-53 M36 -52 Q40 -48 43 -53 Q46 -48 50 -52', '#2B2B38', 2) + line('M43 -90 V-82 M35 -88 L37 -81 M51 -88 L49 -81 M20 -68 H27 M20 -60 L27 -61 M66 -68 H59 M66 -60 L59 -61', '#2B2B38', 3);
  return scene(
    'sundarbans',
    '#8ED0C8',
    '#FBF3CF',
    sun(480, 62, 26) + cloud(110, 36, 1.1) + cloud(300, 26, 0.9) + birds(380, 92) +
      path('M0 180 C110 158 230 170 340 164 C460 158 580 162 680 176 V220 H0 Z', '#7DB08A') + rep(14, (i) => circle(20 + i * 50, 176 - (i % 3) * 5, 20, i % 2 ? '#5B9C74' : '#6BAA80')) +
      mangrove(84, 214, 0.95, '#3F7F55', '#4C9162') + mangrove(168, 206, 0.8, '#4C9162', '#5BA06E') + mangrove(566, 210, 0.95, '#4C9162', '#3F7F55') + mangrove(628, 216, 0.85, '#3F7F55', '#5BA06E') +
      rect(0, 212, 680, 68, '#4F9E9E') + ripples('#D6EFEC', [[60, 236, 60], [220, 264, 80], [430, 268, 70], [560, 240, 70]]) +
      path('M216 246 C240 218 300 210 350 210 C420 208 470 222 490 246 C420 256 290 258 216 246 Z', '#C9A874') + path('M216 246 C290 258 420 256 490 246 C480 254 440 262 350 262 C270 262 226 254 216 246 Z', '#A98656') +
      at(348, 238, 0.98, tiger) +
      line('M250 244 V226 M262 246 V232 M470 242 V226 M458 246 V232', '#6B4A32', 4) + rowboat(590, 262, 0.7, '#7A3B2A', '#F7C948'),
  );
})();

const puri = (() => {
  // A festival chariot: a wheeled base, pillars, and a tall striped cloth canopy.
  const chariot = (x: number, y: number, k: number, a: string, b: string) =>
    at(x, y, k,
      path('M-46 -78 L-20 -160 H20 L46 -78 Z', a) + path('M-28 -78 L-12 -160 H-2 L-8 -78 Z M12 -78 L6 -160 H14 L32 -78 Z', b) + rect(-24, -166, 48, 8, '#F7C948', 3) + line('M0 -166 V-190', '#7A4E32', 3) + path('M0 -190 L26 -181 L0 -172 Z', b) +
        rect(-50, -82, 100, 8, '#F7C948', 3) + rep(4, (i) => rect(-44 + i * 27, -74, 7, 32, '#B9583C')) + rect(-30, -70, 60, 28, '#5B2620') + rect(-56, -44, 112, 24, '#C98B3A', 3) + rect(-56, -36, 112, 5, '#FBEBB8') +
        rep(4, (i) => circle(-42 + i * 28, -12, 13, '#7A3B2A') + circle(-42 + i * 28, -12, 9, '#F2A31B') + circle(-42 + i * 28, -12, 3, '#7A3B2A') + line(`M${-51 + i * 28} -12 h18 M${-42 + i * 28} -21 v18`, '#7A3B2A', 2)));
  return scene(
    'puri',
    '#6FC3E8',
    '#FFF0C9',
    sun(560, 60, 26) + cloud(90, 34, 1.2) + cloud(380, 24, 0.9) + birds(250, 60) +
      rect(0, 168, 680, 50, '#3E93B8') + ripples('#CDEBF5', [[30, 182, 70], [180, 192, 50], [420, 180, 60], [590, 190, 50]]) +
      line('M0 214 q28 -14 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0', '#FFFFFF', 7, 0.9) +
      rect(0, 214, 680, 66, '#F0D29A') + path('M0 236 C160 224 380 250 680 230 V280 H0 Z', '#E5C184') +
      chariot(170, 254, 0.98, '#C8402F', '#F7C948') + chariot(330, 260, 1.12, '#C8402F', '#2E5FA8') + chariot(496, 254, 0.98, '#C8402F', '#2B2B38') +
      rep(8, (i) => at(76 + i * 66, 272 - (i % 2) * 4, 0.62, path('M-12 0 C-12 -30 12 -30 12 0 Z', ['#F2A31B', '#6A3FA0', '#2E7D4F'][i % 3]) + circle(0, -34, 8, ['#8F5B3A', '#6E4327'][i % 2]))) +
      at(622, 262, 1.1, path('M-18 0 C-22 -14 -10 -26 4 -24 C16 -22 22 -10 14 0 Z', '#FFF7EA') + line('M-8 -4 C-10 -14 2 -18 8 -10', '#E3B79A', 3) + path('M14 0 L30 -5 L14 -12 Z', '#F6DCC4')),
  );
})();

const mahabalipuram = (() => {
  // The shore temple: two stepped stone pyramids.
  const stepped = (x: number, y: number, n: number, w: number, a: string, b: string) =>
    rect(x - w / 2, y - 40, w, 40, a) + rect(x, y - 40, w / 2, 40, b) + path(`M${x - 9} ${y} V${y - 20} C${x - 9} ${y - 31} ${x + 9} ${y - 31} ${x + 9} ${y - 20} V${y} Z`, '#5B4A40') +
    rep(n, (i) => { const u = w * (1 - (i + 0.6) / (n + 0.8)); const v = y - 40 - (i + 1) * 17; return rect(x - u / 2, v, u, 18, a) + rect(x, v, u / 2, 18, b) + rect(x - u / 2 - 4, v + 12, u + 8, 6, '#8D7A68', 2); }) +
    path(`M${x - 11} ${y - 40 - n * 17} C${x - 14} ${y - 62 - n * 17} ${x + 14} ${y - 62 - n * 17} ${x + 11} ${y - 40 - n * 17} Z`, '#8D7A68') + line(`M${x} ${y - 56 - n * 17} v-12`, '#8D7A68', 4);
  return scene(
    'mahabalipuram',
    '#F2B48C',
    '#FFF1D0',
    sun(110, 92, 28) + cloud(480, 34, 1.2, '#FFFFFF', 0.6) + birds(200, 60) +
      rect(0, 178, 680, 40, '#4E93A8') + ripples('#D3EBF0', [[20, 190, 70], [170, 200, 60], [540, 192, 90]]) + path('M70 178 H150 L176 218 H44 Z', '#FFE2B0', 0.45) +
      path('M0 214 C160 200 420 206 680 210 V280 H0 Z', '#E8C48E') +
      stepped(330, 226, 6, 128, '#B8A48D', '#9D8973') + stepped(440, 226, 4, 90, '#C4B29B', '#A8947D') +
      rect(236, 212, 34, 16, '#A8947D') + rect(496, 210, 40, 18, '#A8947D') +
      // A sculptor at work on a stone elephant.
      at(590, 250, 0.9, path('M-46 0 V-30 C-50 -56 -10 -62 12 -52 C22 -60 44 -52 42 -34 C42 -20 46 -8 38 -2 L32 -6 C36 -16 30 -24 26 -26 V0 H10 V-16 H-22 V0 Z', '#A39584') + circle(30, -40, 3, '#5B4A40') + path('M8 -50 C22 -50 24 -30 14 -26 C4 -28 4 -44 8 -50 Z', '#8D7F6F')) +
      at(520, 256, 0.95, path('M-13 0 C-13 -32 13 -32 13 0 Z', '#FFFFFF') + circle(0, -37, 8, '#8F5B3A') + path('M-9 -39 C-8 -50 8 -50 9 -39 Z', '#C8402F') + line('M8 -22 L28 -30', '#8F5B3A', 5) + line('M26 -38 L32 -24', '#5B4A40', 4)) +
      palm(66, 262, 0.95, '#4E8F5A') + palm(140, 256, 0.7, '#3F7F4E') + rep(5, (i) => circle(220 + i * 34, 262 + (i % 2) * 6, 5 + (i % 3) * 2, '#B8A48D')),
  );
})();

const goa = (() => {
  const house = (x: number, y: number, w: number, wall: string, door: string) =>
    rect(x, y - 54, w, 54, wall) + path(`M${x - 10} ${y - 52} L${x + w / 2} ${y - 92} L${x + w + 10} ${y - 52} Z`, '#C8553A') + line(`M${x + 6} ${y - 58} H${x + w - 6} M${x + 22} ${y - 70} H${x + w - 22}`, '#A53F2B', 3) +
    rect(x, y - 54, w, 5, '#FFFFFF') + rect(x + w / 2 - 9, y - 32, 18, 32, door, 3) + rep(2, (i) => rect(x + 9 + i * (w - 36), y - 36, 18, 18, '#FFFFFF', 3) + rect(x + 12 + i * (w - 36), y - 33, 12, 12, '#7FB8D6', 2));
  return scene(
    'goa',
    '#7FD0E6',
    '#FFF3D2',
    sun(470, 56, 26) + cloud(130, 30, 1.1) + cloud(330, 40, 0.9) + birds(560, 60) +
      rect(0, 176, 680, 104, '#2FA0A8') + ripples('#D2F1F0', [[40, 194, 60], [330, 190, 80], [520, 204, 70], [470, 232, 60]]) +
      path('M0 150 C60 128 130 134 190 158 V196 H0 Z', '#5B9C5C') + path('M690 156 C640 140 600 150 560 176 V190 H690 Z', '#6FB06A') +
      path('M0 206 C140 190 300 204 420 226 C520 244 600 250 680 246 V280 H0 Z', '#F4DDAA') +
      house(70, 222, 96, '#F7C948', '#2E5FA8') + house(196, 228, 90, '#F3F0E6', '#2E7D4F') + house(312, 238, 86, '#E58A8A', '#6A3FA0') +
      palm(48, 240, 1.05, '#3F8F5A') + palm(184, 246, 0.95, '#4E9F64') + palm(424, 254, 1, '#3F8F5A') +
      // A coconut seller's table.
      at(520, 264, 1, rect(-38, -24, 76, 6, '#8A5A34', 2) + line('M-32 -18 V0 M32 -18 V0', '#8A5A34', 5) + rep(5, (i) => circle(-26 + i * 13, -31, 8, i % 2 ? '#4E8F4A' : '#6FAE5A')) + circle(-13, -43, 8, '#6FAE5A') + circle(2, -43, 8, '#4E8F4A') + line('M4 -50 L10 -62', '#C8402F', 3)) +
      umbrella(520, 236, '#C8402F', '#FFFFFF') + line('M520 236 V210', '#7A4E32', 3) +
      at(604, 214, 0.62, path('M0 -104 L46 -22 H0 Z', '#FFFFFF') + path('M-4 -92 L-36 -22 H-4 Z', '#F2A31B') + line('M0 -108 V-14', '#7A4E32', 4) + path('M-56 -16 H60 C52 6 34 12 0 12 C-34 12 -48 6 -56 -16 Z', '#C8402F')),
  );
})();

const ajanta = (() => {
  // A carved cave front: pillars under a horseshoe window.
  const cave = (x: number, y: number, k: number) =>
    at(x, y, k, rect(-52, -92, 104, 92, '#8F6A50', 4) + path('M-24 -58 C-34 -86 -10 -96 0 -104 C10 -96 34 -86 24 -58 Z', '#B58A68') + path('M-15 -58 C-22 -78 -6 -84 0 -90 C6 -84 22 -78 15 -58 Z', '#3B2620') + rect(-46, -54, 92, 7, '#B58A68', 2) + rect(-44, -47, 88, 47, '#3B2620') +
      rep(4, (i) => rect(-40 + i * 24, -47, 8, 47, '#C29A78') + rect(-43 + i * 24, -47, 14, 6, '#D6B090', 2) + rect(-43 + i * 24, -6, 14, 6, '#D6B090', 2)) + path('M-4 0 V-24 C-4 -32 4 -32 4 -24 V0 Z', '#F2A31B', 0.85));
  return scene(
    'ajanta',
    '#A9D8E8',
    '#FBEFCF',
    sun(120, 48, 22) + cloud(260, 24, 1) + birds(520, 40) +
      path('M0 92 C80 66 180 60 300 70 C420 52 560 60 680 88 V240 H0 Z', '#B98A64') + path('M0 92 C80 66 180 60 300 70 C420 52 560 60 680 88 V104 C560 78 420 72 300 88 C180 80 80 84 0 108 Z', '#6FA657') +
      line('M0 132 C160 112 320 124 460 108 C560 104 620 112 680 122 M0 206 C160 212 460 204 680 210', '#9C7050', 5, 0.7) +
      cave(96, 206, 0.8) + cave(212, 206, 0.95) + cave(340, 208, 1.12) + cave(468, 206, 0.95) + cave(584, 206, 0.8) +
      path('M0 206 H680 V220 H0 Z', '#D2A77F') + rep(17, (i) => rect(i * 42, 214, 5, 14, '#A97C58')) + line('M0 215 H680', '#A97C58', 4) +
      path('M0 230 C140 222 300 236 420 230 C540 224 620 232 680 228 V280 H0 Z', '#5B9C4C') + path('M0 262 C120 240 260 252 360 258 C480 264 580 246 680 258 V280 H0 Z', '#5AA6C4') + ripples('#D6EEF5', [[70, 266, 60], [330, 270, 80], [560, 266, 60]]) +
      rep(6, (i) => circle([30, 60, 150, 520, 610, 650][i], [240, 248, 242, 244, 250, 240][i], 16, i % 2 ? '#3F7F43' : '#4C9150')) +
      // Bright paintings travellers come to see.
      at(278, 254, 0.8, path('M-12 0 C-12 -30 12 -30 12 0 Z', '#C8402F') + circle(0, -34, 8, '#8F5B3A')) + at(306, 256, 0.8, path('M-12 0 C-12 -30 12 -30 12 0 Z', '#2E5FA8') + circle(0, -34, 8, '#6E4327')),
  );
})();

const jaisalmer = (() => {
  const gold = '#E3B25E';
  const shade = '#C48F42';
  const bastion = (x: number, y: number, h: number) => path(`M${x - 24} ${y} L${x - 19} ${y - h} H${x + 19} L${x + 24} ${y} Z`, gold) + path(`M${x + 3} ${y} V${y - h} H${x + 19} L${x + 24} ${y} Z`, shade) + rep(4, (i) => rect(x - 19 + i * 10.4, y - h - 8, 7, 9, gold, 2)) + rect(x - 21, y - h, 42, 5, shade, 2);
  return scene(
    'jaisalmer',
    '#F0935A',
    '#FFE9B8',
    sun(136, 88, 32) + birds(236, 64) + cloud(540, 28, 1.1, '#FFFFFF', 0.45) +
      path('M190 206 C260 150 330 134 430 134 C540 134 610 160 690 200 V240 H190 Z', '#CF9A50') +
      // The golden fort on its hill.
      rect(300, 84, 52, 62, '#D9A552') + rect(366, 70, 60, 76, '#E8BC6C') + rect(440, 82, 64, 62, '#D9A552') + rect(520, 94, 46, 52, '#E8BC6C') + tower(396, 74, 0.36, '#F0CB82', '#C48F42') + tower(472, 84, 0.34, '#F0CB82', '#C48F42') +
      rep(3, (i) => rep(3, (j) => rect(374 + i * 18, 82 + j * 18, 8, 11, '#8E5A24', 4))) + rep(3, (i) => rect(448 + i * 18, 96, 8, 11, '#8E5A24', 4)) + rep(2, (i) => rect(308 + i * 20, 98, 8, 11, '#8E5A24', 4)) +
      rect(262, 140, 346, 40, gold) + line('M262 158 H608', shade, 3) + rep(6, (i) => bastion(272 + i * 66, 186, 54)) +
      path('M0 214 C120 180 250 214 360 210 C480 206 580 186 680 212 V280 H0 Z', '#EFC77E') + path('M0 250 C160 214 320 262 460 244 C560 232 620 240 680 250 V280 H0 Z', '#E0AE60') + line('M60 262 C150 242 240 262 320 264 M420 262 C500 250 580 254 640 264', '#C9954A', 3, 0.6) +
      at(118, 246, 0.8, camel) + at(232, 254, 0.8, camel),
  );
})();

const delhi = (() => {
  // An archway, a tall fluted tower, and a busy market street.
  const stall = (x: number, y: number, a: string, b: string, goods: string[]) =>
    rect(x, y - 24, 84, 24, '#A9673F', 2) + line(`M${x + 4} ${y - 24} V${y - 62} M${x + 80} ${y - 24} V${y - 62}`, '#7A4E32', 4) + rep(6, (i) => path(`M${x - 6 + i * 16} ${y - 76} h16 v14 q-8 9 -16 0 Z`, i % 2 ? '#FFFFFF' : a)) + rect(x - 6, y - 80, 96, 6, b, 2) +
    rep(6, (i) => circle(x + 10 + i * 13, y - 29, 7, goods[i % goods.length]));
  return scene(
    'delhi',
    '#A6CBE8',
    '#FCE9D0',
    sun(92, 70, 24) + cloud(210, 34, 1) + cloud(560, 26, 1.1) + kite(170, 96, 0.8, '#6A3FA0', '#F7C948') + kite(620, 96, 0.7, '#C8402F', '#F2A31B') +
      rep(14, (i) => circle(i * 52, 204, 28, i % 2 ? '#6BA85E' : '#5B9651')) +
      rect(256, 78, 168, 132, '#E3BE8A') + rect(340, 78, 84, 132, '#D4AB74') + rect(244, 66, 192, 14, '#EFD0A2', 2) + rect(268, 50, 144, 16, '#D4AB74', 2) + rect(290, 38, 100, 12, '#EFD0A2', 2) + path('M302 210 V142 C302 92 378 92 378 142 V210 Z', '#BFDCEB') + line('M302 210 V142 C302 92 378 92 378 142 V210', '#C2955C', 5) + rect(266, 96, 24, 8, '#C2955C', 2) + rect(390, 96, 24, 8, '#C2955C', 2) +
      path('M520 212 L528 52 H552 L560 212 Z', '#C8674A') + path('M542 212 V52 H552 L560 212 Z', '#A94F38') + line('M532 210 L535 54 M548 210 L545 54', '#8E3F2C', 2, 0.7) + rep(4, (i) => rect(518 + i * 2, 168 - i * 38, 44 - i * 4, 7, '#EBC49B', 2)) + path('M530 52 C530 40 550 40 550 52 Z', '#EBC49B') +
      rect(0, 212, 680, 68, '#D8C0A0') + rect(0, 212, 680, 6, '#C2A582') +
      stall(52, 256, '#C8402F', '#8E2B20', ['#F2A31B', '#C8402F', '#6FAE5A']) + stall(172, 262, '#2E7D4F', '#1F5A38', ['#6A3FA0', '#F7C948']) + stall(436, 262, '#2E5FA8', '#1F4680', ['#E58A8A', '#F2A31B', '#7FB8D6']) + stall(560, 256, '#F2A31B', '#B9762A', ['#C8402F', '#FFF3DC']) +
      at(340, 266, 0.95, path('M-42 -6 V-34 C-42 -48 -30 -52 -14 -52 H22 C36 -52 42 -34 44 -20 V-6 Z', '#2E7D4F') + path('M-42 -34 C-42 -48 -30 -52 -14 -52 H22 C32 -52 37 -44 40 -34 Z', '#F7C948') + rect(-30, -34, 26, 16, '#DDF0F8', 3) + path('M6 -34 H34 L38 -18 H6 Z', '#DDF0F8') + circle(-26, -4, 8, '#2B2B38') + circle(28, -4, 8, '#2B2B38') + circle(-26, -4, 3, '#C9CBD8') + circle(28, -4, 3, '#C9CBD8')),
  );
})();

const ladakh = (() => {
  const chorten = (x: number, y: number, k: number) => at(x, y, k, rect(-24, -14, 48, 14, '#F4EFE6', 2) + rect(-18, -26, 36, 12, '#E3DACB', 2) + path('M-16 -26 C-24 -54 24 -54 16 -26 Z', '#FFFFFF') + path('M-6 -46 L0 -80 L6 -46 Z', '#D9973A') + circle(0, -82, 4, '#F7C948'));
  const flags = (x1: number, y1: number, x2: number, y2: number, n: number) => {
    const c = ['#2E5FA8', '#FFFFFF', '#C8402F', '#2E7D4F', '#F7C948'];
    const p = (u: number) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + 60 * u * (1 - u)];
    return line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 30} ${x2} ${y2}`, '#7A6A5A', 2) + rep(n, (i) => { const [x, y] = p((i + 0.6) / (n + 0.2)); return rect(Math.round(x) - 6, Math.round(y), 12, 13, c[i % 5]); });
  };
  return scene(
    'ladakh',
    '#2F7FC4',
    '#D6EEF8',
    sun(580, 48, 22) + cloud(80, 40, 1, '#FFFFFF', 0.9) + cloud(430, 26, 0.8, '#FFFFFF', 0.9) +
      path('M0 176 L70 104 L120 140 L210 58 L290 136 L350 92 L430 150 L520 74 L600 136 L680 96 V210 H0 Z', '#A48F86') + path('M210 58 L176 90 L196 100 L212 88 L226 102 L246 94 Z M520 74 L490 100 L508 108 L522 96 L536 108 L554 101 Z M350 92 L330 106 L346 112 L356 104 L370 108 Z M70 104 L52 122 L68 126 L80 118 L90 120 Z', '#FFFFFF') + path('M210 58 L290 136 L350 92 L430 150 V190 H250 Z M520 74 L600 136 L680 96 V190 H560 Z', '#8D7870', 0.55) +
      path('M0 196 C120 170 240 186 340 182 C460 178 580 168 680 186 V230 H0 Z', '#C4A98C') +
      // A monastery stepped up a hill.
      path('M66 214 C96 150 150 120 196 122 C240 124 276 170 300 214 Z', '#B3977C') + rect(108, 172, 60, 30, '#FBF6EC') + rect(168, 158, 62, 44, '#FFFFFF') + rect(140, 138, 56, 34, '#F4EFE6') + rect(158, 114, 46, 28, '#C8553A') + rect(154, 110, 54, 6, '#7A3B2A', 2) + rect(136, 134, 64, 5, '#7A3B2A', 2) + rect(104, 168, 66, 5, '#7A3B2A', 2) + rect(166, 154, 68, 5, '#7A3B2A', 2) +
      rep(3, (i) => rect(176 + i * 18, 170, 9, 12, '#5B3420', 2)) + rep(3, (i) => rect(114 + i * 18, 180, 9, 11, '#5B3420', 2)) + rep(3, (i) => rect(147 + i * 16, 148, 8, 11, '#5B3420', 2)) + rep(2, (i) => rect(166 + i * 18, 121, 9, 12, '#5B3420', 2)) +
      path('M0 214 C180 202 420 210 680 206 V280 H0 Z', '#2F8FB4') + path('M0 214 C180 202 420 210 680 206 V222 C420 224 180 218 0 228 Z', '#6CC0D4') + ripples('#D9F0F6', [[80, 244, 60], [250, 236, 80], [420, 250, 60]]) +
      path('M680 236 C560 232 470 248 400 280 H680 Z', '#D3BB98') + chorten(560, 266, 0.95) + chorten(618, 270, 0.72) + flags(330, 118, 560, 190, 11) +
      at(486, 272, 0.8, path('M-40 -2 V-30 C-44 -52 -16 -58 4 -52 C22 -58 44 -48 42 -28 C40 -16 30 -16 26 -20 V-2 H16 V-12 H-22 V-2 Z', '#3B2A26') + path('M-40 -30 C-44 -8 -30 -10 -22 -10 H16 C24 -12 28 -18 26 -26 Z', '#54403A') + line('M22 -50 C20 -62 26 -66 30 -68 M36 -48 C42 -58 46 -58 50 -62', '#EADFC8', 4) + circle(34, -36, 2.4, '#FFFFFF')),
  );
})();

const shimla = (() => {
  const pine = (x: number, y: number, k: number, c: string) => at(x, y, k, rect(-4, -14, 8, 16, '#6B4A32') + path('M0 -96 L18 -62 H10 L26 -38 H14 L32 -12 H-32 L-14 -38 H-26 L-10 -62 H-18 Z', c) + path('M0 -96 L18 -62 H10 L26 -38 H14 L32 -12 H0 Z', '#1F4A35', 0.25));
  const carriage = (x: number, y: number, a: string) => rect(x, y - 30, 66, 26, a, 4) + rect(x, y - 34, 66, 6, '#F4E7CE', 2) + rect(x, y - 12, 66, 4, '#F7C948') + rep(3, (i) => rect(x + 7 + i * 19, y - 26, 13, 12, '#FBEBB8', 2)) + rep(2, (i) => circle(x + 15 + i * 36, y - 2, 5, '#2B2B38'));
  return scene(
    'shimla',
    '#9CCBE6',
    '#F3F3E2',
    sun(90, 60, 22) + cloud(170, 34, 1.1) + cloud(500, 26, 1) + birds(330, 56) +
      path('M0 150 L110 84 L190 128 L300 66 L420 132 L540 76 L680 134 V220 H0 Z', '#A9BDD0') + path('M300 66 L272 82 L294 90 L306 82 L322 92 L332 84 Z M540 76 L514 90 L534 96 L546 90 L562 96 L572 90 Z M110 84 L88 98 L106 102 L118 96 L134 98 Z', '#FFFFFF') +
      path('M0 176 C120 140 220 150 320 168 C440 140 560 136 680 164 V280 H0 Z', '#5E9A6B') +
      rep(4, (i) => at(110 + i * 44, 158 + (i % 2) * 7, 0.72, rect(-20, -26, 40, 26, ['#F4E7CE', '#E9C4A0', '#FFFFFF', '#F4E7CE'][i]) + path('M-26 -24 L0 -46 L26 -24 Z', ['#C8402F', '#2E7D4F', '#C8402F', '#2E5FA8'][i]) + rect(-12, -18, 9, 9, '#6D7FA0', 1) + rect(4, -18, 9, 9, '#6D7FA0', 1))) +
      pine(40, 188, 0.7, '#2F6B48') + pine(612, 176, 0.75, '#2F6B48') + pine(652, 184, 0.65, '#3C7A54') + pine(330, 180, 0.6, '#3C7A54') +
      // The toy train crossing a stone viaduct.
      rect(96, 206, 584, 74, '#D3B48F') + rep(9, (i) => path(`M${108 + i * 64} 280 V244 C${108 + i * 64} 216 ${152 + i * 64} 216 ${152 + i * 64} 244 V280 Z`, '#4C8558') + line(`M${108 + i * 64} 280 V244 C${108 + i * 64} 216 ${152 + i * 64} 216 ${152 + i * 64} 244 V280`, '#B08E68', 4)) + rect(96, 202, 584, 7, '#B08E68') +
      path('M0 280 V170 C50 160 110 176 128 214 L134 280 Z', '#4C8558') + path('M62 280 V210 C62 166 118 166 118 210 V212 H96 V280 Z', '#B08E68') + path('M70 280 V212 C70 176 110 176 110 208 V280 Z', '#2B2B38') +
      carriage(196, 202, '#C8402F') + carriage(268, 202, '#C8402F') + carriage(340, 202, '#C8402F') + rect(188, 192, 224, 4, '#2B2B38') +
      at(414, 202, 1, rect(0, -36, 28, 32, '#1F5A38', 3) + rect(-3, -41, 34, 6, '#F4E7CE', 2) + rect(6, -31, 16, 12, '#FBEBB8', 2) + rect(26, -26, 36, 20, '#2E7D4F', 5) + rect(48, -38, 8, 14, '#2B2B38') + rep(3, (i) => circle(10 + i * 20, -3, 6, '#2B2B38')) + path('M60 -6 L72 -6 L62 -14 Z', '#C8402F')) + circle(470, 152, 8, '#FFFFFF', 0.85) + circle(456, 138, 11, '#FFFFFF', 0.75) + circle(436, 124, 14, '#FFFFFF', 0.6) +
      pine(560, 280, 0.8, '#2F6B48') + pine(624, 284, 1, '#3C7A54') + pine(24, 284, 0.9, '#2F6B48'),
  );
})();

const meghalaya = (() => {
  const tree = (x: number, y: number, k: number) => at(x, y, k, path('M-20 0 C-12 -40 -14 -90 -12 -140 H14 C14 -90 14 -40 24 0 Z', '#6B4A32') + line('M-8 0 C-4 -40 -6 -90 -4 -136 M10 0 C6 -50 6 -90 6 -136', '#54382A', 3));
  return scene(
    'meghalaya',
    '#A8CFC6',
    '#E9F3DC',
    cloud(80, 26, 1.4, '#FFFFFF', 0.85) + cloud(330, 18, 1.5, '#FFFFFF', 0.85) + cloud(540, 30, 1.3, '#FFFFFF', 0.85) +
      path('M0 130 C120 92 240 104 340 96 C460 86 580 100 680 122 V230 H0 Z', '#7FB59A') + path('M0 160 C130 128 250 146 340 150 C440 144 560 126 680 158 V240 H0 Z', '#4E9268') +
      // A waterfall behind the bridge.
      path('M318 106 H362 L370 216 H310 Z', '#EAF7F9') + line('M328 112 L324 210 M342 112 V212 M354 112 L358 208', '#B5DCE4', 3) +
      path('M0 196 C80 190 170 200 214 236 L240 280 H0 Z', '#3C7A4C') + path('M680 190 C600 188 510 200 466 236 L440 280 H680 Z', '#3C7A4C') + path('M214 236 C290 216 390 216 466 236 L450 280 H230 Z', '#4F9EB0') + ripples('#D9F0F3', [[280, 246, 50], [360, 262, 60], [270, 270, 40]]) +
      tree(128, 216, 1.15) + tree(552, 214, 1.15) +
      // Living roots, woven into a bridge.
      line('M128 178 C220 214 460 214 552 178', '#7A5638', 11) + line('M128 186 C220 228 460 228 552 186', '#5F4029', 7) + line('M128 136 C230 184 450 184 552 136', '#7A5638', 6) + line('M126 148 C230 196 450 196 554 148', '#5F4029', 4) +
      rep(12, (i) => { const x = 164 + i * 32; const u = (x - 340) / 212; const top = 172 - 34 * u * u; const low = 206 - 24 * u * u; return line(`M${x} ${top.toFixed(0)} L${x + (i % 2 ? 9 : -9)} ${low.toFixed(0)}`, '#7A5638', 4); }) + line('M128 180 C108 200 92 214 78 232 M132 184 C128 206 122 222 118 240 M552 180 C572 200 588 214 602 232 M548 184 C552 206 558 222 562 240', '#7A5638', 7) +
      [[70, 66, 40], [120, 44, 46], [180, 62, 38], [36, 92, 30], [510, 60, 38], [560, 42, 46], [616, 64, 40], [650, 92, 28]].map(([x, y, r], i) => circle(x, y, r, i % 2 ? '#3F8553' : '#4E9A60')).join('') +
      at(320, 206, 0.72, path('M-12 0 C-12 -30 12 -30 12 0 Z', '#C8402F') + circle(0, -34, 8, '#8F5B3A')) + umbrella(320, 182, '#F7C948', '#FFFFFF') +
      rep(16, (i) => line(`M${(i * 91 + 20) % 680} ${70 + ((i * 47) % 120)} l-5 14`, '#FFFFFF', 2, 0.6)) + rep(6, (i) => path(`M${[40, 90, 170, 500, 590, 640][i]} 280 q-16 -22 -26 -18 q16 2 26 18 q0 -26 8 -30 q4 14 -8 30 q14 -20 28 -16 q-16 4 -28 16`, '#6FB56A')),
  );
})();

const narmada = (() => {
  const crocodile =
    path('M-112 4 C-84 -8 -60 -22 -28 -24 C4 -28 30 -26 46 -20 C56 -30 68 -30 74 -22 C96 -20 126 -14 140 -6 C142 0 138 4 132 4 Z', '#4E8A4A') + path('M44 4 C64 -2 110 -4 140 -4 C142 0 138 4 132 4 Z', '#D9E6B8') + rep(7, (i) => path(`M${-86 + i * 18} ${-10 - Math.min(i, 3) * 4} l8 -9 l8 7 Z`, '#3B6E3A')) +
    circle(62, -24, 5, '#FFFFFF') + circle(63, -24, 2.4, '#23213A') + circle(132, -9, 2, '#23213A') + rep(5, (i) => path(`M${84 + i * 10} -4 l4 6 l4 -6 Z`, '#FFFFFF'));
  const monkey =
    line('M-12 -8 C-34 -8 -36 -34 -24 -42', '#8A5A34', 5) + path('M-16 0 C-20 -30 -8 -40 0 -40 C10 -40 20 -28 16 0 Z', '#A46C40') + path('M-8 -2 C-10 -20 -4 -28 2 -28 C8 -28 12 -18 9 -2 Z', '#E9C4A0') + circle(-15, -52, 6, '#A46C40') + circle(17, -52, 6, '#A46C40') + circle(1, -52, 15, '#A46C40') + `<ellipse cx="2" cy="-48" rx="11" ry="10" fill="#E9C4A0"/>` + circle(-3, -52, 2, '#23213A') + circle(7, -52, 2, '#23213A') + line('M-3 -44 Q2 -40 8 -44', '#8A4B28', 2) + line('M12 -28 L28 -40', '#A46C40', 6);
  return scene(
    'narmada',
    '#8FD0E0',
    '#FDF3CE',
    sun(520, 58, 26) + cloud(330, 30, 1.1) + cloud(590, 100, 0.7, '#FFFFFF', 0.6) + birds(410, 84) +
      path('M0 176 C120 150 240 164 340 158 C470 150 580 154 680 168 V206 H0 Z', '#8FBF8A') +
      // Pale marble cliffs along the river.
      path('M470 196 L486 126 L520 118 L540 142 L572 108 L606 120 L626 146 L656 132 L690 140 V214 H470 Z', '#EDE6DC') + path('M520 118 L528 196 H500 L508 140 Z M572 108 L584 196 H604 L606 120 Z M656 132 L650 196 H690 V140 Z', '#D3C8BA') +
      rect(0, 194, 680, 86, '#3F98A8') + ripples('#D3EEF0', [[250, 212, 60], [380, 222, 50], [560, 226, 70], [230, 270, 60], [560, 268, 60]]) + path('M486 214 H640 L620 236 H500 Z', '#FFFFFF', 0.18) +
      path('M0 206 C70 200 150 210 196 236 C214 250 200 270 176 280 H0 Z', '#7FAE55') + path('M0 206 C70 200 150 210 196 236 C160 226 70 220 0 224 Z', '#94C267') +
      // The fruit tree.
      path('M72 226 C86 180 78 140 74 100 H104 C104 140 104 186 122 226 Z', '#7A5638') + line('M96 130 C130 118 170 116 214 124', '#7A5638', 10) +
      [[40, 70, 44], [92, 46, 50], [146, 62, 44], [74, 98, 40], [130, 98, 36], [196, 104, 28]].map(([x, y, r], i) => circle(x, y, r, i % 2 ? '#3F8553' : '#4E9A60')).join('') +
      [[46, 88], [74, 60], [112, 78], [150, 84], [128, 44], [96, 112], [196, 116], [170, 62]].map(([x, y]) => circle(x, y, 6, '#6A2F6E') + circle(x - 2, y - 2, 1.8, '#C79ACB')).join('') +
      at(356, 256, 1.15, crocodile) + at(344, 230, 0.92, monkey),
  );
})();

export const SCENES: Record<PlaceId, string> = {
  varanasi, jaipur, kutch, srinagar, punjab, hampi, konark, kaziranga, kerala, kanyakumari,
  madurai, mysuru, hyderabad, mumbai, ujjain, rishikesh, nalanda, darjeeling, kolkata, sundarbans,
  puri, mahabalipuram, goa, ajanta, jaisalmer, delhi, ladakh, shimla, meghalaya, narmada,
};
