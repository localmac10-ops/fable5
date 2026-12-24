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
  | 'narmada'
  | 'santiniketan'
  | 'amritsar'
  | 'thanjavur'
  | 'lucknow'
  | 'agra'
  | 'sriharikota'
  | 'flowervalley'
  | 'tawang'
  | 'udaipur'
  | 'chilika'
  | 'sanchi'
  | 'gangtok'
  | 'kanchipuram'
  | 'prayagraj'
  | 'pune'
  | 'gir'
  | 'chitrakoot'
  | 'rameswaram'
  | 'bithoor'
  | 'kurukshetra'
  | 'bharatpur'
  | 'gwalior'
  | 'almora'
  | 'nilgiri'
  | 'surat'
  | 'loktak'
  | 'nashik'
  | 'bhopal'
  | 'madhubani'
  | 'bhimbetka'
  | 'sambhar'
  | 'vijayapura'
  | 'patna'
  | 'rajgir'
  | 'paithan'
  | 'ramtek'
  | 'kotdwar'
  | 'thrissur'
  | 'nainital'
  | 'spiti';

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

const santiniketan = (() => {
  const sitter = (x: number, y: number, k: number, c: string, d: string) => at(x, y, k, path('M-14 0 C-16 -8 -8 -10 -7 -24 C-6 -32 6 -32 7 -24 C8 -10 16 -8 14 0 Z', c) + path('M-18 2 C-10 -8 10 -8 18 2 C10 6 -10 6 -18 2 Z', d) + circle(0, -38, 7.5, '#B9794F') + path('M-8 -38 C-9 -50 9 -50 8 -38 C4 -43 -4 -43 -8 -38 Z', '#2B2130'));
  return scene(
    'santiniketan',
    '#A9DAD6',
    '#FFF1C6',
    sun(560, 58, 24) + cloud(400, 30, 1) + birds(470, 96) +
      path('M0 170 C140 150 260 160 380 154 C500 148 600 156 680 150 V214 H0 Z', '#8DBB6F') + rep(9, (i) => circle(392 + i * 36, 158 - (i % 3) * 6, 20, i % 2 ? '#5F9E5A' : '#6FAE66')) +
      // A mud house with a thatched roof.
      rect(474, 146, 124, 56, '#D9925E') + rect(474, 188, 124, 14, '#8E4A2E') + path('M452 152 C478 112 498 100 536 98 C574 100 594 112 620 152 C570 142 502 142 452 152 Z', '#C79A54') + line('M480 142 C490 122 506 108 524 102 M592 142 C582 122 566 108 548 102 M536 98 V142', '#A57A3A', 3) + path('M524 202 V172 C524 160 548 160 548 172 V202 Z', '#5B3420') + rect(486, 162, 22, 18, '#5B3420', 2) + rect(564, 162, 22, 18, '#5B3420', 2) + line('M480 194 q6 -6 12 0 q6 6 12 0 M556 194 q6 -6 12 0 q6 6 12 0', '#FBEBD3', 2) +
      path('M0 200 C160 190 420 198 680 194 V280 H0 Z', '#CF7B4C') + path('M300 280 C340 246 420 222 536 202 H556 C470 226 420 250 410 280 Z', '#E39B69') +
      // The big tree, its swing and a class in the shade.
      path('M150 236 C166 196 164 150 156 104 H204 C198 150 200 200 222 236 Z', '#7A5638') + line('M176 128 C120 104 90 100 60 104 M188 128 C240 104 290 96 332 104', '#7A5638', 12) +
      line('M286 104 L280 196 M318 104 L324 196', '#F4E7CE', 2.6) + rect(272, 194, 60, 6, '#8A4B2A', 2) +
      [[40, 84, 40], [90, 54, 48], [150, 36, 50], [214, 38, 50], [276, 56, 46], [330, 82, 38], [120, 88, 40], [190, 80, 46], [250, 90, 34]].map(([x, y, r], i) => circle(x, y, r, i % 2 ? '#3F8553' : '#4E9A60')).join('') + rep(12, (i) => circle(40 + i * 26, 52 + ((i * 41) % 54), 4, '#F7E39A')) +
      sitter(70, 262, 0.95, '#F2A31B', '#D9822B') + sitter(118, 270, 0.95, '#FFFFFF', '#C9D3E8') + sitter(170, 272, 0.95, '#F2A31B', '#D9822B') + sitter(222, 268, 0.95, '#FFFFFF', '#C9D3E8') + sitter(266, 256, 0.95, '#C8402F', '#8E2B20') +
      palm(640, 232, 0.8, '#4E8F5A'),
  );
})();

const amritsar = (() => {
  const gold = '#F2BC3D';
  const deep = '#CF9222';
  const dome = (x: number, y: number, r: number) => path(`M${x - r} ${y} C${x - r * 1.3} ${y - r * 0.9} ${x - r * 0.5} ${y - r * 1.3} ${x} ${y - r * 1.7} C${x + r * 0.5} ${y - r * 1.3} ${x + r * 1.3} ${y - r * 0.9} ${x + r} ${y} Z`, gold) + path(`M${x} ${y} V${y - r * 1.7} C${x + r * 0.5} ${y - r * 1.3} ${x + r * 1.3} ${y - r * 0.9} ${x + r} ${y} Z`, deep, 0.6) + line(`M${x} ${y - r * 1.6} v${-r * 0.55}`, deep, 2.4);
  const arch = (x: number, y: number, w: number, h: number, c: string) => path(`M${x} ${y} V${y - h * 0.6} C${x} ${y - h} ${x + w} ${y - h} ${x + w} ${y - h * 0.6} V${y} Z`, c);
  return scene(
    'amritsar',
    '#5E9CD0',
    '#FCEBCB',
    sun(120, 64, 22) + cloud(210, 38, 1) + cloud(520, 28, 1.1) + birds(462, 92) +
      // White arcades around the pool.
      rect(0, 144, 680, 44, '#F7F1E6') + rect(0, 138, 680, 7, '#E0D4C0') + rep(22, (i) => arch(8 + i * 31, 188, 18, 32, '#C4B6A6')) + rect(68, 92, 44, 96, '#F7F1E6') + arch(80, 188, 20, 44, '#B4A392') + rep(3, (i) => dome(76 + i * 14, 92, 6)) + rect(574, 100, 38, 88, '#F7F1E6') + arch(584, 188, 18, 40, '#B4A392') + rep(3, (i) => dome(582 + i * 11, 100, 5)) +
      rect(0, 186, 680, 94, '#3E86B4') + path('M0 186 H680 V198 C520 206 360 196 200 204 C120 208 50 200 0 204 Z', '#2F6E9C', 0.5) +
      path('M262 212 H418 L404 270 H276 Z', '#F7CF63', 0.4) + path('M418 208 H680 V218 H418 Z', '#F4E9D6', 0.35) +
      // The causeway and the golden temple.
      rect(414, 194, 266, 13, '#F7F1E6') + rect(414, 204, 266, 5, '#CDBFA9') + rep(10, (i) => line(`M${430 + i * 26} 194 v-16`, deep, 3) + circle(430 + i * 26, 176, 4.4, '#FFF3B0')) +
      rect(252, 200, 176, 13, '#F7F1E6', 2) + rect(268, 160, 144, 42, '#FBF6EC') + rep(5, (i) => arch(278 + i * 26, 202, 18, 32, i === 2 ? '#7A4E22' : '#D9C6A6')) + rect(262, 110, 156, 52, gold) + rect(340, 110, 78, 52, deep, 0) + rep(7, (i) => arch(270 + i * 21, 158, 14, 34, '#8A5A16')) + rect(256, 104, 168, 8, '#FBE08C', 2) + rect(256, 158, 168, 6, '#FBE08C', 2) +
      rect(302, 78, 76, 28, gold) + rep(4, (i) => arch(307 + i * 18, 104, 12, 20, '#8A5A16')) + dome(340, 78, 26) + [270, 296, 384, 410].map((x) => dome(x, 104, 8)).join('') +
      ripples('#D6E9F4', [[40, 226, 70], [150, 252, 60], [470, 236, 60], [580, 256, 60], [310, 266, 60]]) +
      rep(3, (i) => at([92, 190, 540][i], [262, 240, 246][i], 0.62, path('M-26 0 C-18 -14 10 -14 18 -4 L32 -12 L30 6 L18 2 C8 12 -18 12 -26 0 Z', '#F2A15A') + circle(-16, -3, 2.4, '#23213A'))),
  );
})();

const thanjavur = (() => {
  const wall = '#D7A56C';
  const deep = '#B07C46';
  const n = 9;
  const w = (i: number) => 80 - i * 6.6;
  const top = (i: number) => 182 - (i + 1) * 13.6;
  return scene(
    'thanjavur',
    '#8CC8E0',
    '#FFF0C9',
    sun(150, 60, 24) + cloud(70, 90, 0.8) + cloud(470, 34, 1.1) + birds(200, 96) +
      path('M0 188 C160 170 520 170 680 188 V230 H0 Z', '#7FB067') + palm(58, 220, 0.9, '#3F7F4E') + palm(612, 218, 0.95, '#4E8F5A') + palm(570, 214, 0.65, '#3F7F4E') +
      // The great tower: thirteen storeys to a single capstone.
      rect(250, 180, 180, 38, wall) + rect(340, 180, 90, 38, deep, 0) + rep(8, (i) => rect(256 + i * 22, 184, 7, 34, '#EBC48F')) + path('M326 218 V192 H354 V218 Z', '#5B3420') +
      rep(n, (i) => rect(340 - w(i), top(i), w(i) * 2, 14, wall) + rect(340, top(i), w(i), 14, deep) + rect(340 - w(i) - 3, top(i) + 10, w(i) * 2 + 6, 4, '#EBC48F', 1) + rep(9 - Math.floor(i / 2), (j) => rect(340 - w(i) + 6 + (j * (w(i) * 2 - 18)) / (8 - Math.floor(i / 2)), top(i) + 1.5, 6, 8, j % 2 ? '#8E5F32' : '#F0D0A0', 2))) +
      path('M314 60 C308 38 326 30 340 24 C354 30 372 38 366 60 Z', wall) + path('M340 60 V24 C354 30 372 38 366 60 Z', deep) + line('M340 26 V12', '#F7C948', 4) + circle(340, 10, 4, '#F7C948') +
      // A pillared hall on each side.
      rep(2, (s) => { const x = [108, 446][s]; return rect(x, 164, 126, 9, '#EBC48F', 2) + rep(7, (i) => rect(x + 4 + i * 18.6, 173, 8, 45, i % 2 ? wall : deep)); }) +
      rect(0, 216, 680, 64, '#E8BE86') + rep(7, (i) => line(`M${i * 120 - 40} 280 L${100 + i * 80} 216`, '#D3A266', 2)) +
      // A dancer, a drummer and a veena player.
      at(340, 274, 0.95, path('M-20 0 L-12 -32 H12 L24 0 C8 6 -6 6 -20 0 Z', '#C8402F') + path('M-12 -32 C-10 -54 10 -54 12 -32 Z', '#2E7D4F') + path('M-4 -32 L-8 2 H8 L4 -32 Z', '#F7C948') + line('M-10 -48 L-30 -62 L-22 -80 M10 -48 L32 -46 L42 -62', '#A8683F', 5) + circle(0, -62, 9, '#A8683F') + path('M-9 -62 C-10 -76 10 -76 9 -62 C4 -68 -4 -68 -9 -62 Z', '#2B2130') + circle(8, -72, 5, '#FFFFFF')) +
      at(214, 270, 0.95, path('M-24 2 C-14 -12 14 -12 24 2 C10 8 -10 8 -24 2 Z', '#F4E7CE') + path('M-12 -8 C-12 -36 12 -36 12 -8 Z', '#2E5FA8') + circle(0, -42, 9, '#8F5B3A') + path('M-9 -43 C-9 -56 9 -56 9 -43 C4 -48 -4 -48 -9 -43 Z', '#2B2130') + path('M-28 -18 C-18 -26 16 -26 26 -18 V-4 C16 2 -18 2 -28 -4 Z', '#A9572E') + line('M-20 -22 V0 M18 -22 V0', '#F7C948', 2)) +
      at(462, 270, 0.95, path('M-24 2 C-14 -12 14 -12 24 2 C10 8 -10 8 -24 2 Z', '#6A3FA0') + path('M-12 -8 C-12 -36 12 -36 12 -8 Z', '#F2A31B') + circle(0, -42, 9, '#B9794F') + path('M-10 -40 C-11 -56 11 -56 10 -40 C4 -48 -4 -48 -10 -40 Z', '#2B2130') + line('M-30 -22 L30 -4', '#8A4B2A', 6) + circle(30, -4, 12, '#A9572E') + circle(-28, -14, 7, '#C98B57')),
  );
})();

const lucknow = (() => {
  const wall = '#EAD6B0';
  const deep = '#C7A873';
  const arch = (x: number, y: number, w: number, h: number, c: string) => path(`M${x} ${y} V${y - h * 0.55} C${x} ${y - h * 0.85} ${x + w * 0.35} ${y - h * 0.92} ${x + w / 2} ${y - h} C${x + w * 0.65} ${y - h * 0.92} ${x + w} ${y - h * 0.85} ${x + w} ${y - h * 0.55} V${y} Z`, c);
  const turret = (x: number, y: number, k: number) => at(x, y, k, rect(-9, -26, 18, 26, wall) + arch(-5, 0, 10, 20, '#8E6B42') + path('M-12 -26 C-15 -42 -4 -46 0 -54 C4 -46 15 -42 12 -26 Z', deep) + line('M0 -52 v-8', '#8E6B42', 2.4));
  return scene(
    'lucknow',
    '#7B6BB0',
    '#FFD2A0',
    sun(340, 150, 40, '#FFE9B5') + cloud(80, 44, 1.2, '#FFE3CC', 0.6) + cloud(500, 32, 1.2, '#FFE3CC', 0.55) + kite(180, 70, 0.95, '#C8402F', '#F7C948') + kite(120, 118, 0.6, '#2E7D4F', '#FFFFFF') + kite(520, 88, 0.8, '#2E5FA8', '#F2A31B') + birds(410, 40, '#3A2A5C') +
      // Long arcaded wings.
      rep(2, (s) => { const x = [0, 456][s]; return rect(x, 140, 224, 82, wall) + rect(x, 134, 224, 8, deep) + rep(6, (i) => arch(x + 8 + i * 36, 222, 26, 58, '#9A7447')) + rep(6, (i) => turret(x + 21 + i * 36, 134, 0.52)); }) +
      // The great gate, half a lotus.
      path('M212 222 V96 C212 58 276 34 340 24 C404 34 468 58 468 96 V222 Z', wall) + path('M340 24 C404 34 468 58 468 96 V222 H424 V120 C424 84 380 66 340 56 Z', deep, 0.7) + path('M238 222 V120 C238 88 300 72 340 60 C380 72 442 88 442 120 V222 Z', '#D9BC87') + rep(9, (i) => { const a = Math.PI + ((i + 0.5) * Math.PI) / 9; const x = 340 + Math.cos(a) * 88; const y = 130 + Math.sin(a) * 58; return path(`M340 132 L${(x - 9).toFixed(1)} ${(y + 5).toFixed(1)} Q${x.toFixed(1)} ${(y - 13).toFixed(1)} ${(x + 9).toFixed(1)} ${(y + 5).toFixed(1)} Z`, i % 2 ? '#F4E4C4' : '#E3C994'); }) + arch(286, 222, 108, 104, '#7A5638') + arch(300, 222, 80, 86, '#FFDFAE') + line('M286 222 V165 C286 134 324 128 340 118 C356 128 394 134 394 165 V222', '#F4E4C4', 4) +
      turret(340, 28, 0.46) + turret(222, 92, 0.7) + turret(458, 92, 0.7) +
      rect(0, 220, 680, 60, '#C79A6C') + path('M296 220 H384 L450 280 H230 Z', '#E7C396') + rep(8, (i) => circle(24 + i * 26, 236, 16, i % 2 ? '#4E7E52' : '#5B8F5E') + circle(474 + i * 26, 236, 16, i % 2 ? '#4E7E52' : '#5B8F5E')) +
      // A horse cart.
      at(156, 270, 0.9, path('M30 -4 V-34 C26 -50 48 -54 60 -48 C70 -62 78 -66 86 -62 L92 -50 L82 -46 C80 -36 74 -30 70 -28 V-4 H64 V-24 H42 V-4 Z', '#F4EFE6') + line('M28 -34 H-6', '#7A4E32', 4) + rect(-46, -38, 44, 14, '#C8402F', 3) + path('M-52 -38 C-50 -72 2 -72 0 -46 L-6 -46 C-10 -58 -36 -58 -38 -38 Z', '#2B2B48') + circle(-24, -14, 17, '#7A4E32') + circle(-24, -14, 13, '#E7C396') + line('M-24 -28 V0 M-38 -14 H-10 M-34 -24 L-14 -4 M-14 -24 L-34 -4', '#7A4E32', 2.4)),
  );
})();

const agra = (() => {
  const white = '#F3F1FA';
  const shade = '#C9C8E2';
  const arch = (x: number, y: number, w: number, h: number, c: string) => path(`M${x} ${y} V${y - h * 0.6} C${x} ${y - h * 0.88} ${x + w * 0.4} ${y - h * 0.94} ${x + w / 2} ${y - h} C${x + w * 0.6} ${y - h * 0.94} ${x + w} ${y - h * 0.88} ${x + w} ${y - h * 0.6} V${y} Z`, c);
  const dome = (x: number, y: number, r: number) => path(`M${x - r * 0.86} ${y} C${x - r * 1.35} ${y - r * 0.9} ${x - r * 0.6} ${y - r * 1.5} ${x} ${y - r * 1.95} C${x + r * 0.6} ${y - r * 1.5} ${x + r * 1.35} ${y - r * 0.9} ${x + r * 0.86} ${y} Z`, white) + path(`M${x + r * 0.1} ${y} C${x + r * 0.7} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 1.5} ${x} ${y - r * 1.95} C${x + r * 0.6} ${y - r * 1.5} ${x + r * 1.35} ${y - r * 0.9} ${x + r * 0.86} ${y} Z`, shade) + line(`M${x} ${y - r * 1.9} v${-r * 0.42}`, '#F7C948', Math.max(2, r / 10));
  const minaret = (x: number) => path(`M${x - 8} 182 L${x - 5} 72 H${x + 5} L${x + 8} 182 Z`, white) + path(`M${x + 1} 182 V72 H${x + 5} L${x + 8} 182 Z`, shade) + rep(3, (i) => rect(x - 9, 78 + i * 34, 18, 4, shade, 1)) + dome(x, 72, 7);
  return scene(
    'agra',
    '#1C2558',
    '#7F83BE',
    rep(26, (i) => circle((i * 89 + 20) % 680, 12 + ((i * 47) % 112), i % 3 ? 1.4 : 2.3, '#FFFFFF', 0.85)) + circle(540, 62, 56, '#FFF7DC', 0.12) + circle(540, 62, 34, '#FFF7DC') + circle(530, 54, 6, '#EADFB6') + circle(550, 70, 8, '#EADFB6') + cloud(70, 60, 1.1, '#C9C8E2', 0.25) +
      path('M0 176 C120 156 220 170 340 168 C460 170 560 156 680 176 V200 H0 Z', '#2E4A5C') + rep(8, (i) => circle(16 + i * 18, 178, 15, i % 2 ? '#28505A' : '#325E66') + circle(538 + i * 18, 178, 15, i % 2 ? '#28505A' : '#325E66')) +
      minaret(178) + minaret(502) + minaret(222) + minaret(458) +
      rect(150, 180, 380, 14, white) + rect(150, 190, 380, 6, shade) +
      path('M256 180 V108 H270 L280 100 H400 L410 108 H424 V180 Z', white) + path('M388 100 H400 L410 108 H424 V180 H388 Z', shade) + rect(308, 92, 64, 88, white) + arch(316, 180, 48, 80, '#8C8FC0') + arch(324, 180, 32, 58, '#5A5E98') + rep(2, (r) => [262, 284, 378, 400].map((x) => arch(x, 178 - r * 36, 16, 30, '#A6A8D0')).join('')) + rect(304, 88, 72, 5, shade) +
      dome(284, 100, 12) + dome(396, 100, 12) + rect(312, 78, 56, 12, white) + dome(340, 80, 33) +
      rect(0, 194, 680, 86, '#2D3D7C') + path('M256 196 H424 L404 262 H276 Z', '#F3F1FA', 0.26) + path('M306 196 H374 L352 276 H328 Z', '#F3F1FA', 0.3) + path('M516 196 H564 L584 280 H496 Z', '#FFF7DC', 0.3) + ripples('#B8C0EA', [[40, 214, 70], [150, 240, 60], [270, 236, 140], [300, 256, 80], [470, 222, 60], [590, 250, 60], [70, 264, 60]]) +
      rowboat(152, 262, 0.75, '#4A2E4E', '#F2A31B'),
  );
})();

const sriharikota = (() => {
  const puff = (list: number[][], c: string, o = 1) => list.map(([x, y, r]) => circle(x, y, r, c, o)).join('');
  return scene(
    'sriharikota',
    '#2F6FB5',
    '#FFE2B8',
    circle(118, 62, 22, '#FFF7DC', 0.9) + circle(110, 56, 4, '#EADFB6') + circle(126, 68, 5, '#EADFB6') + cloud(210, 104, 0.9, '#FFFFFF', 0.7) + cloud(540, 60, 1.1, '#FFFFFF', 0.75) + birds(560, 122) +
      path('M0 200 C140 186 260 194 340 192 C460 190 580 182 680 198 V240 H0 Z', '#5F9E6A') + rep(10, (i) => circle(14 + i * 22, 196, 13, i % 2 ? '#3F7F56' : '#4E8F60') + circle(470 + i * 22, 196, 13, i % 2 ? '#3F7F56' : '#4E8F60')) +
      // The gantry.
      rect(414, 62, 34, 146, '#B9502F') + rep(7, (i) => line(`M416 ${64 + i * 20} L446 ${84 + i * 20} M446 ${64 + i * 20} L416 ${84 + i * 20}`, '#FFD9B8', 2.4)) + line('M414 62 V208 M448 62 V208', '#8E3A20', 4) + rect(384, 80, 34, 6, '#8E3A20') + rect(384, 120, 34, 6, '#8E3A20') + line('M431 62 V34', '#8E3A20', 3) + circle(431, 32, 3.4, '#F7C948') +
      // The rocket, just off the pad.
      path('M326 142 C318 176 322 196 340 226 C358 196 362 176 354 142 Z', '#F2A31B') + path('M332 142 C328 166 332 182 340 200 C348 182 352 166 348 142 Z', '#FFF3B0') + path('M302 142 C298 160 302 170 308 184 C314 170 318 160 314 142 Z M366 142 C362 160 366 170 372 184 C378 170 382 160 378 142 Z', '#F2A31B') +
      rect(300, 74, 16, 68, '#E4E8F2', 3) + rect(364, 74, 16, 68, '#CBD2E4', 3) + path('M300 76 C300 64 306 58 308 54 C310 58 316 64 316 76 Z M364 76 C364 64 370 58 372 54 C374 58 380 64 380 76 Z', '#C8402F') + rect(322, 38, 36, 104, '#FFFFFF') + rect(344, 38, 14, 104, '#D9DFEC') + path('M322 40 C322 20 334 8 340 2 C346 8 358 20 358 40 Z', '#F4F6FB') + path('M344 7 C350 14 358 24 358 40 H346 C348 28 347 16 344 7 Z', '#D9DFEC') + rect(322, 52, 36, 6, '#E0662B') + rect(322, 58, 36, 5, '#FFFFFF') + rect(322, 63, 36, 6, '#2E7D4F') + rect(322, 124, 36, 5, '#2E5FA8') +
      rect(0, 226, 680, 54, '#3F8FB8') + rect(0, 212, 680, 18, '#E7CD9B') + ripples('#D9F0F6', [[40, 248, 60], [130, 266, 70], [500, 250, 60], [590, 268, 60]]) +
      puff([[210, 222, 26], [246, 212, 30], [284, 214, 32], [398, 214, 32], [436, 214, 30], [474, 224, 26]], '#E3DCE4') + puff([[232, 230, 26], [268, 226, 30], [306, 226, 32], [340, 226, 34], [374, 226, 32], [412, 228, 30], [450, 232, 24]], '#FFFFFF') + puff([[320, 214, 16], [360, 214, 16], [340, 208, 15]], '#FFE2B0') +
      palm(610, 224, 0.6, '#3F7F4E') + palm(56, 224, 0.65, '#3F7F4E'),
  );
})();

const flowervalley = (() => {
  const c = ['#E0567A', '#F7C948', '#8A5FC0', '#FFFFFF', '#F28A3C', '#4C7FD0'];
  const flower = (x: number, y: number, r: number, i: number) => line(`M${x} ${y} v${r * 3.2}`, '#3F7F3F', Math.max(1.6, r / 4)) + rep(5, (j) => circle(+(x + Math.cos((j * 2 * Math.PI) / 5 - 1.57) * r * 0.72).toFixed(1), +(y + Math.sin((j * 2 * Math.PI) / 5 - 1.57) * r * 0.72).toFixed(1), r * 0.55, c[i % 6])) + circle(x, y, r * 0.42, i % 6 === 1 ? '#C8402F' : '#F7D23E');
  const butterfly = (x: number, y: number, k: number, a: string, b: string) => at(x, y, k, path('M0 0 C-10 -24 -34 -26 -32 -8 C-30 4 -14 6 0 2 Z M0 0 C10 -24 34 -26 32 -8 C30 4 14 6 0 2 Z', a) + path('M0 2 C-14 4 -24 12 -18 20 C-10 26 -2 14 0 4 Z M0 2 C14 4 24 12 18 20 C10 26 2 14 0 4 Z', b) + circle(-21, -11, 4, '#FFFFFF') + circle(21, -11, 4, '#FFFFFF') + line('M0 -8 V14 M0 -8 L-6 -18 M0 -8 L6 -18', '#2B2130', 3));
  const bee = (x: number, y: number, k: number) => at(x, y, k, path('M-4 -8 C-14 -26 6 -28 2 -8 Z M2 -8 C4 -26 22 -20 8 -6 Z', '#FFFFFF', 0.85) + `<ellipse cx="0" cy="0" rx="15" ry="10" fill="#F7C948"/>` + line('M-5 -8 V8 M3 -9 V9', '#2B2130', 4) + circle(13, -2, 6, '#2B2130'));
  return scene(
    'flowervalley',
    '#6FB4E0',
    '#EAF6F0',
    sun(110, 52, 22) + cloud(200, 30, 1) + cloud(560, 24, 1.1) +
      path('M-20 180 L80 84 L140 130 L236 38 L330 136 L400 78 L470 132 L570 44 L700 176 Z', '#8E9DC4') + path('M236 38 L190 82 L214 78 L232 98 L252 76 L278 88 Z M570 44 L528 82 L552 78 L570 96 L588 78 L614 88 Z M400 78 L376 98 L394 98 L404 108 L422 98 Z M80 84 L54 108 L74 106 L86 116 L102 102 Z', '#FFFFFF') +
      path('M0 128 C90 120 190 156 300 194 H0 Z', '#4E8F68') + path('M680 118 C590 120 480 156 380 194 H680 Z', '#5B9C70') + rep(6, (i) => path(`M${22 + i * 34} ${150 + i * 7} l-10 30 h20 Z M${660 - i * 36} ${144 + i * 7} l-10 30 h20 Z`, '#2F6B4E')) +
      path('M330 160 L352 160 L366 206 C430 222 400 246 470 280 H250 C300 246 296 222 316 206 Z', '#BFE4F0') + path('M0 186 C120 176 240 184 318 204 C290 226 296 250 240 280 H0 Z', '#7DB85C') + path('M680 180 C580 176 440 186 368 206 C424 222 410 250 480 280 H680 Z', '#86C063') + line('M330 176 q8 6 16 0 M326 214 q14 8 28 0 M314 244 q24 8 54 0', '#FFFFFF', 3, 0.8) +
      rep(34, (i) => { const x = (i * 67 + 12) % 290; return circle(x, 196 + ((i * 29) % 34), 3.2, c[i % 6]) + circle(676 - x, 192 + ((i * 31) % 36), 3.2, c[(i + 2) % 6]); }) +
      rep(9, (i) => flower(24 + i * 30, 238 + ((i * 13) % 20), 11 + (i % 3) * 2, i)) + rep(8, (i) => flower(446 + i * 31, 236 + ((i * 17) % 22), 11 + (i % 3) * 2, i + 2)) +
      butterfly(190, 188, 0.95, '#F28A3C', '#F7C948') + butterfly(530, 180, 0.8, '#4C7FD0', '#8FC7E8') + bee(108, 206, 0.85) + bee(608, 200, 0.75),
  );
})();

const tawang = (() => {
  const pine = (x: number, y: number, k: number, c: string) => at(x, y, k, path('M0 -90 L14 -58 H8 L22 -32 H12 L28 0 H-28 L-12 -32 H-22 L-8 -58 H-14 Z', c));
  const house = (x: number, y: number, w: number, h: number, n: number) => rect(x, y - h, w, h, '#FBF4E6') + rect(x + w * 0.62, y - h, w * 0.38, h, '#E3D5BE') + path(`M${x - 8} ${y - h} L${x + 6} ${y - h - 13} H${x + w - 6} L${x + w + 8} ${y - h} Z`, '#D99A2B') + rect(x - 8, y - h, w + 16, 4, '#8E3A20', 1) + rep(n, (i) => rect(x + 8 + (i * (w - 24)) / Math.max(1, n - 1), y - h + 12, 9, 12, '#8E3A20', 1));
  const flags = (x1: number, y1: number, x2: number, y2: number, n: number) => line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 30} ${x2} ${y2}`, '#7A6A5A', 2) + rep(n, (i) => { const u = (i + 0.6) / (n + 0.2); return rect(Math.round(x1 + (x2 - x1) * u) - 6, Math.round(y1 + (y2 - y1) * u + 60 * u * (1 - u)), 12, 13, ['#2E5FA8', '#FFFFFF', '#C8402F', '#2E7D4F', '#F7C948'][i % 5]); });
  return scene(
    'tawang',
    '#D9566B',
    '#FFD98A',
    // The first sun of the day, coming up between the ridges.
    sun(500, 128, 34, '#FFF0B0') + rep(9, (i) => { const a = Math.PI + ((i + 0.5) * Math.PI) / 9; return line(`M${(500 + Math.cos(a) * 70).toFixed(1)} ${(128 + Math.sin(a) * 70).toFixed(1)} L${(500 + Math.cos(a) * 88).toFixed(1)} ${(128 + Math.sin(a) * 88).toFixed(1)}`, '#FFF0B0', 5, 0.8); }) + cloud(80, 40, 1.2, '#FFD9C0', 0.7) + cloud(300, 26, 1, '#FFD9C0', 0.6) + birds(396, 64, '#5A2A4A') +
      path('M-20 176 L70 96 L130 134 L214 70 L300 142 L380 100 L450 146 L560 112 L620 140 L700 100 V220 H-20 Z', '#8A5C8E') + path('M214 70 L184 96 L206 96 L218 108 L240 94 Z M70 96 L46 118 L66 116 L78 124 L92 112 Z M380 100 L360 114 L380 114 L394 118 Z', '#FFEFE2') +
      path('M0 176 C110 150 240 160 360 180 C480 196 580 160 680 172 V230 H0 Z', '#5E6E8E') + path('M300 208 C420 190 540 212 680 198 V280 H300 Z', '#55808A') + path('M340 214 C440 204 560 218 680 208 V222 C560 232 440 220 340 226 Z', '#FFF3E2', 0.45) +
      // The monastery on its spur.
      path('M0 280 V214 C80 176 160 168 260 178 C340 186 400 214 460 280 Z', '#4C7A52') + house(62, 206, 92, 40, 4) + house(212, 206, 104, 38, 4) + house(134, 188, 116, 58, 5) + house(156, 130, 72, 28, 3) + path('M170 90 L192 72 L214 90 Z', '#D99A2B') + line('M192 74 V60', '#F7C948', 4) + circle(192, 58, 4, '#F7C948') + rect(182, 162, 20, 26, '#8E3A20', 2) + house(300, 226, 60, 28, 3) +
      path('M460 280 C500 244 580 226 680 226 V280 Z', '#3F6B48') + flags(330, 150, 600, 200, 13) + line('M600 200 V254', '#7A4E32', 4) +
      rep(6, (i) => pine([24, 60, 396, 520, 560, 646][i], [262, 276, 276, 276, 262, 270][i], [0.7, 0.6, 0.62, 0.62, 0.72, 0.85][i], i % 2 ? '#2F5E45' : '#28523C')),
  );
})();

const udaipur = (() => {
  const wall = '#FFF6E6';
  const shade = '#E2CDB0';
  const arch = (x: number, y: number, w: number, h: number, c: string) => path(`M${x} ${y} V${y - h * 0.6} C${x} ${y - h} ${x + w} ${y - h} ${x + w} ${y - h * 0.6} V${y} Z`, c);
  const chhatri = (x: number, y: number, k: number) => at(x, y, k, rect(-18, -4, 36, 5, shade, 1) + rep(3, (i) => rect(-15 + i * 13, -24, 4, 21, wall)) + rect(-19, -28, 38, 5, shade, 1) + path('M-16 -28 C-18 -46 -6 -48 0 -54 C6 -48 18 -46 16 -28 Z', wall) + path('M2 -28 C8 -40 4 -50 0 -54 C6 -48 18 -46 16 -28 Z', shade) + line('M0 -53 v-7', '#D99A2B', 2.6));
  return scene(
    'udaipur',
    '#5C4A9A',
    '#FFB98A',
    sun(138, 132, 28, '#FFE9B5') + rep(9, (i) => circle((i * 83 + 200) % 660, 14 + ((i * 29) % 44), i % 2 ? 1.5 : 2.3, '#FFFFFF', 0.8)) + cloud(520, 46, 1.1, '#FFD9C8', 0.5) +
      path('M0 166 C70 120 130 150 200 134 C280 104 350 140 430 122 C520 98 600 128 680 112 V190 H0 Z', '#7A5C96') + path('M0 180 C100 156 220 170 320 160 C440 150 560 164 680 150 V194 H0 Z', '#5E4A80') +
      // The city palace on the far shore.
      rect(520, 124, 160, 66, '#E7C59E') + rep(3, (r) => rep(8, (i) => arch(528 + i * 19, 146 + r * 20, 10, 13, '#9A6A4A'))) + chhatri(540, 124, 0.55) + chhatri(590, 124, 0.7) + chhatri(644, 124, 0.55) +
      rect(0, 186, 680, 94, '#4F6BA8') + path('M108 188 H168 L188 280 H88 Z', '#FFE0B0', 0.4) + path('M186 214 H494 L470 268 H210 Z', '#FFF6E6', 0.22) +
      // The palace on the lake.
      rect(186, 196, 308, 20, shade) + rect(198, 150, 284, 50, wall) + rect(402, 150, 80, 50, shade, 0) + rep(13, (i) => arch(206 + i * 21, 200, 13, 34, '#F2A65A')) + rect(192, 146, 296, 6, shade, 1) + rect(268, 112, 144, 36, wall) + rect(368, 112, 44, 36, shade) + rep(7, (i) => arch(275 + i * 19.4, 146, 12, 26, '#F2A65A')) + rect(262, 108, 156, 6, shade, 1) + chhatri(340, 110, 0.95) + chhatri(286, 110, 0.62) + chhatri(394, 110, 0.62) + chhatri(212, 148, 0.72) + chhatri(468, 148, 0.72) + palm(246, 150, 0.34, '#3F7F5E') + palm(436, 150, 0.34, '#3F7F5E') +
      rep(16, (i) => circle(196 + i * 19.4, 216, 2.6, '#FFF3B0')) + line('M198 156 q22 14 44 0 q22 14 44 0 q22 14 44 0 q22 14 44 0 q22 14 44 0 q22 14 44 0', '#F28A3C', 4) +
      ripples('#D3DCF4', [[40, 214, 60], [230, 236, 80], [380, 252, 70], [560, 222, 70], [300, 270, 70], [30, 262, 40]]) +
      // Guests arrive by decorated boat; lamps float beside them.
      at(566, 258, 0.95, path('M-66 -14 C-40 -4 44 -4 72 -20 C58 10 36 14 -2 14 C-38 14 -58 6 -66 -14 Z', '#8E2B4A') + line('M-64 -12 C-38 -2 44 -2 70 -18', '#F7C948', 4) + line('M-36 -10 V-52 M36 -10 V-52', '#7A4E32', 3) + path('M-46 -50 C-30 -72 30 -72 46 -50 Z', '#E0567A') + rep(6, (i) => path(`M${-46 + i * 15.4} -51 h15 l-7.5 10 Z`, i % 2 ? '#F7C948' : '#FFFFFF')) + rep(2, (i) => circle(-12 + i * 24, -28, 7.5, '#A8683F') + path(`M${-22 + i * 24} -8 C${-22 + i * 24} -26 ${-2 + i * 24} -26 ${-2 + i * 24} -8 Z`, i ? '#F2A31B' : '#C8402F'))) +
      rep(5, (i) => at([86, 128, 166, 214, 60][i], [252, 266, 248, 270, 272][i], 0.8, path('M-12 0 C-8 10 8 10 12 0 Z', '#B9583C') + path('M0 -16 C7 -8 5 0 0 0 C-5 0 -7 -8 0 -16 Z', '#FFD35C') + circle(0, -6, 14, '#FFD35C', 0.22))),
  );
})();

const chilika = (() => {
  // A goose in flight, facing right, its beak at (62, 0).
  const goose = (flip: string) =>
    `<g transform="scale(${flip} 1)">` +
    path('M-46 6 L-64 0 L-60 12 L-66 18 L-44 16 Z', '#E8E4F0') + path('M-48 10 C-32 -8 4 -10 22 -2 C34 -6 40 -8 46 -8 L46 2 C38 2 32 8 24 14 C2 26 -32 24 -48 10 Z', '#FFFFFF') + circle(48, -4, 8, '#FFFFFF') + path('M54 -8 L68 -1 L54 2 Z', '#F2A31B') + circle(50, -6, 1.9, '#23213A') +
    path('M-20 2 C-34 -26 -30 -52 -44 -66 C-10 -58 14 -30 14 2 Z', '#FFFFFF') + path('M-44 -66 C-34 -58 -24 -40 -16 -20 L-22 -14 C-32 -28 -34 -54 -44 -66 Z', '#A9A6C4') + line('M-18 -34 C-8 -26 -2 -14 0 0 M-26 -46 C-12 -38 2 -20 6 -2', '#D9D6E6', 2.4) + '</g>';
  return scene(
    'chilika',
    '#7CC3D6',
    '#FFE6BE',
    sun(118, 64, 26) + cloud(200, 118, 0.9, '#FFFFFF', 0.65) + cloud(540, 128, 0.9, '#FFFFFF', 0.65) + birds(56, 124) + birds(590, 38) +
      path('M0 188 C100 166 190 180 280 184 C380 188 500 160 680 176 V206 H0 Z', '#7FA7A0') + path('M430 200 C470 174 560 168 622 200 Z', '#4E8F68') + rep(3, (i) => palm(496 + i * 34, 186 + (i % 2) * 4, 0.42, '#3F7F4E')) + at(464, 196, 0.32, rect(-30, -34, 60, 34, '#F0D9AE') + path('M-42 -32 L0 -66 L42 -32 Z', '#B98A4C')) +
      rect(0, 196, 680, 84, '#4FA0AE') + path('M90 198 H146 L170 280 H66 Z', '#FFF3C9', 0.4) + ripples('#DDF3F2', [[220, 214, 70], [360, 224, 60], [240, 252, 60], [560, 218, 70], [430, 268, 80], [30, 230, 50]]) +
      // The two geese and the tortoise who could not keep quiet.
      at(236, 78, 0.92, goose('1')) + at(444, 78, 0.92, goose('-1')) + line('M290 80 H390', '#8A5A34', 6) +
      at(340, 96, 0.9, path('M-36 8 C-36 -22 36 -22 36 8 Z', '#5F8F45') + path('M-24 6 L-16 -10 L0 -14 L16 -10 L24 6 Z', '#7FB05A') + line('M-16 -10 L-8 6 M16 -10 L8 6 M0 -14 V-12', '#4A7236', 2.4) + path('M-38 6 H38 C36 16 -36 16 -38 6 Z', '#E3CF92') + path('M-28 12 l-6 14 h11 l5 -12 Z M28 12 l6 14 h-11 l-5 -12 Z', '#A3BF6A') + path('M-9 -12 C-11 -20 11 -20 9 -12 Z', '#A3BF6A') + circle(-4, -15, 1.8, '#23213A') + circle(4, -15, 1.8, '#23213A')) +
      // Someone in a fishing boat looks up.
      at(150, 252, 1, path('M-74 -14 C-46 -4 46 -4 80 -22 C64 10 40 14 -2 14 C-42 14 -64 6 -74 -14 Z', '#2E5FA8') + line('M-72 -12 C-44 -2 46 -2 78 -20', '#F7C948', 4) + path('M-20 -8 C-20 -34 4 -34 4 -8 Z', '#C8402F') + circle(-7, -42, 9, '#8F5B3A') + line('M2 -26 L22 -48', '#8F5B3A', 5) + path('M-24 -46 L-6 -60 L12 -48 Z', '#E3B25E')) +
      rep(9, (i) => line(`M${566 + i * 13} 280 q${i % 2 ? 4 : -4} -22 ${i % 2 ? 8 : -6} ${-40 - (i % 3) * 8}`, '#5E8A48', 4)) + rep(3, (i) => rect(576 + i * 36, 224 + (i % 2) * 8, 7, 20, '#8A5A34', 3)),
  );
})();

const sanchi = (() => {
  const stone = '#E9CFA0';
  const shade = '#CBA56E';
  const deep = '#A97F4C';
  const rail = (x: number, y: number, w: number, h: number, n: number) => rep(n, (i) => rect(+(x + (i * (w - 5)) / (n - 1)).toFixed(1), y - h, 5, h, stone)) + rep(3, (i) => rect(x, y - h + 3 + (i * h) / 3.2, w, 3, shade, 1)) + rect(x - 3, y - h - 4, w + 6, 5, stone, 2);
  const beam = (y: number) => path(`M-74 ${y} C-40 ${y - 8} 40 ${y - 8} 74 ${y} L74 ${y + 11} C40 ${y + 3} -40 ${y + 3} -74 ${y + 11} Z`, stone) + circle(-70, y + 5, 8, stone) + circle(70, y + 5, 8, stone) + circle(-70, y + 5, 4, shade) + circle(70, y + 5, 4, shade) + rep(9, (i) => circle(-40 + i * 10, y + 1, 2.2, deep));
  const wheel = (x: number, y: number, r: number) => circle(x, y, r, deep) + circle(x, y, r * 0.72, stone) + rep(4, (i) => line(`M${(x - Math.cos((i * Math.PI) / 4) * r * 0.8).toFixed(1)} ${(y - Math.sin((i * Math.PI) / 4) * r * 0.8).toFixed(1)} L${(x + Math.cos((i * Math.PI) / 4) * r * 0.8).toFixed(1)} ${(y + Math.sin((i * Math.PI) / 4) * r * 0.8).toFixed(1)}`, deep, 2.4)) + circle(x, y, r * 0.22, deep);
  const tuskers = (x: number) => path(`M${x - 13} -104 C${x - 15} -124 ${x + 15} -124 ${x + 13} -104 Z`, shade) + path(`M${x - 13} -112 q-7 4 -4 13 M${x + 13} -112 q7 4 4 13`, 'none') + line(`M${x - 11} -112 q-7 5 -4 13 M${x + 11} -112 q7 5 4 13`, shade, 5) + circle(x - 5, -113, 1.6, '#5B3420') + circle(x + 5, -113, 1.6, '#5B3420');
  const tree = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 V-40', '#7A4E32', 8) + circle(0, -62, 30, c) + circle(-24, -46, 20, c) + circle(24, -48, 22, c));
  return scene(
    'sanchi',
    '#7DBFE3',
    '#FFF0D2',
    sun(584, 60, 24) + cloud(70, 40, 1.1) + cloud(470, 30, 0.8) + birds(200, 60) +
      path('M0 196 C100 168 220 176 340 178 C470 180 580 164 680 188 V280 H0 Z', '#A9C67E') + tree(58, 206, 0.9, '#4E8F55') + tree(636, 206, 1, '#5C9C5A') + tree(590, 210, 0.7, '#4E8F55') +
      // The great dome with its railing and three stone umbrellas.
      path('M196 196 C190 74 490 74 484 196 Z', stone) + path('M372 105 C440 114 486 150 484 196 H420 C424 156 408 124 372 105 Z', shade, 0.75) + rep(4, (i) => line(`M${226 + i * 5} ${170 - i * 22} C${280} ${162 - i * 22} ${400} ${162 - i * 22} ${454 - i * 5} ${170 - i * 22}`, shade, 1.6, 0.5)) +
      rail(306, 108, 68, 20, 7) + rect(337, 50, 6, 44, deep) + path('M318 84 H362 L356 78 H324 Z M322 70 H358 L352 63 H328 Z M327 57 H353 L340 46 Z', stone) + path('M340 84 H362 L356 78 H340 Z M340 70 H358 L352 63 H340 Z M340 57 H353 L340 46 Z', shade) +
      path('M172 222 V194 H508 V222 Z', stone) + rect(420, 194, 88, 28, shade) + rail(168, 198, 344, 18, 30) + rail(130, 244, 420, 26, 32) + path('M0 240 H680 V280 H0 Z', '#C9D79A') + path('M286 280 L318 238 H362 L394 280 Z', '#F3E3BE') +
      // The gateway: a wheel above, elephants on the pillars, three carved beams.
      at(340, 262, 1.02, rect(-50, -106, 18, 106, stone) + rect(32, -106, 18, 106, stone) + rect(-38, -106, 6, 106, shade) + rect(44, -106, 6, 106, shade) + rep(4, (i) => rect(-47, -96 + i * 24, 12, 14, shade, 2) + rect(35, -96 + i * 24, 12, 14, shade, 2)) + tuskers(-41) + tuskers(41) + beam(-138) + beam(-162) + beam(-186) + rep(3, (i) => rect(-22 + i * 19, -154, 6, 14, shade) + rect(-22 + i * 19, -178, 6, 14, shade)) + wheel(0, -202, 14) + path('M-44 -186 l5 -14 l5 14 Z M34 -186 l5 -14 l5 14 Z', stone)) +
      rep(9, (i) => circle(30 + i * 28, 262 + ((i * 7) % 12), 3, ['#F7C948', '#FFFFFF', '#E0567A'][i % 3])) + rep(8, (i) => circle(430 + i * 29, 260 + ((i * 11) % 14), 3, ['#E0567A', '#F7C948', '#FFFFFF'][i % 3])),
  );
})();

const gangtok = (() => {
  const flag = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 V-104', '#7A4E32', 3.4) + path('M2 -102 C12 -98 14 -104 22 -100 V-30 C14 -34 12 -28 2 -32 Z', c) + rep(5, (i) => line(`M7 ${-90 + i * 11} h9`, c === '#FFFFFF' ? '#8E9DC4' : '#FFFFFF', 2, 0.7)) + circle(0, -106, 4, '#F7C948'));
  const house = (x: number, y: number, w: number, h: number, wall: string, roof: string) => rect(x, y - h, w, h, wall) + path(`M${x - 5} ${y - h} L${x + w / 2} ${y - h - 13} L${x + w + 5} ${y - h} Z`, roof) + rep(Math.floor(w / 13), (i) => rect(x + 5 + i * 12, y - h + 7, 6, 8, '#3F5A7A', 1));
  const pine = (x: number, y: number, k: number, c: string) => at(x, y, k, path('M0 -90 L14 -58 H8 L22 -32 H12 L28 0 H-28 L-12 -32 H-22 L-8 -58 H-14 Z', c));
  const mist = (y: number, o: number, dx: number) => path(`M${dx} ${y} C${dx + 90} ${y - 26} ${dx + 170} ${y - 8} ${dx + 240} ${y - 14} C${dx + 330} ${y - 34} ${dx + 420} ${y - 4} ${dx + 520} ${y - 10} C${dx + 600} ${y - 12} ${dx + 640} ${y + 6} ${dx + 600} ${y + 14} C${dx + 420} ${y + 26} ${dx + 180} ${y + 26} ${dx} ${y + 14} C${dx - 20} ${y + 10} ${dx - 14} ${y + 2} ${dx} ${y} Z`, '#FFFFFF', o);
  return scene(
    'gangtok',
    '#7FA8DC',
    '#FDE8E4',
    sun(112, 74, 22, '#FFF1C9') + birds(196, 46, '#4A4A7A') +
      // The mountain, half inside the mist.
      path('M-20 190 L90 122 L170 150 L262 88 L330 34 L372 62 L410 48 L486 112 L560 92 L640 138 L700 120 V220 H-20 Z', '#A9B6DE') + path('M330 34 L372 62 L410 48 L446 78 L470 104 L440 96 L424 112 L400 84 L380 104 L356 80 L330 112 L312 88 L284 98 L262 88 Z M560 92 L590 110 L604 124 L578 116 L560 126 L544 110 L520 104 Z M90 122 L118 134 L100 138 L84 146 L66 138 Z', '#FFFFFF') +
      mist(136, 0.75, 20) + mist(168, 0.85, 120) +
      path('M0 204 C120 172 230 190 330 204 C440 218 560 178 680 184 V280 H0 Z', '#6FA07E') + mist(192, 0.6, -60) +
      // Houses stepping down the slope.
      rep(9, (i) => house([26, 66, 108, 152, 40, 92, 140, 190, 70][i], [214, 208, 212, 220, 240, 238, 244, 246, 262][i], [30, 34, 34, 30, 40, 36, 38, 34, 44][i], [20, 24, 20, 22, 22, 24, 22, 22, 22][i], ['#FBE3C0', '#BFE0E8', '#F6C6B8', '#E9E2F4', '#CDE6C6', '#FBE3C0', '#F6D27A', '#BFE0E8', '#F6C6B8'][i], ['#C8553A', '#2E7D6F', '#5C6BC0', '#C8553A', '#5C6BC0', '#C8553A', '#2E7D6F', '#C8553A', '#2E7D6F'][i])) +
      // The monastery.
      path('M330 280 C360 222 440 206 520 208 C600 210 650 226 680 236 V280 Z', '#4F8763') + rect(412, 164, 156, 54, '#FFF6E6') + rect(520, 164, 48, 54, '#E3D3BC') + path('M396 166 C420 158 426 150 432 140 H548 C554 150 560 158 584 166 Z', '#D99A2B') + rect(396, 164, 188, 5, '#8E3A20', 1) + rect(446, 116, 88, 26, '#C8402F') + path('M434 118 C452 110 456 104 462 94 H518 C524 104 528 110 546 118 Z', '#F2B53A') + path('M482 94 L490 74 L498 94 Z', '#F7C948') + circle(490, 72, 4, '#F7C948') + rep(5, (i) => rect(424 + i * 30, 180, 14, 18, '#8E3A20', 1) + rect(421 + i * 30, 177, 20, 4, '#F2B53A')) + rect(478, 192, 24, 26, '#8E3A20', 2) + rep(4, (i) => rect(456 + i * 20, 123, 9, 11, '#FBE3C0', 1)) +
      // The ropeway.
      line('M0 96 L680 150', '#5A5A7A', 2.2) + at(236, 116, 1, line('M0 0 V14', '#5A5A7A', 3) + rect(-20, 13, 40, 26, '#E0567A', 7) + rect(-15, 18, 13, 11, '#EAF4FB', 2) + rect(2, 18, 13, 11, '#EAF4FB', 2)) +
      flag(352, 262, 0.92, '#C8402F') + flag(384, 256, 0.92, '#FFFFFF') + flag(600, 256, 0.92, '#2E5FA8') + flag(632, 262, 0.92, '#F2B53A') + mist(258, 0.42, 160) + pine(306, 282, 0.6, '#2F5E45') + pine(660, 286, 0.7, '#28523C') + pine(10, 286, 0.66, '#2F5E45'),
  );
})();

const kanchipuram = (() => {
  const tiers = [[118, 196, '#E8B45E'], [102, 164, '#D9925A'], [88, 136, '#EFC777'], [74, 110, '#D9925A'], [60, 87, '#E8B45E'], [47, 67, '#EFC777']] as const;
  const figure = (x: number, y: number, c: string) => circle(x, y - 10, 3.2, c) + rect(x - 3, y - 8, 6, 8, c, 2);
  const silk = (x: number, w: number, c: string, d: string, drop: number) => path(`M${x} 122 H${x + w} V${122 + drop} C${x + w * 0.7} ${130 + drop} ${x + w * 0.3} ${114 + drop} ${x} ${122 + drop} Z`, c) + rect(x, 122, 7, drop, d) + rect(x + w - 7, 122, 7, drop - 1, d) + rep(3, (r) => rep(2, (i) => path(`M${x + w * 0.36 + i * w * 0.28} ${138 + r * 24} l4 5 l-4 5 l-4 -5 Z`, '#F7D27A'))) + rect(x, 122 + drop - 14, w, 5, d);
  return scene(
    'kanchipuram',
    '#74BDE0',
    '#FFE9C6',
    sun(330, 56, 22) + cloud(396, 34, 1) + cloud(32, 60, 0.9) + birds(278, 104) +
      palm(262, 214, 0.86, '#3F8A55') + palm(24, 214, 0.8, '#3F7F4E') + path('M0 206 C160 192 420 194 680 204 V280 H0 Z', '#E7C48C') +
      // The gate tower.
      rect(82, 196, 128, 40, '#C98A4E') + path('M130 236 V212 C130 202 162 202 162 212 V236 Z', '#5B3420') + tiers.map(([w, y, c], t) => rect(146 - w / 2, y - 4, w, t < 5 ? 34 : 24, c) + rect(146 - w / 2 - 4, y - 6, w + 8, 5, '#A85F3A', 2) + rep(Math.round(w / 15), (i) => figure(146 - w / 2 + 9 + (i * (w - 18)) / (Math.round(w / 15) - 1), y + 17, ['#C8402F', '#2E7D6F', '#2E5FA8', '#8E3A7A'][(i + t) % 4]))).reverse().join('') + path('M120 62 C120 36 172 36 172 62 Z', '#D9925A') + rep(5, (i) => line(`M${126 + i * 10} 44 v-10`, '#F7C948', 3) + circle(126 + i * 10, 33, 3, '#F7C948')) +
      // The weaver's shed: silk on the line, a loom, coloured thread.
      path('M296 118 L330 92 H650 L676 118 Z', '#B9583C') + rep(14, (i) => line(`M${330 + i * 24} 94 L${308 + i * 27} 116`, '#8E3A20', 2, 0.5)) + rect(312, 116, 8, 122, '#7A4E32') + rect(652, 116, 8, 122, '#7A4E32') + silk(330, 58, '#C2185B', '#F2B53A', 74) + silk(396, 52, '#1F7A5C', '#F2B53A', 60) + silk(592, 52, '#4A3A9A', '#F2B53A', 76) +
      rect(452, 196, 8, 56, '#6B3F24') + rect(570, 196, 8, 56, '#6B3F24') + rect(446, 150, 8, 50, '#6B3F24') + rect(576, 150, 8, 50, '#6B3F24') + rect(440, 146, 150, 8, '#8A5A34', 3) + rep(23, (i) => line(`M${462 + i * 4.8} 156 V214`, i % 2 ? '#F7D27A' : '#E0567A', 1.6)) + rect(456, 212, 118, 26, '#C2185B') + rep(7, (i) => path(`M${468 + i * 15.6} 219 l5 6 l-5 6 l-5 -6 Z`, '#F7D27A')) + rect(448, 176, 134, 7, '#8A5A34', 3) + rect(444, 236, 142, 8, '#8A5A34', 3) + path('M500 192 L540 192 L532 199 H508 Z', '#E9C48A') +
      // The weaver, seen from behind his work.
      circle(516, 128, 0, '#000000') + rep(4, (i) => at([350, 384, 418, 628][i], 252, 1, circle(0, 0, 13, ['#E0567A', '#F2B53A', '#2E7D6F', '#C8402F'][i]) + line('M-9 -5 q9 7 18 0 M-11 2 q11 8 22 0', '#FFFFFF', 1.8, 0.7))) + line('M362 254 q30 18 60 4 q40 -14 80 -14', '#E0567A', 2.4),
  );
})();

const prayagraj = (() => {
  const gull = (x: number, y: number, k: number) => at(x, y, k, path('M0 0 C-10 -14 -26 -18 -40 -10 C-26 -10 -14 -4 -6 6 C4 10 14 8 20 2 C12 0 6 -2 0 0 Z M2 0 C8 -16 22 -24 38 -20 C24 -14 16 -6 10 4 Z', '#FFFFFF') + path('M20 2 l9 2 l-9 3 Z', '#F2A31B') + circle(15, 1, 1.6, '#23213A'));
  const boat = (x: number, y: number, k: number, hull: string, c: string) => at(x, y, k, path('M-70 -16 C-44 -6 44 -6 76 -22 C60 10 38 16 -2 16 C-40 16 -60 6 -70 -16 Z', hull) + line('M-68 -14 C-42 -4 44 -4 74 -20', '#F7C948', 4) + rep(3, (i) => circle(-26 + i * 24, -34, 8, ['#8F5B3A', '#A8683F', '#7A4A30'][i]) + path(`M${-37 + i * 24} -8 C${-37 + i * 24} -30 ${-15 + i * 24} -30 ${-15 + i * 24} -8 Z`, [c, '#FFFFFF', '#F2A31B'][i])) + line('M46 -34 L66 20', '#7A4E32', 4));
  return scene(
    'prayagraj',
    '#F3A46C',
    '#FDE9C4',
    sun(330, 92, 28) + cloud(100, 34, 1.1, '#FFFFFF', 0.55) + cloud(500, 44, 1, '#FFFFFF', 0.5) +
      path('M0 128 C120 116 260 122 380 122 C500 122 600 118 680 122 V160 H0 Z', '#B59A6E') +
      // The old fort above the Yamuna.
      rect(452, 82, 228, 52, '#C4714E') + rep(16, (i) => rect(452 + i * 14.5, 74, 9, 10, '#C4714E', 2)) + rep(3, (i) => path(`M${470 + i * 86} 134 V74 C${470 + i * 86} 60 ${506 + i * 86} 60 ${506 + i * 86} 74 V134 Z`, '#D98962') + rep(4, (j) => rect(471 + i * 86 + j * 9, 58, 6, 9, '#D98962', 1)) + rect(484 + i * 86, 88, 8, 16, '#8E3B34', 4)) + rect(452, 104, 228, 4, '#8E3B34', 1) +
      rep(7, (i) => path(`M${26 + i * 44} 134 L${44 + i * 44} ${104 - (i % 3) * 6} L${62 + i * 44} 134 Z`, ['#FFFFFF', '#F2A31B', '#E0662B'][i % 3]) + line(`M${44 + i * 44} ${104 - (i % 3) * 6} v-14`, '#7A4E32', 2) + path(`M${44 + i * 44} ${90 - (i % 3) * 6} l13 5 l-13 5 Z`, '#C8402F')) +
      // Two rivers of two colours, and one river after them.
      path('M0 134 H680 V280 H0 Z', '#D8CDB0') + path('M0 144 C140 142 250 154 344 178 C372 200 380 240 384 280 H0 Z', '#E4EAD9') + path('M680 144 C560 142 450 152 344 178 C326 204 318 240 314 280 H680 Z', '#3F8F9A') + path('M344 178 C326 204 318 240 314 280 H384 C380 240 372 200 344 178 Z', '#8FC0B8') + line('M344 180 C340 204 352 226 346 250 C342 262 348 272 346 280', '#FFFFFF', 4, 0.8) +
      ripples('#B9C9B0', [[40, 160, 60], [150, 172, 60], [20, 214, 60], [230, 232, 50], [120, 262, 70]]) + ripples('#8CC6CB', [[560, 160, 70], [440, 176, 60], [600, 206, 50], [420, 238, 60], [560, 266, 80]]) +
      boat(170, 206, 0.8, '#2E5FA8', '#C8402F') + boat(468, 220, 0.86, '#7A3B2A', '#2E7D4F') + gull(286, 146, 0.8) + gull(390, 132, 0.62) + gull(232, 170, 0.55) + gull(408, 176, 0.6) +
      rep(5, (i) => at([84, 262, 330, 446, 392][i], [252, 262, 230, 262, 256][i], 0.8, path('M-12 0 C-8 9 8 9 12 0 Z', '#5E8A48') + circle(-4, -3, 4, '#F2A31B') + circle(4, -3, 4, '#E0567A') + path('M0 -16 C5 -10 4 -5 0 -5 C-4 -5 -5 -10 0 -16 Z', '#FFD35C'))),
  );
})();

const pune = (() => {
  const bundle = (x: number, y: number, w: number, c: string) => rect(x, y - 13, w, 13, c, 4) + rect(x + w * 0.24, y - 13, 4, 13, '#F7E3B0') + rect(x + w * 0.68, y - 13, 4, 13, '#F7E3B0');
  const shelf = (x: number) => rect(x, 26, 168, 196, '#7A4A2C') + rect(x + 8, 34, 152, 184, '#5B3420') + rep(4, (r) => rect(x + 4, 76 + r * 46, 160, 7, '#8F5B36') + rep(3, (i) => bundle(x + 14 + i * 49, 76 + r * 46, 44, ['#C8402F', '#B4532E', '#D98A2B', '#9A3324'][(i + r) % 4]) + ((i + r) % 4 !== 3 ? bundle(x + 17 + i * 49, 62 + r * 46, 38, ['#D98A2B', '#9A3324', '#C8402F'][(i + r) % 3]) : '')));
  const leaf = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})">` + rect(-112, -13, 224, 26, '#C99B55', 5) + rect(-112, -15, 224, 25, '#F0D79C', 5) + rep(4, (i) => line(`M-102 ${-9 + i * 5} H-40 M-26 ${-9 + i * 5} H26 M40 ${-9 + i * 5} H102`, '#6B4A2A', 1.7, 0.85)) + circle(-33, -2, 3.4, '#8A5A34') + circle(33, -2, 3.4, '#8A5A34') + '</g>';
  return scene(
    'pune',
    '#F0DDBB',
    '#E8CBA0',
    shelf(24) + shelf(488) +
      // The window: an old palace gate and the hills.
      rect(222, 26, 236, 166, '#7A4A2C', 8) + rect(232, 36, 216, 146, '#9AD0EA') + cloud(262, 52, 0.7) + path('M232 128 C262 96 290 112 316 102 C350 86 392 110 448 92 V182 H232 Z', '#7FA886') + path('M232 150 C300 138 380 142 448 146 V182 H232 Z', '#A9C67E') +
      path('M296 160 V96 H384 V160 Z', '#C9A574') + path('M284 162 V104 C284 92 312 92 312 104 V162 Z M368 162 V104 C368 92 396 92 396 104 V162 Z', '#B98F5E') + rect(296, 86, 88, 14, '#8A5A34') + rep(6, (i) => rect(300 + i * 14, 88, 8, 10, '#F0D79C', 1)) + path('M322 162 V126 C322 110 358 110 358 126 V162 Z', '#5B3420') + rep(3, (i) => rep(3, (j) => circle(330 + j * 10, 130 + i * 11, 1.8, '#C99B55'))) + line('M340 86 V62', '#7A4E32', 2.6) + path('M340 62 L366 70 L340 78 Z', '#F28A3C') + rect(338, 36, 5, 146, '#7A4A2C') + rect(222, 184, 236, 10, '#8F5B36', 3) +
      // The table, with a palm-leaf book under the lamp.
      path('M60 222 H620 L668 280 H12 Z', '#A86B3C') + rect(60, 218, 560, 7, '#C2834C', 2) + leaf(334, 244, -3) + leaf(352, 262, 2) + line('M301 243 C286 224 262 236 246 230', '#C8402F', 2.6) +
      at(160, 238, 1, rect(-16, -4, 32, 7, '#C98A2B', 3) + rect(-4, -34, 8, 32, '#E3A93C') + path('M-26 -34 C-18 -20 18 -20 26 -34 Z', '#E3A93C') + path('M0 -62 C11 -48 8 -36 0 -36 C-8 -36 -11 -48 0 -62 Z', '#FFD35C') + circle(0, -48, 30, '#FFD35C', 0.22)) +
      at(536, 240, 1, path('M-20 0 L-15 -30 H15 L20 0 Z', '#2E5FA8') + rect(-17, -34, 34, 6, '#4C7FD0', 3) + line('M4 -34 L22 -78', '#F7E3B0', 4) + path('M22 -78 C30 -92 40 -98 48 -100 C44 -84 34 -72 24 -70 Z', '#3F9A5A')) +
      bundle(222, 236, 0, '#C8402F'),
  );
})();

const gir = (() => {
  const teak = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 C2 -30 -4 -50 0 -84 M0 -48 L-22 -74 M0 -56 L22 -80', '#7A5A3C', 8) + circle(0, -100, 28, c) + circle(-28, -84, 21, c) + circle(28, -88, 23, c));
  const grass = (x: number, y: number, k: number, c: string) => at(x, y, k, path('M-20 0 C-18 -20 -24 -30 -30 -36 C-16 -30 -10 -18 -8 -4 C-8 -26 -6 -40 -2 -48 C2 -36 2 -18 0 -4 C4 -22 12 -34 24 -38 C16 -26 12 -14 12 0 Z', c));
  return scene(
    'gir',
    '#F7B65E',
    '#FFEFC4',
    sun(556, 70, 30) + birds(470, 46) + cloud(120, 30, 1.1, '#FFF6E0', 0.6) +
      path('M0 170 C90 120 170 144 250 132 C340 116 420 150 500 134 C580 120 640 134 680 128 V210 H0 Z', '#C59A5C') + rep(9, (i) => teak(30 + i * 78, 184 + (i % 2) * 6, 0.62, ['#9FA84A', '#C98A3A', '#8A9A44'][i % 3])) +
      path('M0 188 C160 174 420 176 680 186 V280 H0 Z', '#E3B75E') + path('M0 236 C200 216 460 224 680 230 V280 H0 Z', '#D3A24A') + teak(66, 238, 1.08, '#B98A3A') + teak(628, 236, 1.02, '#8A9A44') +
      // The well.
      `<ellipse cx="402" cy="214" rx="78" ry="17" fill="#8D8478"/>` + `<ellipse cx="402" cy="212" rx="60" ry="11" fill="#23344A"/>` + `<ellipse cx="396" cy="215" rx="36" ry="5" fill="#4C7FA8"/>` + path('M324 214 C326 236 332 252 338 258 H466 C472 252 478 236 480 214 C462 236 342 236 324 214 Z', '#A79C8C') + line('M334 238 C370 250 434 250 470 238 M356 232 V246 M388 236 V256 M420 236 V256 M450 230 V246 M372 248 V258 M404 250 V258 M436 248 V258', '#7C7264', 2.4) +
      // The lion, looking in.
      at(240, 254, 1.06, line('M-76 -58 C-104 -62 -108 -92 -96 -104', '#C98A3A', 7) + circle(-96, -106, 8, '#7A4524') + path('M-80 -62 C-70 -84 -20 -84 24 -82 L34 -40 C10 -30 -50 -26 -70 -32 C-82 -38 -86 -50 -80 -62 Z', '#E0A24A') + path('M-76 -46 L-80 0 H-62 L-54 -34 Z M-54 -36 L-54 0 H-38 L-36 -34 Z M8 -44 L8 0 H26 L30 -42 Z M28 -50 L38 0 H54 L46 -56 Z', '#D3923C') + path('M-80 0 h-6 q0 -7 8 -7 h16 v7 Z M8 0 h-6 q0 -7 8 -7 h16 v7 Z M38 0 h-4 q0 -7 8 -7 h12 v7 Z', '#E0A24A') +
        circle(48, -84, 37, '#8A4B22') + rep(12, (i) => circle(+(48 + Math.cos((i * Math.PI) / 6) * 34).toFixed(1), +(-84 + Math.sin((i * Math.PI) / 6) * 34).toFixed(1), 9.5, i % 2 ? '#8A4B22' : '#7A3F1C')) + circle(58, -82, 24, '#EDB45C') + circle(42, -105, 7, '#E0A24A') + circle(74, -103, 7, '#E0A24A') + `<ellipse cx="68" cy="-72" rx="14" ry="10.5" fill="#FBE3B4"/>` + path('M63 -80 H77 L70 -72 Z', '#5B2F1C') + line('M70 -72 V-67 q-5 5 -9 1 M70 -67 q5 5 9 1', '#5B2F1C', 2.2) + circle(54, -88, 2.9, '#2B1A12') + circle(72, -88, 2.9, '#2B1A12')) +
      // The hare, very calm.
      at(526, 256, 0.98, circle(-22, -12, 7, '#FFFFFF') + `<ellipse cx="0" cy="-20" rx="22" ry="20" fill="#CDB79C"/>` + circle(-2, -48, 14, '#D9C6AE') + path('M-10 -58 C-20 -88 -14 -100 -8 -98 C-2 -96 -2 -76 -3 -60 Z M0 -60 C2 -88 10 -100 15 -96 C20 -90 12 -72 7 -57 Z', '#D9C6AE') + path('M-9 -64 C-14 -82 -11 -92 -8 -91 C-5 -90 -5 -76 -6 -64 Z', '#F2B8B0') + circle(-8, -50, 2.4, '#2B1A12') + circle(4, -50, 2.4, '#2B1A12') + path('M-5 -44 h6 l-3 4 Z', '#C8605A') + `<ellipse cx="-4" cy="-16" rx="12" ry="13" fill="#F2E6D6"/>` + `<ellipse cx="-12" cy="-2" rx="10" ry="5" fill="#D9C6AE"/><ellipse cx="10" cy="-2" rx="10" ry="5" fill="#D9C6AE"/>` + line('M-14 -26 L-34 -34', '#D9C6AE', 7)) +
      grass(130, 272, 0.8, '#B98A34') + grass(320, 280, 0.6, '#C99A3E') + grass(596, 278, 0.9, '#B98A34') + grass(474, 280, 0.6, '#B98A34') + grass(30, 276, 0.9, '#C99A3E'),
  );
})();

const chitrakoot = (() => {
  const wall = '#FFF1DC';
  const temple = (x: number, y: number, k: number, c: string) => at(x, y, k, rect(-22, -34, 44, 34, wall) + path('M-24 -34 C-20 -60 -8 -74 0 -84 C8 -74 20 -60 24 -34 Z', c) + path('M4 -34 C10 -60 4 -76 0 -84 C8 -74 20 -60 24 -34 Z', '#23213A', 0.14) + path('M-8 0 V-16 C-8 -26 8 -26 8 -16 V0 Z', '#8E3B34') + line('M0 -84 V-104', '#7A4E32', 2.4) + path('M0 -104 L18 -98 L0 -92 Z', '#E0662B'));
  const tree = (x: number, y: number, k: number, c: string, d: string) => at(x, y, k, path('M-7 0 C-3 -30 -8 -50 -4 -70 H6 C8 -50 4 -30 9 0 Z', '#7A4E32') + circle(0, -98, 36, c) + circle(-32, -78, 26, c) + circle(32, -80, 28, c) + circle(10, -106, 20, d) + circle(-24, -88, 14, d) + circle(36, -90, 12, d));
  return scene(
    'chitrakoot',
    '#83C6DE',
    '#EFF7E2',
    sun(110, 56, 22) + cloud(200, 28, 1) + cloud(520, 36, 1.1) + birds(420, 70) +
      path('M-20 190 C40 90 130 80 200 128 C260 60 380 56 440 126 C500 96 600 90 700 170 V210 H-20 Z', '#6DA878') + path('M200 128 C260 60 380 56 440 126 C420 150 260 170 200 128 Z', '#5A9A6C') + rep(16, (i) => circle(20 + i * 42, 168 + ((i * 13) % 16), 18, i % 2 ? '#4F8F60' : '#5FA06C')) +
      path('M380 206 C480 190 600 188 680 192 V280 H380 Z', '#E9CF9E') + temple(476, 198, 0.86, '#E8A15A') + temple(532, 196, 1.04, '#F0C27B') + temple(592, 198, 0.86, '#D9775A') + temple(646, 198, 0.96, '#E8A15A') + rep(4, (i) => rect(428 - i * 10, 198 + i * 8, 260 + i * 10, 8, ['#F3DDB4', '#DDBB85', '#F0D5A6', '#D3AE78'][i])) +
      // The Mandākinī.
      path('M0 212 C150 200 260 206 380 214 C470 226 580 228 680 230 V252 C520 250 440 256 330 250 C200 242 110 236 0 246 Z', '#4F9FB4') + ripples('#CDE9EE', [[80, 222, 50], [240, 226, 60], [430, 238, 60], [580, 240, 50], [350, 234, 30]]) + rowboat(520, 238, 0.62, '#7A3B2A', '#F7C948') +
      path('M0 242 C110 232 200 240 330 252 C440 262 560 252 680 254 V280 H0 Z', '#8CBF66') + tree(40, 262, 0.94, '#3F8A55', '#5FA86A') +
      // The leaf hut.
      at(168, 256, 1.02, rect(-50, -52, 100, 52, '#C99B5E') + rep(9, (i) => line(`M${-44 + i * 11} -50 V-2`, '#A97A42', 2.4)) + path('M-74 -44 L-16 -100 H18 L76 -44 C40 -52 -40 -52 -74 -44 Z', '#7FA04E') + rep(8, (i) => line(`M${-12 + i * 4} -98 L${-62 + i * 18} -50`, '#5E8238', 2.6)) + path('M-14 0 V-30 C-14 -42 16 -42 16 -30 V0 Z', '#5B3420') + circle(40, -14, 9, '#C8703A') + rect(33, -24, 14, 4, '#A9562A', 2)) +
      // The sandals, on a flat stone.
      at(338, 262, 1, path('M-58 4 C-54 -16 54 -16 58 4 C50 14 -50 14 -58 4 Z', '#B8AFA0') + path('M-50 -2 C-40 -14 40 -14 50 -2 C36 4 -36 4 -50 -2 Z', '#D3CABB') + rep(2, (i) => at(-15 + i * 31, -8 - i * 2, 0.96, path('M-15 5 C-19 -5 -11 -11 -1 -9 C9 -7 17 -3 18 3 C16 9 -11 11 -15 5 Z', '#A9622E') + path('M-15 5 C-11 10 16 9 18 3 L18 7 C16 13 -11 15 -15 9 Z', '#7A4220') + line('M9 -3 V-10', '#E3A93C', 3.6) + circle(9, -13, 3.8, '#F7C948')))) + rep(4, (i) => circle(286 + i * 34, 268 + (i % 2) * 4, 3, i % 2 ? '#F7C948' : '#FFFFFF')) +
      // A deer comes to see.
      at(426, 262, 0.82, path('M-34 -44 C-24 -56 14 -54 24 -46 L36 -74 L48 -70 L38 -34 C28 -24 -16 -24 -32 -28 Z', '#C98A52') + path('M-32 -32 L-34 0 H-28 L-22 -28 Z M-18 -28 L-18 0 H-12 L-10 -28 Z M16 -30 L18 0 H24 L26 -30 Z M28 -36 L32 0 H38 L36 -38 Z', '#A96C3A') + path('M36 -76 C38 -88 54 -90 66 -80 C70 -76 64 -70 56 -70 L42 -66 Z', '#C98A52') + path('M38 -82 L26 -92 L42 -88 Z', '#C98A52') + line('M44 -86 C40 -100 46 -108 44 -116 M42 -100 L34 -108 M50 -86 C52 -100 60 -106 58 -114 M53 -98 L62 -102', '#7A4E32', 2.8) + circle(54, -80, 2, '#23213A') + circle(67, -78, 2.2, '#23213A') + rep(6, (i) => circle(-22 + i * 9, -44 + (i % 2) * 7, 2.2, '#FBE9CE'))),
  );
})();

const rameswaram = (() => {
  const coach = (x: number, c: string) => rect(x, 118, 62, 22, c, 4) + rect(x, 131, 62, 4, '#F7C948') + rep(5, (i) => rect(x + 6 + i * 11, 122, 7, 7, '#EAF6FB', 1));
  return scene(
    'rameswaram',
    '#59B4DE',
    '#FFF1D0',
    sun(320, 52, 24) + cloud(200, 34, 1) + cloud(420, 60, 0.9) + birds(236, 92) +
      rect(0, 172, 680, 108, '#1F9FB8') + path('M0 172 H680 V196 C500 206 200 190 0 204 Z', '#3FB6C6') + path('M288 172 H352 L392 280 H248 Z', '#FFF3C9', 0.3) +
      // The island and its temple tower.
      path('M520 186 C560 164 640 160 680 162 V200 C620 206 560 202 520 186 Z', '#E9CF9E') + rep(5, (i) => rect(592 + i * 4, 150 - i * 15, 66 - i * 8, 16, i % 2 ? '#F0D9A8' : '#E3BE7E') + rect(589 + i * 4, 149 - i * 15, 72 - i * 8, 3, '#B9803E')) + path('M607 88 C607 72 643 72 643 88 Z', '#E3BE7E') + rep(3, (i) => line(`M${616 + i * 9} 77 v-7`, '#F7C948', 3)) + rect(618, 150, 14, 18, '#7A4524', 3) + palm(562, 184, 0.5, '#3F8A55') + palm(674, 178, 0.56, '#3F7F4E') +
      // The long bridge, with the part that opens for ships.
      line('M0 144 H560', '#5F6878', 7) + rep(20, (i) => rect(8 + i * 28, 146, 9, 44, '#C9CED6') + rect(5 + i * 28, 144, 15, 6, '#AEB5C0', 1) + rect(5 + i * 28, 188, 15, 5, '#E6F2F4', 1)) + rep(28, (i) => line(`M${i * 20} 140 v-5`, '#7B8494', 2)) +
      rect(396, 70, 9, 76, '#7B8494') + rect(472, 70, 9, 76, '#7B8494') + rect(390, 64, 97, 8, '#5F6878', 2) + line('M400 72 L476 110 M476 72 L400 110', '#7B8494', 3) + rect(384, 108, 108, 6, '#5F6878', 2) + line('M392 114 L410 138 L428 114 L446 138 L464 114 L482 138', '#7B8494', 3) +
      // The train.
      path('M330 140 V124 C330 118 334 116 340 116 H352 C366 116 374 128 376 140 Z', '#C8402F') + path('M350 121 H356 C363 122 367 127 369 131 H350 Z', '#EAF6FB') + coach(264, '#2E5FA8') + coach(198, '#2E5FA8') + coach(132, '#2E5FA8') + coach(66, '#2E5FA8') + coach(0, '#2E5FA8') +
      ripples('#BCE9EE', [[40, 218, 60], [180, 232, 70], [430, 214, 60], [560, 226, 70], [330, 262, 60], [60, 262, 50]]) +
      // Fishing boats, and shells on the sand.
      at(176, 246, 0.9, path('M-60 -12 C-40 -2 40 -2 64 -20 C52 8 34 14 -4 14 C-36 14 -52 6 -60 -12 Z', '#F2A31B') + line('M-58 -10 C-38 0 40 0 62 -18', '#C8402F', 4) + line('M0 -6 V-66', '#7A4E32', 4) + path('M4 -64 C34 -50 40 -28 34 -14 L4 -12 Z', '#FFFFFF') + path('M-4 -58 C-22 -44 -26 -28 -24 -14 L-4 -12 Z', '#FBE3C0')) +
      path('M400 280 C460 246 590 236 680 238 V280 Z', '#F3DDB0') + at(560, 262, 0.72, path('M-30 0 C-34 -22 -8 -34 14 -24 C32 -16 34 0 22 6 C6 14 -24 14 -30 0 Z', '#FFF6E6') + line('M-22 0 C-22 -14 0 -20 12 -12 C20 -6 14 2 4 0 C-4 -2 0 -10 6 -8', '#E0A48A', 3.4)) + at(628, 268, 0.6, path('M0 0 L-20 -18 C-14 -32 14 -32 20 -18 Z', '#F2B8A0') + line('M0 0 L-10 -24 M0 0 V-28 M0 0 L10 -24', '#D9826A', 2.4)) + circle(500, 268, 3, '#D9826A') + circle(594, 254, 2.6, '#C99B5E'),
  );
})();

const bithoor = (() => {
  // A sarus crane facing right, standing on y = 0.
  const crane = (x: number, y: number, k: number, flip: number, bow: boolean) =>
    `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})">` + line('M-4 -56 L-8 0 M8 -56 L10 0 M-8 0 h9 M10 0 h9', '#B0605A', 4) + path('M-46 -58 C-40 -84 0 -92 24 -78 C32 -70 22 -54 4 -50 C-16 -46 -36 -48 -46 -58 Z', '#B9C0CC') + path('M-52 -50 C-46 -70 -20 -76 2 -70 C-10 -54 -34 -48 -52 -50 Z', '#8E97A8') +
    (bow ? line('M18 -74 C42 -92 34 -118 52 -124', '#D8DDE5', 9) + circle(54, -126, 8.5, '#C8402F') + path('M59 -132 L86 -122 L58 -120 Z', '#6B7358') + circle(57, -128, 1.8, '#23213A') : line('M18 -74 C44 -96 14 -122 24 -146', '#D8DDE5', 9) + circle(26, -150, 8.5, '#C8402F') + path('M31 -156 L58 -152 L31 -144 Z', '#6B7358') + circle(29, -152, 1.8, '#23213A')) +
    '</g>';
  const reeds = (x: number, y: number, n: number, k: number) => rep(n, (i) => line(`M${x + i * 11} ${y} q${i % 2 ? 5 : -5} ${-24 * k} ${i % 2 ? 9 : -7} ${(-46 - (i % 3) * 10) * k}`, i % 2 ? '#5E8A48' : '#7A9A4E', 4)) + rep(Math.floor(n / 3), (i) => rect(x + 8 + i * 34, y - 62 * k + (i % 2) * 8, 7, 20, '#8A5A34', 3));
  return scene(
    'bithoor',
    '#E9836B',
    '#FFE3A8',
    sun(430, 116, 34, '#FFF0B8') + cloud(90, 36, 1.1, '#FFE3CE', 0.7) + cloud(530, 40, 1, '#FFE3CE', 0.6) + birds(300, 56, '#5A2A4A') +
      path('M0 160 C100 140 220 150 340 152 C470 154 580 140 680 146 V180 H0 Z', '#8E7A7E') + rep(14, (i) => circle(260 + i * 32, 154 - (i % 3) * 3, 12, '#6E7A6A')) +
      rect(0, 168, 680, 112, '#C98A7A') + rect(0, 168, 680, 60, '#E3A78A', 0) + path('M392 168 H470 L520 280 H344 Z', '#FFF0B8', 0.55) + ripples('#FFDCC0', [[300, 184, 60], [500, 192, 80], [240, 214, 60], [560, 226, 70], [300, 250, 40]]) +
      // The hermitage under its tree.
      path('M0 280 V188 C70 176 170 182 226 214 C254 232 262 262 270 280 Z', '#8CA85A') + path('M46 206 C52 160 40 130 50 96 H68 C74 130 64 160 76 206 Z', '#7A4E32') + rep(7, (i) => circle([14, 48, 90, 126, 34, 76, 112][i], [86, 58, 62, 92, 104, 98, 108][i], [36, 38, 38, 30, 30, 34, 26][i], i % 2 ? '#5C8A4A' : '#4C7A42')) + line('M20 120 V168 M104 122 V160 M126 116 V146', '#7A5A3C', 3) +
      at(150, 214, 0.86, rect(-34, -38, 68, 38, '#C99B5E') + path('M-50 -34 L0 -76 L50 -34 Z', '#A97A42') + rep(6, (i) => line(`M${-4 + i * 2} -72 L${-40 + i * 16} -38`, '#8A5F30', 2.4)) + path('M-10 0 V-22 C-10 -32 10 -32 10 -22 V0 Z', '#5B3420')) +
      // The poet, with a leaf and a pen.
      at(214, 262, 0.98, path('M-30 0 C-34 -14 34 -14 30 0 Z', '#E3862E') + path('M-17 -8 C-20 -46 20 -46 17 -8 Z', '#F2A03C') + circle(0, -54, 13, '#A8683F') + path('M-13 -56 C-14 -74 14 -74 13 -56 C8 -64 -8 -64 -13 -56 Z', '#F4F0E8') + circle(0, -74, 6, '#F4F0E8') + path('M-10 -50 C-10 -26 10 -26 10 -50 C6 -44 -6 -44 -10 -50 Z', '#F4F0E8') + circle(-5, -56, 1.6, '#23213A') + circle(5, -56, 1.6, '#23213A') + rect(-20, -18, 44, 8, '#F7E3B0', 2) + line('M12 -28 L22 -14', '#5B3420', 3)) +
      // The pair of cranes.
      path('M330 280 C400 252 560 246 680 250 V280 Z', '#A9B25E') + crane(440, 266, 0.98, 1, true) + crane(574, 264, 0.98, -1, false) + reeds(626, 280, 5, 1) + reeds(342, 282, 5, 0.8),
  );
})();

const kurukshetra = (() => {
  const horse = (x: number, y: number, k: number, c: string, d: string) =>
    at(x, y, k, path('M-48 -52 C-30 -64 10 -62 26 -58 C34 -74 42 -90 56 -98 L60 -108 L66 -98 C78 -92 88 -82 90 -76 C88 -70 80 -70 72 -74 C66 -70 60 -56 54 -44 C48 -34 30 -30 8 -32 C-14 -30 -40 -32 -48 -42 Z', c) + path('M26 -58 C34 -78 42 -92 56 -98 C48 -84 44 -66 42 -54 Z', d) + line('M-46 -50 C-64 -48 -62 -28 -70 -20', d, 7) + line('M-40 -38 L-52 -20 L-46 0 M-26 -34 L-30 -16 L-22 0 M34 -36 L54 -30 L50 -14 M44 -40 L70 -40 L72 -26', c, 9) + circle(72, -86, 2.4, '#23213A') + line('M60 -86 L76 -74 M40 -58 L8 -50 L-46 -48', '#C8402F', 3) + circle(50, -52, 4, '#F7C948'));
  const wheel = (x: number, y: number, r: number) => circle(x, y, r, '#8E3A20') + circle(x, y, r * 0.78, '#F7E3B0') + rep(6, (i) => line(`M${(x - Math.cos((i * Math.PI) / 6) * r * 0.8).toFixed(1)} ${(y - Math.sin((i * Math.PI) / 6) * r * 0.8).toFixed(1)} L${(x + Math.cos((i * Math.PI) / 6) * r * 0.8).toFixed(1)} ${(y + Math.sin((i * Math.PI) / 6) * r * 0.8).toFixed(1)}`, '#8E3A20', 3)) + circle(x, y, r * 0.24, '#F2B53A');
  return scene(
    'kurukshetra',
    '#F59A5C',
    '#FFEBC0',
    sun(340, 92, 40, '#FFF3C4') + rep(11, (i) => { const a = Math.PI + ((i + 0.5) * Math.PI) / 11; return line(`M${(340 + Math.cos(a) * 80).toFixed(1)} ${(100 + Math.sin(a) * 80).toFixed(1)} L${(340 + Math.cos(a) * 98).toFixed(1)} ${(100 + Math.sin(a) * 98).toFixed(1)}`, '#FFF3C4', 5, 0.8); }) + cloud(110, 34, 1.1, '#FFF1DE', 0.7) + cloud(500, 30, 1, '#FFF1DE', 0.7) + birds(216, 84, '#6B3420') +
      path('M0 176 C140 160 300 168 440 164 C540 162 620 168 680 164 V220 H0 Z', '#C98F5A') + rect(0, 190, 680, 90, '#B8C274') +
      // The great tank with its arches.
      path('M0 206 H680 V236 H0 Z', '#4F93B4') + ripples('#CFE6EF', [[70, 218, 50], [200, 226, 60], [420, 218, 60], [560, 226, 60]]) + rep(12, (i) => path(`M${8 + i * 58} 206 V188 C${8 + i * 58} 178 ${44 + i * 58} 178 ${44 + i * 58} 188 V206 H${38 + i * 58} V190 C${38 + i * 58} 184 ${14 + i * 58} 184 ${14 + i * 58} 190 V206 Z`, '#F3DDB4')) + rect(0, 204, 680, 5, '#E3BE7E') + path('M0 234 C200 224 480 228 680 234 V280 H0 Z', '#93B25C') +
      // The banyan, and someone blue by the road.
      path('M582 252 C590 200 574 170 588 128 H614 C624 170 610 200 626 252 Z', '#7A4E32') + rep(8, (i) => circle([540, 572, 610, 648, 676, 560, 600, 640][i], [110, 82, 72, 84, 112, 126, 116, 124][i], [30, 34, 36, 36, 32, 26, 34, 30][i], i % 2 ? '#4C8A4E' : '#3F7A46')) + line('M556 146 V196 M570 148 V214 M638 146 V210 M652 142 V188', '#7A5A3C', 3) +
      at(74, 262, 0.92, line('M34 -26 C54 -28 58 -44 54 -56', '#3E63B0', 10) + path('M-14 -40 C0 -48 28 -44 38 -34 C42 -20 34 -14 20 -14 H-8 C-18 -20 -20 -32 -14 -40 Z', '#4C78CC') + path('M-10 -18 V0 H-3 L0 -16 Z M4 -16 V0 H11 L12 -16 Z M22 -16 V0 H29 L32 -18 Z', '#3E63B0') + path('M-36 -52 L-32 -72 L-22 -60 H-14 L-6 -72 L-2 -52 C-2 -40 -12 -34 -19 -30 C-26 -34 -36 -40 -36 -52 Z', '#4C78CC') + path('M-27 -44 C-24 -34 -14 -34 -11 -44 L-19 -30 Z', '#DCE8FA') + circle(-26, -51, 2.6, '#1B1B2E') + circle(-12, -51, 2.6, '#1B1B2E') + circle(-19, -34, 3, '#1B1B2E')) +
      // The chariot.
      at(300, 0, 1, rect(-170, 252, 330, 12, '#D9B98A', 3) + rect(-184, 262, 358, 18, '#C4A06E', 3)) + at(12, 0, 1, horse(330, 252, 0.92, '#E4DCCF', '#B9AE9E') + horse(316, 254, 0.98, '#FFFFFF', '#D3CABB') + line('M196 224 L356 212', '#8E3A20', 6) + path('M122 226 C122 200 130 190 142 188 H214 C222 196 224 212 222 228 Z', '#C8402F') + path('M126 220 H222 V228 H124 Z', '#F2B53A') + rep(5, (i) => circle(142 + i * 17, 206, 4, '#F7C948')) + line('M140 188 V126 M206 188 V126', '#8E3A20', 4) + path('M124 128 C140 96 206 96 222 128 Z', '#F2B53A') + path('M173 104 C196 104 214 114 222 128 H173 Z', '#D9922B') + rep(7, (i) => path(`M${126 + i * 13.7} 127 h13 l-6.5 11 Z`, i % 2 ? '#C8402F' : '#FFFFFF')) + line('M173 104 V54', '#7A4E32', 3.4) + path('M173 54 C190 48 198 62 218 56 L210 66 L218 76 C198 82 190 68 173 74 Z', '#E0662B') +
        circle(160, 158, 9, '#A8683F') + path('M147 188 C147 166 173 166 173 188 Z', '#F7E3B0') + path('M150 154 C152 144 168 144 170 154 Z', '#F2B53A') + circle(192, 160, 9, '#5C7FB8') + path('M180 190 C180 168 206 168 206 190 Z', '#F2C53A') + path('M183 156 C184 146 200 146 201 156 Z', '#F2B53A') + line('M197 150 q8 -10 5 -16', '#2E7D6F', 3.6) + line('M202 176 L238 206', '#5C7FB8', 5) + wheel(150, 230, 24) + wheel(206, 230, 24)) +
      // A conch in the grass.
      at(478, 266, 0.7, path('M-34 2 C-30 -22 2 -30 26 -18 C40 -10 40 2 28 8 C8 16 -24 14 -34 2 Z', '#FFFFFF') + line('M-26 2 C-20 -12 2 -18 16 -10 C24 -4 18 4 8 2', '#E6A98A', 3.4) + path('M26 -18 L46 -26 L38 -6 Z', '#F2D9C4')),
  );
})();

const bharatpur = (() => {
  const wood = '#7A5236';
  const tree = (x: number, y: number, k: number) =>
    at(x, y, k, line('M0 6 C-4 -30 6 -50 0 -78 M0 -40 C-16 -58 -30 -62 -40 -74 M0 -50 C18 -66 32 -66 42 -82 M-20 -58 L-24 -84 M22 -64 L20 -92', wood, 6) + path('M-62 -80 C-66 -100 -30 -108 -14 -100 C0 -118 44 -116 50 -98 C70 -96 70 -78 50 -78 C20 -70 -30 -70 -62 -80 Z', '#6E9A55') + path('M-40 -84 C-30 -98 20 -100 40 -88 C20 -82 -20 -80 -40 -84 Z', '#8DB56A'));
  const stork = (x: number, y: number, k: number) =>
    at(x, y, k, line('M-3 0 V-20 M4 0 V-20', '#D9788A', 2.4) + path('M-16 -28 C-12 -42 10 -42 16 -30 C10 -16 -8 -16 -16 -28 Z', '#FFFFFF') + path('M-18 -28 C-8 -34 4 -32 10 -24 C0 -18 -12 -20 -18 -28 Z', '#3B3A4A') + line('M13 -32 C22 -40 12 -50 20 -56', '#FFFFFF', 5) + circle(21, -57, 4, '#E98A5B') + line('M24 -56 L40 -50', '#F2B53A', 3.4));
  const dove = (x: number, y: number, k: number) =>
    at(x, y, k, path('M-16 0 C-8 -8 6 -8 14 -2 L20 0 L14 3 C6 8 -6 8 -16 0 Z M-14 0 L-26 -5 L-24 6 Z', '#F4F2F7') + path('M-6 -4 C-12 -20 -4 -28 4 -30 C6 -18 6 -10 4 -4 Z', '#C9CDE0') + circle(13, -2, 1.3, '#23213A'));
  return scene(
    'bharatpur',
    '#F7B98B',
    '#FDEBCB',
    sun(520, 100, 28) + path('M0 176 C90 160 180 170 270 166 C400 160 540 172 680 162 V200 H0 Z', '#8FB08A') + rect(0, 188, 680, 92, '#8FBCC4') + path('M440 188 H600 L630 280 H400 Z', '#FDEBCB', 0.4) +
      tree(118, 206, 1.05) + tree(604, 208, 1) + tree(438, 200, 0.6) + stork(92, 128, 0.62) + stork(596, 112, 0.6) +
      // Doves lifting the fowler's net together.
      line('M232 70 C250 120 392 124 420 62 M232 70 C270 88 380 86 420 62 M262 80 L276 108 M300 84 L304 114 M340 84 L340 115 M382 78 L374 108 M244 90 C290 106 370 104 408 84 M262 80 L304 114 M300 84 L276 108 M300 84 L340 115 M340 84 L304 114 M340 84 L374 108 M382 78 L340 115', '#8A5A34', 1.8, 0.8) +
      dove(236, 62, 0.9) + dove(274, 74, 0.9) + dove(318, 76, 1) + dove(364, 72, 0.9) + dove(410, 54, 0.95) + dove(298, 44, 0.75) + dove(350, 40, 0.75) +
      ripples('#E3F1F0', [[60, 226, 70], [210, 244, 60], [330, 222, 60], [500, 250, 80], [420, 268, 50]]) + stork(236, 246, 1) + stork(520, 238, 0.86) +
      rep(9, (i) => line(`M${24 + i * 8} 280 q${(i % 3) * 3 - 3} -26 ${(i % 4) * 4 - 6} -${36 + (i % 3) * 10}`, '#6E8F4E', 3)) + rep(9, (i) => line(`M${590 + i * 9} 280 q${(i % 3) * 3 - 3} -24 ${(i % 4) * 4 - 6} -${32 + (i % 3) * 10}`, '#5C8248', 3)) +
      rep(5, (i) => at(340 + i * 22, 262 - (i % 2) * 8, 1, path('M-11 0 C-8 -4 8 -4 11 0 C8 4 -8 4 -11 0 Z', '#5F9A6A'))) + circle(362, 249, 4, '#E98AA8') + circle(406, 249, 4, '#E98AA8'),
  );
})();

const gwalior = (() => {
  const wall = '#E2B26C';
  const shade = '#C68F4B';
  const blue = '#2F7FB0';
  const turret = (x: number) =>
    path(`M${x - 20} 152 L${x - 16} 70 H${x + 16} L${x + 20} 152 Z`, wall) + path(`M${x + 4} 70 H${x + 16} L${x + 20} 152 H${x + 6} Z`, shade) + rect(x - 18, 84, 36, 5, blue) + rect(x - 19, 112, 38, 5, blue) + rep(4, (i) => path(`M${x - 13 + i * 8.6} 95 l4 6 l-4 6 l-4 -6 Z`, blue)) +
    rect(x - 20, 66, 40, 6, shade, 2) + rep(3, (i) => rect(x - 14 + i * 12, 50, 4, 17, wall)) + path(`M${x - 17} 51 C${x - 16} 28 ${x + 16} 28 ${x + 17} 51 Z`, '#D9A254') + line(`M${x} 34 V20`, '#7A4E32', 2.4) + circle(x, 20, 3, '#F7C948');
  const parrot = (x: number, y: number, flip: number) =>
    `<g transform="translate(${x} ${y}) scale(${flip} 1)">${path('M-4 26 L-14 58 L0 34 Z', '#1F7A4F') + path('M-14 6 C-14 -18 12 -20 14 0 C16 20 4 34 -6 32 C-14 28 -14 16 -14 6 Z', '#3FA764') + path('M-12 6 C-4 4 4 14 -2 30 C-12 28 -14 16 -12 6 Z', '#2B8A53') + circle(4, -8, 11, '#4DB872') + path('M12 -12 C22 -12 22 -2 15 0 C14 -4 12 -6 11 -8 Z', '#E0463A') + circle(6, -10, 2, '#23213A') + line('M-5 0 C0 4 8 4 13 0', '#E0567A', 2.4)}</g>`;
  return scene(
    'gwalior',
    '#79C0E6',
    '#FFF0D0',
    sun(92, 58, 22) + cloud(560, 32, 1) + cloud(196, 40, 0.8) + birds(330, 40) +
      path('M0 214 C40 190 60 160 110 150 H640 C660 170 670 190 680 200 V280 H0 Z', '#C99A6A') + path('M110 150 H640 C650 158 655 168 660 176 C560 168 480 184 380 176 C280 170 180 184 84 176 C92 164 100 154 110 150 Z', '#E0B587') + rep(12, (i) => line(`M${120 + i * 44} ${178 + (i % 3) * 5} q${(i % 2) * 8 - 4} 14 ${(i % 3) * 4 - 4} 30`, '#A97A4C', 3, 0.5)) +
      // The palace of Man Singh along the edge of the rock.
      rect(196, 92, 420, 60, wall) + rect(196, 126, 420, 26, shade, 0) + rect(196, 98, 420, 6, blue) + rep(24, (i) => path(`M${206 + i * 17.4} 108 l5 6 l-5 6 l-5 -6 Z`, i % 2 ? '#F3C94F' : blue)) + rep(20, (i) => path(`M${204 + i * 20.6} 150 V138 C${204 + i * 20.6} 130 ${214 + i * 20.6} 130 ${214 + i * 20.6} 138 V150 Z`, '#8A5A2E')) + rep(28, (i) => rect(198 + i * 15, 85, 9, 8, wall, 2)) +
      turret(212) + turret(312) + turret(412) + turret(512) + turret(604) +
      path('M0 236 C160 208 330 224 460 226 C560 228 630 214 680 220 V280 H0 Z', '#8DB466') + rep(9, (i) => circle(250 + i * 48, 236 + (i % 3) * 7, 13 + (i % 3) * 4, i % 2 ? '#5C9250' : '#6FA45B')) +
      // Two parrots on one branch.
      line('M-4 196 C50 186 110 196 182 184', '#7A4E32', 9) + line('M120 192 C140 180 150 174 168 158', '#7A4E32', 5) + rep(7, (i) => at([20, 44, 150, 170, 186, 172, 140][i], [180, 202, 172, 152, 182, 200, 202][i], 1, `<g transform="rotate(${[-40, 30, -20, -60, 10, 50, 80][i]})">${path('M0 0 C8 -9 22 -8 28 0 C22 8 8 9 0 0 Z', i % 2 ? '#4E9A56' : '#66AE5F')}</g>`)) + parrot(70, 158, 1) + parrot(120, 158, -1),
  );
})();

const almora = (() => {
  const house = (x: number, y: number, k: number, wall: string) =>
    at(x, y, k, rect(-40, -44, 80, 44, wall) + path('M-50 -42 L-32 -70 H32 L50 -42 Z', '#6B7486') + path('M-50 -42 L-32 -70 H32 L36 -64 H-28 L-42 -42 Z', '#8993A6') + rep(3, (i) => rect(-32 + i * 24, -36, 16, 18, '#7A4326', 2) + rect(-29 + i * 24, -33, 4, 12, '#2F2A3A') + rect(-23 + i * 24, -33, 4, 12, '#2F2A3A')) + rect(-7, -15, 14, 15, '#7A4326', 1) + line('M-40 -17 H40', '#B98A5C', 2));
  const deodar = (x: number, y: number, k: number, c: string) => at(x, y, k, rect(-3, -8, 6, 10, '#6B4630') + path('M0 -96 L12 -74 L6 -75 L20 -52 L10 -54 L28 -28 L14 -31 L32 -4 H-32 L-14 -31 L-28 -28 L-10 -54 L-20 -52 L-6 -75 L-12 -74 Z', c));
  return scene(
    'almora',
    '#6FAEE0',
    '#FCE9DC',
    sun(120, 62, 20) + cloud(516, 26, 0.8) + birds(210, 60) +
      path('M-10 176 L60 118 L112 142 L184 82 L232 110 L306 40 L352 76 L384 62 L456 116 L520 84 L598 134 L690 100 V200 H-10 Z', '#A8B8DE') + path('M306 40 L352 76 L384 62 L430 97 L408 94 L392 108 L368 88 L346 104 L322 82 L300 96 L276 86 L258 90 Z M184 82 L232 110 L212 108 L196 118 L178 102 L158 112 L150 110 Z M520 84 L574 118 L548 112 L530 122 L512 106 L490 112 L476 108 Z M60 118 L92 133 L68 134 L52 142 L36 138 Z', '#FFFFFF') +
      path('M0 176 C120 146 240 176 360 168 C500 158 600 176 680 160 V280 H0 Z', '#7FA58E') + path('M0 206 C140 172 270 198 400 196 C520 194 610 200 680 190 V280 H0 Z', '#6E9C68') +
      // Terraced fields.
      rep(6, (i) => path(`M0 ${218 + i * 11} C120 ${196 + i * 12} 260 ${214 + i * 11} 400 ${212 + i * 11} C520 ${210 + i * 11} 600 ${214 + i * 11} 680 ${206 + i * 11} V280 H0 Z`, ['#A9C96B', '#8DB95C', '#BBD67E', '#94BE60', '#C7DB87', '#86B257'][i])) + rep(6, (i) => line(`M0 ${218 + i * 11} C120 ${196 + i * 12} 260 ${214 + i * 11} 400 ${212 + i * 11} C520 ${210 + i * 11} 600 ${214 + i * 11} 680 ${206 + i * 11}`, '#5E8A44', 2, 0.5)) +
      house(300, 216, 0.72, '#F3E6CF') + house(384, 224, 0.86, '#FBF3E2') + house(242, 238, 0.9, '#EED9B8') + house(476, 244, 1, '#F3E6CF') +
      // A man with a goat on his shoulders, down on the path.
      path('M280 280 C330 252 350 262 372 246 L384 248 C372 266 350 268 318 280 Z', '#E9D6AE') + at(346, 268, 0.95, line('M-4 0 V-14 M4 0 V-14', '#8F5B3A', 4) + path('M-9 -12 C-9 -34 9 -34 9 -12 Z', '#FFFFFF') + circle(0, -38, 7, '#8F5B3A') + path('M-14 -32 C-8 -40 10 -40 16 -33 L14 -27 C6 -31 -6 -31 -12 -27 Z', '#5B4A42') + circle(19, -35, 4.6, '#5B4A42') + line('M18 -39 L15 -45 M21 -39 L22 -45', '#5B4A42', 1.8) + line('M-11 -28 V-20 M12 -28 V-20', '#5B4A42', 2.6)) +
      deodar(70, 230, 1.05, '#2F6B4C') + deodar(120, 244, 0.8, '#3B7D58') + deodar(30, 256, 0.95, '#28593F') + deodar(610, 226, 1.05, '#2F6B4C') + deodar(566, 236, 0.76, '#3B7D58') + deodar(650, 254, 1, '#28593F') + rep(7, (i) => circle(150 + i * 12, 262 + (i % 3) * 5, 3.4, '#D8344A')),
  );
})();

const nilgiri = (() => {
  const elephant = (x: number, y: number, k: number, c: string, d: string) =>
    at(x, y, k, path('M-40 0 V-30 C-44 -62 -14 -68 8 -62 C16 -74 44 -72 46 -50 C48 -34 44 -24 46 -8 C46 -2 38 -2 38 -8 C38 -18 36 -26 32 -30 C28 -28 24 -28 20 -30 V0 H8 V-20 H-22 V0 Z', c) + path('M12 -60 C2 -52 2 -34 14 -30 C24 -34 26 -52 20 -62 Z', d) + circle(34, -50, 2, '#23213A') + path('M36 -34 C44 -30 52 -30 56 -36 C52 -34 46 -36 40 -40 Z', '#FFFFFF') + line('M-41 -38 q-7 12 -3 22', d, 3));
  const teaRow = (y: number, h: number, c: string) => rep(24, (i) => path(`M${i * 30 - 14} ${y + h} C${i * 30 - 14} ${y - 4} ${i * 30 + 14} ${y - 4} ${i * 30 + 14} ${y + h} Z`, c));
  const tall = (x: number, y: number, k: number) => at(x, y, k, line('M0 0 C2 -40 -2 -70 0 -120', '#D8CDBB', 6) + path('M-4 -96 C-26 -100 -26 -124 -8 -128 C-8 -148 14 -148 14 -130 C32 -124 26 -100 6 -98 Z', '#5E9A72') + path('M-2 -64 C-18 -66 -18 -82 -4 -84 Z M2 -76 C18 -78 20 -92 6 -96 Z', '#6FAA80'));
  return scene(
    'nilgiri',
    '#8FC4E8',
    '#F1F4EA',
    sun(560, 58, 22) + cloud(80, 34, 1) + cloud(400, 28, 0.8) +
      path('M0 150 C70 96 130 90 190 128 C260 70 340 66 410 116 C480 80 580 84 680 130 V220 H0 Z', '#8FB1DC') + path('M0 172 C90 126 190 132 270 158 C360 118 470 124 540 152 C600 140 650 144 680 156 V230 H0 Z', '#6E97C8') + path('M0 194 C130 160 260 176 360 182 C480 188 590 166 680 180 V280 H0 Z', '#6FA573') +
      // The mountain railway on its stone bridge.
      rect(318, 168, 322, 9, '#B7A58C') + rep(6, (i) => path(`M${326 + i * 52} 177 H${378 + i * 52} V214 H${370 + i * 52} C${370 + i * 52} ${190} ${334 + i * 52} ${190} ${334 + i * 52} 214 H${326 + i * 52} Z`, '#A08C72')) +
      at(0, 0, 1, rep(3, (i) => rect(390 + i * 58, 138, 52, 26, '#2E6FB5', 4) + rect(390 + i * 58, 138, 52, 7, '#F6E7C0', 3) + rep(4, (j) => rect(395 + i * 58 + j * 11.4, 148, 8, 8, '#FFF6D8', 1)) + circle(402 + i * 58, 166, 4, '#23213A') + circle(430 + i * 58, 166, 4, '#23213A')) + rect(334, 142, 46, 22, '#26324A', 4) + rect(362, 130, 20, 34, '#26324A', 3) + rect(366, 135, 12, 10, '#F6E7C0', 1) + rect(340, 128, 8, 16, '#26324A', 2) + circle(344, 166, 5, '#C8402F') + circle(358, 166, 5, '#C8402F') + circle(373, 166, 5, '#C8402F') + rep(4, (i) => circle(338 - i * 14, 118 - i * 7, 8 + i * 3, '#FFFFFF', 0.75 - i * 0.12))) +
      path('M0 212 C160 190 300 214 420 212 C540 210 620 204 680 210 V280 H0 Z', '#5F9A56') + teaRow(220, 18, '#7DB85F') + teaRow(236, 20, '#6AA952') + teaRow(254, 26, '#58994A') +
      tall(64, 226, 0.95) + tall(100, 232, 0.76) + tall(642, 226, 0.7) +
      // The herd goes round by the other path, past the mice.
      path('M120 280 C200 246 330 262 430 238 L470 242 C380 268 280 262 220 280 Z', '#D9BE93') + elephant(214, 262, 0.92, '#8D95A6', '#737B8E') + elephant(312, 256, 0.78, '#9AA2B2', '#7F879A') + elephant(388, 250, 0.46, '#8D95A6', '#737B8E') +
      rep(3, (i) => at(500 + i * 30, 262 + (i % 2) * 6, 1, path('M-9 0 C-8 -10 6 -11 10 -2 L12 0 Z', '#7A6252') + circle(5, -9, 3, '#C99A8A') + circle(8, -4, 1, '#23213A') + line('M-9 -1 q-8 1 -10 -5', '#7A6252', 1.8))),
  );
})();

const surat = (() => {
  const ship = (x: number, y: number, k: number, sail: string, stripe: string) =>
    at(x, y, k, path('M-70 -16 C-40 -4 40 -4 78 -24 C70 6 46 18 0 18 C-44 18 -62 4 -70 -16 Z', '#8A5230') + line('M-68 -14 C-38 -2 40 -2 76 -22', '#F2B53A', 4) + line('M-4 -8 V-112 M44 -14 V-84', '#6B4630', 4) + path('M-4 -116 C30 -96 46 -60 40 -22 C16 -30 -30 -30 -48 -20 C-32 -50 -16 -84 -4 -116 Z', sail) + path('M14 -98 C32 -78 42 -48 40 -22 C34 -24 28 -26 22 -26 C26 -50 22 -78 14 -98 Z', stripe) + path('M46 -88 C66 -70 74 -48 70 -26 L42 -20 C44 -40 44 -66 46 -88 Z', sail));
  const house = (x: number, w: number, h: number, wall: string, wood: string) =>
    rect(x, 196 - h, w, h, wall) + rect(x - 4, 192 - h, w + 8, 6, wood, 2) + rep(Math.floor(w / 22), (i) => rect(x + 7 + i * 22, 206 - h, 13, 20, wood, 5) + rect(x + 10 + i * 22, 210 - h, 7, 14, '#3A2A2A', 3)) + rect(x + 3, 230 - h, w - 6, 5, wood) + rep(Math.floor(w / 12), (i) => rect(x + 6 + i * 12, 222 - h, 3, 9, wood));
  return scene(
    'surat',
    '#86C5E8',
    '#FFEFD2',
    sun(330, 62, 24) + cloud(210, 30, 0.9) + cloud(566, 36, 1) + birds(424, 60) +
      house(16, 74, 84, '#F2D3A0', '#8E4A2E') + house(92, 56, 66, '#CFE3D4', '#5E7A56') + house(150, 80, 96, '#F0BFA4', '#8E3A20') +
      // The old castle by the Tapi.
      path('M470 196 V124 H656 V196 Z', '#D9B588') + rep(12, (i) => rect(472 + i * 15.6, 116, 9, 9, '#D9B588', 1)) + path('M452 196 L456 106 H494 L498 196 Z', '#E8C89C') + path('M628 196 L632 106 H670 L674 196 Z', '#C9A06E') + rep(4, (i) => rect(455 + i * 10.4, 98, 7, 9, '#E8C89C', 1) + rect(631 + i * 10.4, 98, 7, 9, '#C9A06E', 1)) + path('M546 196 V166 C546 148 580 148 580 166 V196 Z', '#6B4630') + rep(3, (i) => rect(512 + i * 48, 136, 8, 16, '#A67C4E', 4)) + line('M563 116 V88', '#7A4E32', 2.5) + path('M563 88 L588 96 L563 104 Z', '#E0662B') +
      rect(0, 194, 680, 86, '#5FA3BC') + path('M290 194 H372 L400 280 H262 Z', '#FFF3C9', 0.35) + ripples('#CFE8EC', [[300, 214, 60], [440, 226, 70], [560, 214, 60], [360, 250, 60], [610, 256, 50]]) + ship(384, 206, 0.92, '#FFF6E6', '#E9D3AE') + ship(574, 236, 0.9, '#F7D9C4', '#E0662B') +
      // The merchant's balance on the wharf.
      path('M0 224 H300 L320 280 H0 Z', '#C99F6E') + rect(0, 218, 306, 9, '#E3BD8A', 2) + rep(8, (i) => line(`M${20 + i * 38} 228 L${16 + i * 40} 280`, '#A67C4E', 2, 0.6)) +
      line('M196 262 V146', '#4A4458', 6) + rect(170, 258, 52, 8, '#4A4458', 3) + line('M138 162 L254 150', '#4A4458', 5) + circle(196, 148, 6, '#F2B53A') + line('M138 162 L122 200 M138 162 L154 200 M254 150 L238 188 M254 150 L270 188', '#4A4458', 1.8) + path('M116 200 H160 C156 214 120 214 116 200 Z', '#6D667E') + path('M232 188 H276 C272 202 236 202 232 188 Z', '#6D667E') + rect(126, 186, 24, 14, '#4A4458', 2) + rep(3, (i) => circle(246 + i * 8, 184, 5, '#F2B53A')) + circle(254, 177, 5, '#F7C948') +
      rep(3, (i) => at(40 + i * 32, 258 - (i % 2) * 5, 1, path('M-15 0 C-20 -22 -8 -30 0 -30 C8 -30 20 -22 15 0 Z', ['#E9D3AE', '#D9B588', '#F0DDBB'][i]) + line('M-6 -29 H6', '#8A5230', 3))),
  );
})();

const loktak = (() => {
  // Phumdis: rings of floating reeds on the lake.
  const ring = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.3).toFixed(1)}" fill="none" stroke="#5E9A52" stroke-width="${(r * 0.17).toFixed(1)}"/><ellipse cx="${x}" cy="${(y - r * 0.05).toFixed(1)}" rx="${r}" ry="${(r * 0.3).toFixed(1)}" fill="none" stroke="#94C46A" stroke-width="${(r * 0.09).toFixed(1)}"/>`;
  const hut = (x: number, y: number, k: number) => at(x, y, k, path('M-62 6 C-40 -6 44 -6 64 6 C44 16 -44 16 -62 6 Z', '#6FA552') + rect(-24, -28, 48, 32, '#C99A5E') + rep(6, (i) => line(`M${-20 + i * 8} -27 V3`, '#A67840', 1.6)) + path('M-36 -26 L-14 -56 H14 L36 -26 Z', '#E2C179') + path('M4 -56 H14 L36 -26 H12 Z', '#C9A256') + rect(-6, -18, 12, 22, '#5B3B24', 1));
  const deer = (x: number, y: number, k: number) => at(x, y, k, line('M-18 0 V-24 M-10 0 V-24 M12 0 V-24 M19 0 V-26', '#7A4A2A', 4) + path('M-24 -26 C-24 -44 0 -42 16 -42 C22 -48 24 -58 26 -64 L38 -60 L34 -52 C32 -38 26 -24 18 -22 C4 -18 -16 -18 -24 -26 Z', '#A9683A') + path('M-22 -24 C-8 -16 8 -18 20 -24 C6 -24 -8 -24 -22 -24 Z', '#E9C9A0') + line('M29 -64 C16 -76 14 -92 28 -98 M31 -64 C34 -82 48 -84 52 -96 M18 -82 L8 -86 M40 -80 L50 -78', '#5B3B24', 3) + circle(32, -59, 1.6, '#23213A'));
  return scene(
    'loktak',
    '#8CCBEA',
    '#EAF6EE',
    sun(120, 60, 22) + cloud(250, 34, 1) + cloud(520, 28, 0.9) + birds(400, 58) +
      path('M0 128 C80 88 150 96 230 120 C320 78 420 84 500 118 C570 96 630 100 680 114 V160 H0 Z', '#8FB8C9') + path('M0 142 C110 116 220 132 330 132 C450 130 570 124 680 136 V166 H0 Z', '#7FAF93') + rect(0, 152, 680, 128, '#79B7D0') + path('M60 152 H190 L240 280 H20 Z', '#FFFFFF', 0.2) +
      ring(300, 170, 34) + ring(420, 166, 28) + ring(200, 172, 26) + ring(560, 174, 40) + ring(110, 190, 44) + ring(390, 198, 58) + ring(230, 212, 52) + ring(530, 222, 62) + ripples('#D5ECF2', [[150, 236, 60], [330, 236, 50], [430, 256, 70], [640, 196, 30], [30, 226, 40]]) +
      hut(300, 194, 0.7) + hut(476, 190, 0.62) + hut(566, 246, 1) +
      // A fisher standing in a narrow canoe.
      at(338, 254, 1, path('M-76 -6 C-40 6 40 6 80 -10 C64 14 -58 14 -76 -6 Z', '#5B3B24') + line('M-74 -5 C-40 6 40 6 78 -9', '#C99A5E', 2.6) + line('M-6 0 V-16 M2 0 V-16', '#8F5B3A', 5) + path('M-12 -14 C-12 -40 8 -40 8 -14 Z', '#C8402F') + circle(-2, -44, 7.5, '#8F5B3A') + path('M-16 -46 L-2 -60 L12 -46 Z', '#E2C179') + line('M6 -30 L30 -76 M30 -76 L46 22', '#6B4630', 3)) +
      // Sangai, the dancing deer, on the floating meadow.
      path('M-10 280 V250 C40 232 120 232 182 252 C200 260 206 270 210 280 Z', '#7DB35C') + path('M-10 280 V262 C50 248 120 250 168 268 L176 280 Z', '#5E9A52') + deer(78, 254, 0.94) + deer(138, 258, 0.6) + rep(9, (i) => line(`M${10 + i * 22} 278 q3 -10 ${(i % 3) * 4 - 4} -${16 + (i % 3) * 5}`, '#3F7F46', 2.6)) +
      rep(4, (i) => at(610 + (i % 2) * 28, 264 + Math.floor(i / 2) * 10 - i, 1, path('M-10 0 C-6 -4 6 -4 10 0 C6 4 -6 4 -10 0 Z', '#4E8F55') + path('M-6 -2 C-6 -10 6 -10 6 -2 Z', '#E98AA8'))),
  );
})();

const nashik = (() => {
  const stone = '#6D6272';
  const pale = '#8D8294';
  // A stepped Deccan spire of dark stone.
  const spire = (x: number, y: number, k: number) =>
    at(x, y, k, rect(-40, -44, 80, 44, pale) + rect(8, -44, 32, 44, stone) + path('M-10 0 V-22 C-10 -36 10 -36 10 -22 V0 Z', '#3A2A3A') + rep(6, (i) => path(`M${-38 + i * 5.4} ${-44 - i * 15} H${38 - i * 5.4} L${33 - i * 5.4} ${-59 - i * 15} H${-33 + i * 5.4} Z`, i % 2 ? pale : '#7D7286') + rep(5 - Math.floor(i / 2), (j) => circle((j - (4 - Math.floor(i / 2)) / 2) * 11, -51 - i * 15, 2.6, stone))) + circle(0, -140, 8, '#F2B53A') + line('M0 -146 V-168', '#7A4E32', 2.6) + path('M0 -168 L26 -159 L0 -150 Z', '#E0662B') + rect(-46, -48, 92, 6, stone, 2));
  const vine = (y: number, k: number, n: number, x0: number, dx: number) => rep(n, (i) => at(x0 + i * dx, y, k, line('M0 0 V-24', '#7A5236', 3) + path('M-16 -22 C-16 -36 16 -36 16 -22 C10 -14 -10 -14 -16 -22 Z', i % 2 ? '#5F9E4E' : '#73B05C') + circle(-5, -14, 3, '#6B3F8E') + circle(0, -14, 3, '#7E4FA3') + circle(-2.5, -10, 3, '#5B3480')));
  return scene(
    'nashik',
    '#F3A978',
    '#FDEBC8',
    sun(424, 74, 26) + birds(300, 48) + cloud(520, 30, 0.9, '#FFFFFF', 0.55) +
      path('M0 160 L70 120 H128 L160 146 L230 104 H300 L336 150 L420 126 H470 L520 152 L600 112 H650 L680 130 V200 H0 Z', '#C98F78') + path('M0 180 C140 158 290 170 420 168 C540 166 620 160 680 166 V214 H0 Z', '#A9A86A') +
      vine(196, 0.72, 11, 446, 22) + vine(212, 0.86, 9, 440, 28) +
      spire(108, 206, 0.98) + spire(214, 206, 0.76) + rect(272, 170, 100, 36, '#D9B08A') + rep(5, (i) => path(`M${279 + i * 18.6} 206 V188 C${279 + i * 18.6} 178 ${291 + i * 18.6} 178 ${291 + i * 18.6} 188 V206 Z`, '#8E5A40')) + rect(268, 165, 108, 7, '#B98660', 2) +
      // Steps down to the Godavari.
      rep(4, (i) => rect(0, 204 + i * 8, 410 + i * 20, 9, ['#D9C3A6', '#BFA684', '#D0B896', '#B39A78'][i])) + path('M0 236 H680 V280 H0 Z', '#5F9DB4') + path('M410 212 H680 V240 H470 Z', '#7FAE58') + path('M360 236 H470 L500 280 H330 Z', '#FDEBC8', 0.4) + ripples('#D6EAF0', [[40, 252, 60], [180, 266, 70], [300, 250, 40], [520, 252, 60], [600, 270, 50]]) +
      rep(5, (i) => at(150 + i * 62, 246 + (i % 2) * 14, 1, path('M-10 0 C-6 6 6 6 10 0 Z', '#4E8F55') + path('M0 -9 C4 -4 3 0 0 0 C-3 0 -4 -4 0 -9 Z', '#F7A531') + circle(0, -3, 7, '#FFE08A', 0.35))) +
      // The donkey who sang.
      at(530, 236, 1.05, line('M-24 0 V-26 M-15 0 V-26 M14 0 V-26 M22 0 V-26', '#7C7887', 5) + path('M-32 -28 C-32 -48 -4 -46 14 -46 C22 -54 24 -66 32 -72 L52 -68 C56 -62 50 -58 44 -58 C38 -46 32 -28 20 -24 C2 -20 -22 -20 -32 -28 Z', '#97929F') + path('M42 -70 L54 -76 L56 -70 L48 -64 Z', '#C9C4CE') + path('M30 -70 C22 -84 24 -94 28 -98 C34 -90 36 -80 36 -72 Z M36 -72 C34 -86 40 -94 44 -96 C46 -88 44 -78 42 -71 Z', '#7C7887') + circle(40, -66, 1.8, '#23213A') + line('M-32 -36 q-8 10 -4 20', '#7C7887', 3) + line('M66 -78 v-14 l9 -3 v12 M82 -88 v-14 l9 -3 v12', '#6B3F8E', 2.4) + circle(63, -77, 3.2, '#6B3F8E') + circle(72, -82, 3.2, '#6B3F8E') + circle(79, -87, 3.2, '#6B3F8E') + circle(88, -92, 3.2, '#6B3F8E')),
  );
})();

const bhopal = (() => {
  const pink = '#D98C7C';
  const deep = '#B8685C';
  const minaret = (x: number) => rect(x - 9, 48, 18, 128, pink) + rect(x + 1, 48, 8, 128, deep) + rep(4, (i) => rect(x - 12, 60 + i * 28, 24, 5, '#F2D6C6', 2)) + rep(3, (i) => rect(x - 7 + i * 5.4, 36, 3, 13, '#F2D6C6')) + path(`M${x - 11} 37 C${x - 12} 18 ${x + 12} 18 ${x + 11} 37 Z`, '#FFFFFF') + line(`M${x} 23 V12`, '#F2B53A', 2.4);
  const dome = (x: number, y: number, r: number) => path(`M${x - r} ${y} C${x - r * 1.25} ${y - r * 0.9} ${x - r * 0.5} ${y - r * 1.3} ${x} ${y - r * 1.62} C${x + r * 0.5} ${y - r * 1.3} ${x + r * 1.25} ${y - r * 0.9} ${x + r} ${y} Z`, '#FFFFFF') + path(`M${x + r * 0.25} ${y} C${x + r * 0.7} ${y - r * 0.7} ${x + r * 0.4} ${y - r * 1.2} ${x} ${y - r * 1.62} C${x + r * 0.5} ${y - r * 1.3} ${x + r * 1.25} ${y - r * 0.9} ${x + r} ${y} Z`, '#DDD9E6') + line(`M${x} ${y - r * 1.6} v-12`, '#F2B53A', 2.6) + rect(x - r * 1.05, y - 2, r * 2.1, 6, '#F2D6C6', 2);
  const fish = (x: number, y: number, k: number, c: string, d: string) => at(x, y, k, path('M-24 0 C-12 -14 12 -14 24 0 C12 14 -12 14 -24 0 Z M-20 0 L-38 -11 V11 Z', c) + path('M-4 -10 C2 -20 10 -18 12 -8 Z', d) + line('M8 -8 q-6 8 0 16 M-2 -9 q-6 9 0 18', d, 2) + circle(15, -2, 2, '#23213A'));
  return scene(
    'bhopal',
    '#F4A48C',
    '#FFE9CC',
    sun(566, 78, 26) + birds(176, 62) + cloud(110, 34, 0.9, '#FFFFFF', 0.5) + cloud(486, 26, 0.8, '#FFFFFF', 0.5) +
      path('M0 170 C80 140 160 150 230 158 H470 C540 138 620 146 680 156 V190 H0 Z', '#9FA56E') + rep(10, (i) => circle([20, 52, 84, 116, 150, 520, 552, 588, 624, 660][i], 168 + (i % 3) * 4, 14 + (i % 3) * 3, i % 2 ? '#6E9A55' : '#5C8A4C')) +
      // The great mosque above the lake.
      rect(226, 124, 228, 54, pink) + rect(226, 118, 228, 7, '#F2D6C6', 2) + rep(9, (i) => path(`M${234 + i * 24.4} 178 V150 C${234 + i * 24.4} 138 ${251 + i * 24.4} 138 ${251 + i * 24.4} 150 V178 Z`, i === 4 ? '#7A3B36' : deep)) + dome(274, 118, 21) + dome(406, 118, 21) + rect(306, 100, 68, 78, pink) + path('M322 178 V136 C322 114 358 114 358 136 V178 Z', '#7A3B36') + dome(340, 100, 28) + minaret(212) + minaret(468) + rect(196, 174, 288, 7, '#F2D6C6', 1) +
      rect(0, 180, 680, 100, '#5D9DBA') + path('M212 180 H468 L456 214 H224 Z', pink, 0.28) + path('M530 180 H604 L620 236 H512 Z', '#FFE9CC', 0.4) + ripples('#D3E8F0', [[60, 198, 60], [260, 206, 70], [400, 200, 50], [560, 208, 60], [150, 222, 50]]) + rowboat(130, 208, 0.62, '#7A3B2A', '#F7C948') + rowboat(520, 212, 0.66, '#2E3A8C', '#F7C948') +
      // Three fishes under the water.
      path('M0 226 C120 218 240 234 340 226 C450 218 560 234 680 224 V280 H0 Z', '#2F6F92') + fish(236, 252, 0.9, '#F2A53A', '#D97B22') + fish(340, 258, 0.9, '#E9607A', '#B93A56') + fish(440, 250, 0.9, '#8ED0B0', '#4E9A7C') + rep(6, (i) => line(`M${60 + i * 112} 280 q-8 -14 0 -24 q8 -10 0 -20`, '#4E9A6A', 4, 0.8)) + rep(6, (i) => circle(276 + i * 40, 240 - (i % 3) * 5, 2.4, '#D3E8F0', 0.8)),
  );
})();

const madhubani = (() => {
  const ink = '#2A2438';
  const petal = (n: number, r: number, c: string) => rep(n, (i) => `<ellipse cx="0" cy="${-r}" rx="${(r * 0.34).toFixed(1)}" ry="${(r * 0.55).toFixed(1)}" fill="${c}" stroke="${ink}" stroke-width="1.2" transform="rotate(${(360 / n) * i})"/>`);
  const flower = (x: number, y: number, k: number, a: string, b: string) => at(x, y, k, petal(8, 13, a) + circle(0, 0, 8, b) + circle(0, 0, 3, ink));
  const outlined = (d: string, c: string, w = 1.8) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const fish = (x: number, y: number, k: number, c: string) => at(x, y, k, outlined('M-26 0 C-12 -16 14 -16 26 0 C14 16 -12 16 -26 0 Z M-24 0 L-40 -12 L-36 0 L-40 12 Z', c) + rep(4, (i) => line(`M${-12 + i * 7} -8 q5 8 0 16`, ink, 1.4)) + circle(17, -2, 3.4, '#FFFFFF') + circle(17, -2, 1.6, ink));
  const peacock = (x: number, y: number, k: number) => at(x, y, k, rep(7, (i) => `<g transform="rotate(${-100 + i * 18})">${outlined('M0 0 C-7 -22 -7 -44 0 -54 C7 -44 7 -22 0 0 Z', i % 2 ? '#2E8A6A' : '#2F6FB0', 1.4) + circle(0, -44, 4.4, '#F2B53A') + circle(0, -44, 1.8, ink)}</g>`) + outlined('M-14 6 C-14 -12 8 -14 14 -4 C16 -18 16 -28 22 -34 C30 -36 32 -28 28 -24 C28 -8 24 12 6 16 C-4 18 -14 14 -14 6 Z', '#2F6FB0') + line('M22 -36 L20 -44 M25 -36 L26 -45 M4 16 V26 M10 15 V26', ink, 1.8) + path('M30 -30 L38 -27 L30 -25 Z', '#F2B53A') + circle(25, -30, 1.8, '#FFFFFF'));
  const band = (x: number, y: number, w: number) => rect(x, y, w, 12, '#F2B53A') + line(`M${x} ${y} H${x + w} M${x} ${y + 12} H${x + w}`, ink, 1.6) + rep(Math.floor(w / 14), (i) => path(`M${x + 1 + i * 14} ${y + 11} l6 -10 l6 10 Z`, i % 2 ? '#C8402F' : '#2E8A6A'));
  const mango = (x: number, y: number, k: number) => at(x, y, k, line('M0 0 V-52', '#7A4E32', 10) + circle(0, -84, 38, '#3F8A4E') + circle(-32, -66, 26, '#4E9A56') + circle(32, -66, 27, '#377D47') + circle(4, -58, 26, '#4E9A56') + rep(6, (i) => at([-34, -12, 14, 36, -4, 22][i], [-58, -76, -92, -62, -48, -64][i], 1, path('M0 -6 C7 -5 7 6 0 8 C-6 6 -6 -5 0 -6 Z', '#F2A53A'))));
  return scene(
    'madhubani',
    '#8CCBEA',
    '#FFF2D4',
    sun(620, 52, 20) + cloud(300, 24, 0.9) + mango(44, 214, 1.05) + mango(640, 218, 1.1) + path('M0 204 H680 V280 H0 Z', '#D9B57E') +
      // A painted house under a thatched roof.
      rect(108, 100, 470, 130, '#FBF1DA') + path('M80 104 L128 48 H560 L608 104 Z', '#C99A56') + path('M80 104 L128 48 H560 L564 54 H140 L98 104 Z', '#E2BC78') + rep(26, (i) => line(`M${136 + i * 16.4} 56 L${112 + i * 18.4} 102`, '#A67A3C', 1.8, 0.6)) + rect(108, 100, 470, 5, '#8A5A2E') +
      band(112, 108, 192) + band(112, 206, 192) + band(382, 108, 192) + band(382, 206, 192) + rect(312, 128, 62, 102, '#8E3A20', 2) + rect(319, 136, 22, 94, '#B9563A') + rect(345, 136, 22, 94, '#B9563A') + rect(306, 122, 74, 8, '#2E8A6A', 2) + line('M312 130 V230 M374 130 V230', ink, 2) + flower(343, 114, 0.5, '#E0567A', '#F7C948') +
      peacock(166, 178, 1) + fish(254, 146, 0.86, '#E0567A') + fish(254, 184, 0.86, '#F2A53A') +
      at(436, 164, 1, rep(12, (i) => `<g transform="rotate(${i * 30})">${outlined('M-5 -20 L0 -36 L5 -20 Z', i % 2 ? '#C8402F' : '#F2A53A', 1.2)}</g>`) + `<circle r="21" fill="#F7C948" stroke="${ink}" stroke-width="1.8"/>` + circle(-7, -4, 3, ink) + circle(7, -4, 3, ink) + line('M0 -2 V5 M-7 9 q7 6 14 0', ink, 1.8)) + flower(504, 144, 0.7, '#2F6FB0', '#F2B53A') + flower(546, 180, 0.8, '#E0567A', '#F7C948') + fish(500, 184, 0.7, '#8ED0B0') +
      // The pot of flour hanging by a cord.
      line('M594 98 L586 156 M594 98 L604 156', '#7A4E32', 2) + path('M582 156 H608 C624 170 618 196 595 196 C572 196 566 170 582 156 Z', '#B9563A') + path('M580 150 H610 V158 H580 Z', '#D9785A') + path('M584 151 C588 142 602 142 606 151 Z', '#FFFFFF') +
      rect(96, 228, 494, 8, '#B98A54', 2) + rep(9, (i) => circle(252 + i * 22, 256, 4.4, i % 2 ? '#FFFFFF' : '#C8402F')) + at(340, 256, 1, petal(8, 12, '#FFFFFF') + circle(0, 0, 6, '#C8402F')) +
      // Two goats, still only dreamt of.
      rep(2, (i) => at(470 + i * 58, 266, 0.9 - i * 0.14, line('M-14 0 V-16 M-7 0 V-16 M10 0 V-16 M16 0 V-16', '#8A7A6A', 3.4) + path('M-20 -16 C-20 -32 4 -30 14 -30 L20 -40 L34 -34 C32 -28 26 -28 22 -26 C20 -16 12 -12 0 -12 C-10 -12 -18 -12 -20 -16 Z', i ? '#6B5A4E' : '#F4EDE2') + line('M22 -40 C18 -48 14 -48 11 -47', '#6B5A4E', 2.6) + circle(26, -34, 1.5, ink) + line('M31 -31 v6', '#6B5A4E', 2))),
  );
})();

const bhimbetka = (() => {
  const chalk = '#FBF1E2';
  const ochre = '#9E2F1F';
  const beast = (x: number, y: number, k: number, c: string, horns: string) => at(x, y, k, path('M-22 -14 C-14 -24 10 -24 18 -18 L28 -26 L32 -18 L22 -10 C20 -4 14 -6 12 -6 L14 6 H10 L6 -5 H-10 L-14 6 H-18 L-18 -5 Z', c) + line(horns, c, 2.4));
  const person = (x: number, y: number, k: number, c: string, arms: string) => at(x, y, k, circle(0, -24, 3.6, c) + line('M0 -20 V-8 L-5 4 M0 -8 L6 4', c, 2.8) + line(arms, c, 2.4));
  const sal = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 V-46', '#6B4630', 7) + path('M-26 -40 C-34 -66 -14 -84 0 -96 C16 -84 34 -66 26 -40 C10 -30 -10 -30 -26 -40 Z', c));
  return scene(
    'bhimbetka',
    '#86C5E4',
    '#FBE9CC',
    sun(82, 56, 22) + cloud(170, 34, 0.9) + birds(250, 58) + path('M0 190 C140 160 300 176 430 170 C560 166 630 178 680 168 V280 H0 Z', '#8DAE62') +
      sal(48, 214, 0.9, '#4E8F4E') + sal(92, 206, 0.7, '#5F9E55') + sal(652, 210, 0.9, '#4E8F4E') +
      // The rock, hollowed by wind and water, with its painted wall.
      path('M150 236 C140 196 156 168 176 150 C168 116 196 84 240 82 C262 56 320 46 368 58 C420 40 500 50 528 76 C574 82 600 116 590 150 C612 176 616 212 608 238 Z', '#C98A5C') + path('M176 150 C168 116 196 84 240 82 C262 56 320 46 368 58 C420 40 500 50 528 76 C574 82 600 116 590 150 C560 122 520 108 470 112 C400 96 320 100 262 118 C224 122 196 132 176 150 Z', '#E3AC7C') + line('M206 104 C260 92 320 84 380 82 M400 72 C450 66 500 76 534 96 M232 92 C250 80 280 72 310 70', '#B4764A', 3, 0.6) +
      path('M196 238 C190 190 220 150 270 140 C340 120 440 124 500 140 C548 152 568 194 562 238 Z', '#A86742') + path('M214 238 C212 198 238 164 284 152 C350 136 430 138 490 152 C530 164 548 202 544 238 Z', '#B97850') +
      beast(284, 184, 0.92, chalk, 'M24 -26 C20 -34 26 -40 32 -40 M28 -26 C32 -34 40 -34 42 -40') + beast(362, 172, 1.16, ochre, 'M24 -26 C16 -34 22 -44 30 -46 M29 -26 C36 -32 44 -34 44 -44') + beast(452, 184, 0.84, chalk, 'M24 -26 C20 -34 26 -40 32 -40') + beast(322, 214, 0.72, ochre, 'M24 -26 C20 -34 28 -36 30 -40') +
      person(416, 214, 1, chalk, 'M-9 -20 L0 -16 L10 -22 M10 -32 Q18 -22 10 -10') + person(442, 214, 1, chalk, 'M-10 -12 L0 -16 L10 -10') + person(464, 214, 1, chalk, 'M-10 -10 L0 -16 L10 -12') + person(486, 214, 1, chalk, 'M-10 -12 L0 -16 L10 -20') + person(258, 214, 0.9, ochre, 'M-10 -22 L0 -16 L11 -22') + circle(510, 184, 7, ochre) + rep(8, (i) => line(`M${(510 + Math.cos((i * Math.PI) / 4) * 10).toFixed(1)} ${(184 + Math.sin((i * Math.PI) / 4) * 10).toFixed(1)} L${(510 + Math.cos((i * Math.PI) / 4) * 14).toFixed(1)} ${(184 + Math.sin((i * Math.PI) / 4) * 14).toFixed(1)}`, ochre, 2)) + rep(4, (i) => circle(268 + i * 9, 164 - i * 3, 2, chalk)) +
      path('M0 238 C140 222 300 238 420 234 C540 230 620 236 680 228 V280 H0 Z', '#D3B074') + path('M0 262 C160 250 320 264 480 256 C580 252 640 256 680 252 V280 H0 Z', '#BFD07E') + path('M150 244 C150 224 186 222 194 242 Z M566 246 C570 222 612 222 616 246 Z', '#B4764A') +
      // Old bones on the ground, and the fourth friend's tree.
      at(330, 252, 1, line('M-30 0 H-8 M6 -2 L24 4', chalk, 4.4) + circle(-31, -3, 3, chalk) + circle(-31, 3, 3, chalk) + circle(-7, -3, 3, chalk) + circle(-7, 3, 3, chalk) + path('M38 -10 C50 -16 62 -8 60 2 L50 6 L40 4 Z', chalk) + circle(50, -4, 2.6, '#A86742')) + sal(600, 262, 1.15, '#3F7F46') + at(600, 176, 1, circle(-4, 0, 6, '#8F5B3A') + path('M-12 18 C-12 4 4 4 4 18 Z', '#F2B53A') + line('M2 10 L12 16', '#8F5B3A', 3)) + sal(20, 268, 1, '#3F7F46') + rep(10, (i) => line(`M${70 + i * 56} 276 q2 -8 ${(i % 3) * 4 - 4} -14`, '#7E9A4A', 2.6)),
  );
})();

const sambhar = (() => {
  const heap = (x: number, y: number, k: number) => at(x, y, k, path('M-46 0 C-30 -14 -14 -44 0 -48 C14 -44 32 -14 46 0 Z', '#FFFFFF') + path('M0 -48 C14 -44 32 -14 46 0 H10 C14 -16 8 -34 0 -48 Z', '#DCE4F0'));
  const flamingo = (x: number, y: number, k: number, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})">${line('M-3 0 V-26 M5 0 L4 -14 L8 -26', '#E0708A', 2.2) + path('M-20 -34 C-14 -48 8 -48 16 -36 C10 -22 -10 -22 -20 -34 Z', '#F6A9B8') + path('M-22 -34 C-12 -40 0 -38 6 -30 C-4 -24 -16 -26 -22 -34 Z', '#E8778F') + line('M13 -38 C26 -44 8 -60 18 -70 C24 -76 30 -70 29 -64', '#F6A9B8', 4.4) + path('M26 -66 L34 -62 L30 -54 L26 -60 Z', '#3B3A4A')}</g>`;
  return scene(
    'sambhar',
    '#F3A9A0',
    '#FDE9D2',
    sun(470, 92, 28) + cloud(110, 44, 1, '#FFFFFF', 0.5) + birds(220, 62) +
      path('M0 158 C90 132 170 150 250 146 C350 140 420 120 520 140 C590 152 640 140 680 146 V180 H0 Z', '#C58FA0', 0.8) + rect(0, 168, 680, 112, '#EFC3C4') + path('M410 168 H530 L570 280 H370 Z', '#FFF3DD', 0.5) +
      // Salt pans: shallow squares of water between low banks.
      rep(5, (i) => path(`M${70 + i * 112} 184 H${168 + i * 112} L${160 + i * 118} 208 H${46 + i * 118} Z`, ['#E79AA8', '#F2B7B2', '#D98FA6', '#F0C0B4', '#E3A0AE'][i])) + line('M0 212 H680 M40 180 H650', '#FFFFFF', 3.4, 0.9) +
      heap(120, 206, 0.7) + heap(196, 212, 1) + heap(562, 208, 0.9) + heap(626, 214, 0.7) +
      flamingo(300, 238, 0.9) + flamingo(352, 230, 0.7, -1) + flamingo(410, 246, 1, -1) + ripples('#FFFFFF', [[250, 244, 60], [380, 254, 70], [470, 236, 50], [70, 250, 60]]) +
      // A bowl of water and a hand of salt, as in the story.
      at(252, 268, 1, path('M-34 -20 H34 C32 0 18 8 0 8 C-18 8 -32 0 -34 -20 Z', '#B9563A') + path('M-34 -20 C-20 -28 20 -28 34 -20 C20 -12 -20 -12 -34 -20 Z', '#8FD0E0') + circle(-8, -20, 2, '#FFFFFF') + circle(4, -22, 2, '#FFFFFF') + circle(12, -18, 1.8, '#FFFFFF')) +
      path('M480 280 C520 254 600 250 680 256 V280 Z', '#E2C2A0') + path('M0 280 V262 C50 252 120 258 170 280 Z', '#E2C2A0') + rep(5, (i) => line(`M${612 + i * 9} 262 q${i * 2 - 4} -12 ${i * 4 - 8} -20`, '#A8865A', 2.4)),
  );
})();

const vijayapura = (() => {
  const wall = '#D9B078';
  const shade = '#B98A54';
  const minar = (x: number) => rect(x - 14, 96, 28, 110, shade, 2) + rep(6, (i) => rect(x - 11, 104 + i * 17, 22, 11, '#8A6238', 3) + rect(x - 11, 104 + i * 17, 10, 11, '#A87A48', 3)) + path(`M${x - 15} 97 C${x - 17} 74 ${x + 17} 74 ${x + 15} 97 Z`, wall) + line(`M${x} 78 V68`, '#7A4E32', 2.4);
  const bee = (x: number, y: number, k: number, r = 0) => at(x, y, k, `<g transform="rotate(${r})">${path('M-2 -4 C-10 -18 2 -20 3 -5 Z M3 -4 C2 -18 14 -16 7 -3 Z', '#FFFFFF', 0.85) + path('M-11 0 C-10 -8 10 -8 12 0 C10 8 -10 8 -11 0 Z', '#2F2A3A') + line('M-3 -5 V5 M3 -5 V5', '#F2B53A', 2.6)}</g>`);
  const flower = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 V26', '#4E8F4E', 3) + rep(6, (i) => `<g transform="rotate(${i * 60})">${path('M0 0 C-7 -6 -6 -17 0 -19 C6 -17 7 -6 0 0 Z', c)}</g>`) + circle(0, 0, 5, '#F7C948'));
  return scene(
    'vijayapura',
    '#7CC1E8',
    '#FFF1D2',
    sun(84, 62, 22) + cloud(500, 34, 1) + cloud(176, 40, 0.7) +
      path('M0 196 C120 182 260 192 380 188 C500 184 600 194 680 186 V280 H0 Z', '#A9C66E') +
      // The Gol Gumbaz, one of the widest old domes in the world.
      rect(246, 118, 188, 88, wall) + rect(340, 118, 94, 88, shade, 0) + rect(238, 112, 204, 9, '#EACB98', 2) + rep(3, (i) => path(`M${264 + i * 56} 206 V152 C${264 + i * 56} 132 ${304 + i * 56} 132 ${304 + i * 56} 152 V206 Z`, '#8A6238')) + rep(14, (i) => rect(246 + i * 13.6, 104, 8, 8, wall, 1)) +
      path('M262 104 C248 34 432 34 418 104 Z', '#E6C48E') + path('M344 52 C396 52 424 74 418 104 H372 C380 84 368 62 344 52 Z', '#C99A62') + rep(12, (i) => path(`M${264 + i * 12.8} 106 l6 -10 l6 10 Z`, '#F4DDB4')) + line('M340 52 V34', '#7A4E32', 3) + circle(340, 33, 4, '#F7C948') + minar(240) + minar(440) +
      path('M0 226 C160 208 330 220 470 216 C560 214 630 222 680 216 V280 H0 Z', '#8DB95C') +
      // The swarm: some to a tree, some to flowers, one alone in the air.
      line('M104 238 C108 200 98 176 104 150', '#7A4E32', 10) + path('M46 160 C36 120 66 92 104 88 C146 90 170 122 160 158 C130 178 76 178 46 160 Z', '#4E8F4E') + path('M62 142 C58 118 78 100 104 98 C96 116 84 134 62 142 Z', '#6BAA5C') + rep(6, (i) => circle(68 + i * 16, 134 + (i % 2) * 16, 4.4, '#F7C948')) + bee(178, 128, 0.9, -20) + bee(196, 158, 0.8, 10) + bee(172, 184, 0.8, -10) +
      flower(520, 232, 1, '#E0567A') + flower(552, 240, 1.15, '#F2A31B') + flower(588, 230, 1, '#E0567A') + flower(622, 242, 1.1, '#8E6BC0') + bee(500, 196, 0.9, 14) + bee(540, 200, 1, -8) + bee(576, 190, 0.8, 18) + bee(612, 204, 0.9) + bee(330, 240, 1.3, -12) +
      line('M250 262 q18 -14 34 -4 q12 10 26 -8', '#FFFFFF', 2, 0.7),
  );
})();

const patna = (() => {
  const star = (x: number, y: number, r: number) => path(`M${x} ${y - r} L${x + r * 0.26} ${y - r * 0.26} L${x + r} ${y} L${x + r * 0.26} ${y + r * 0.26} L${x} ${y + r} L${x - r * 0.26} ${y + r * 0.26} L${x - r} ${y} L${x - r * 0.26} ${y - r * 0.26} Z`, '#FFF3C9');
  const tree = (x: number, y: number, k: number) => at(x, y, k, line('M0 0 V-34', '#2C2747', 6) + path('M-28 -30 C-34 -56 -12 -70 0 -76 C14 -70 34 -56 28 -30 C12 -20 -12 -20 -28 -30 Z', '#2F4A66'));
  return scene(
    'patna',
    '#1F2550',
    '#6E6FA8',
    rep(34, (i) => circle((i * 211 + (i % 5) * 37) % 680, 12 + ((i * 47 + (i % 3) * 19) % 128), i % 4 ? 1.4 : 2.2, '#FFF7DC', 0.9)) + star(120, 58, 9) + star(298, 36, 7) + star(404, 78, 8) + star(610, 46, 8) + line('M404 78 L456 52 L502 70 L540 40', '#FFF3C9', 1.2, 0.5) + star(456, 52, 6) + star(502, 70, 6) + star(540, 40, 6) +
      // The long tracks the stars seem to draw to the west.
      rep(4, (i) => line(`M${150 - i * 26} ${148 - i * 6} C${220 - i * 10} ${70 - i * 18} ${420 + i * 10} ${70 - i * 18} ${510 + i * 26} ${148 - i * 6}`, '#C9CCEE', 1.4, 0.28)) +
      path('M0 170 C100 158 230 168 330 164 C450 158 560 170 680 160 V200 H0 Z', '#3A3F6E') + tree(60, 180, 0.9) + tree(104, 182, 0.7) + tree(600, 178, 0.9) + tree(640, 182, 1.1) +
      // The Golghar.
      path('M236 184 C236 120 270 96 300 92 C330 96 364 120 364 184 Z', '#C9B79E') + path('M306 92 C334 98 364 122 364 184 H330 C334 146 324 112 306 92 Z', '#9E8E86') + line('M240 176 C252 142 272 116 296 96', '#F3E6CF', 5) + path('M288 184 V164 C288 154 312 154 312 164 V184 Z', '#4A3F58') +
      rect(0, 184, 680, 96, '#3E5C8C') + rep(4, (i) => rect(0, 184 + i * 5, 680, 5, ['#8A7A8E', '#75688A', '#8A7A8E', '#64608A'][i])) + ripples('#A9BCE0', [[60, 226, 60], [200, 246, 80], [430, 222, 60], [560, 252, 60], [320, 268, 50]]) + star(404, 240, 4) + star(520, 232, 3.4) + star(150, 262, 3.6) +
      // Two friends in a boat with a lantern, one pointing up.
      at(330, 248, 1.12, path('M-92 -14 C-60 -2 60 -2 98 -20 C82 12 50 20 -6 20 C-54 20 -80 8 -92 -14 Z', '#7A3B2A') + line('M-90 -12 C-58 0 60 0 96 -18', '#F7C948', 4) + path('M-44 -6 C-44 -34 -12 -34 -12 -6 Z', '#F2A31B') + circle(-28, -40, 10, '#8F5B3A') + path('M-39 -42 C-38 -54 -18 -54 -17 -42 C-24 -46 -32 -46 -39 -42 Z', '#23213A') + path('M16 -6 C16 -34 48 -34 48 -6 Z', '#FFFFFF') + circle(32, -40, 10, '#A86B45') + path('M21 -42 C22 -54 42 -54 43 -42 C36 -46 28 -46 21 -42 Z', '#23213A') + line('M44 -22 L66 -46', '#A86B45', 5) + line('M72 -12 V-34', '#C9B79E', 2.6) + circle(72, -38, 12, '#F7C948', 0.35) + rect(67, -44, 10, 12, '#F7C948', 3)),
  );
})();

const rajgir = (() => {
  const plant = (x: number, y: number, k: number, c: string, f: string) => at(x, y, k, line('M0 0 V-40 M0 -14 L-14 -28 M0 -22 L14 -36', '#4E7A3E', 3) + rep(3, (i) => path(`M0 ${-8 - i * 11} C-10 ${-20 - i * 11} -22 ${-18 - i * 11} -24 ${-10 - i * 11} C-16 ${-4 - i * 11} -6 ${-4 - i * 11} 0 ${-8 - i * 11} Z M0 ${-8 - i * 11} C10 ${-20 - i * 11} 22 ${-18 - i * 11} 24 ${-10 - i * 11} C16 ${-4 - i * 11} 6 ${-4 - i * 11} 0 ${-8 - i * 11} Z`, c)) + circle(0, -44, 5, f) + circle(-6, -38, 3.4, f) + circle(6, -38, 3.4, f));
  const mango = (x: number, y: number, k: number) => at(x, y, k, line('M0 0 C4 -24 -4 -44 0 -62', '#6B4630', 10) + path('M-54 -58 C-62 -92 -34 -118 0 -122 C36 -118 62 -92 54 -58 C30 -42 -30 -42 -54 -58 Z', '#3F7F46') + path('M-40 -72 C-40 -94 -20 -108 0 -110 C-6 -92 -18 -78 -40 -72 Z', '#5F9E55') + rep(6, (i) => circle(-36 + i * 14, -62 + (i % 2) * -14, 4.6, '#F2B53A')));
  return scene(
    'rajgir',
    '#8CCBE8',
    '#FDF3D6',
    sun(96, 54, 22) + cloud(232, 32, 0.9) + cloud(590, 60, 0.7) + birds(180, 78) +
      path('M0 188 C70 130 130 116 200 138 C260 96 340 72 408 104 C470 84 560 100 610 140 C640 146 664 158 680 170 V280 H0 Z', '#8FAE78') + path('M200 138 C260 96 340 72 408 104 C440 94 470 92 500 96 C450 120 430 150 330 158 C270 160 230 154 200 138 Z', '#A9C48A') +
      // The white stūpa on the hill.
      at(404, 104, 0.8, rect(-42, -8, 84, 10, '#E9E2D2') + path('M-36 -8 C-36 -56 36 -56 36 -8 Z', '#FFFFFF') + path('M8 -44 C26 -40 36 -28 36 -8 H18 C22 -22 18 -36 8 -44 Z', '#DDE1EA') + rect(-8, -56, 16, 12, '#F2E2B8') + path('M-5 -56 L0 -82 L5 -56 Z', '#F2B53A')) + line('M330 158 C360 140 384 124 398 106', '#E9D6AE', 5) +
      path('M0 212 C140 186 300 204 430 198 C540 194 620 206 680 196 V280 H0 Z', '#7FA95A') + mango(86, 232, 1) + mango(610, 230, 0.95) +
      // Jīvaka among the plants, with his basket.
      at(330, 252, 1.16, line('M-6 0 V-22 M7 0 V-22', '#8F5B3A', 5) + path('M-18 -18 C-18 -58 18 -58 18 -18 Z', '#F2E2C4') + path('M-16 -40 C-4 -34 8 -28 18 -20 L18 -30 C8 -38 -2 -46 -10 -52 Z', '#E0662B') + circle(0, -62, 11, '#8F5B3A') + path('M-12 -62 C-12 -78 12 -78 12 -62 C6 -68 -6 -68 -12 -62 Z', '#23213A') + circle(0, -76, 4.4, '#23213A') + line('M15 -42 L34 -34 L44 -46', '#8F5B3A', 5) + line('M45 -44 V-62', '#4E7A3E', 2.6) + path('M45 -54 C52 -62 58 -60 60 -56 C54 -50 50 -50 45 -54 Z M45 -60 C38 -68 32 -66 30 -62 C36 -56 40 -56 45 -60 Z', '#5F9E55') + path('M-46 -26 H-18 L-22 -4 H-42 Z', '#B98A54') + line('M-46 -26 C-42 -42 -22 -42 -18 -26', '#8A5A34', 3) + rep(4, (i) => circle(-42 + i * 7, -28, 4.4, i % 2 ? '#5F9E55' : '#8DB95C')) + line('M-15 -42 L-28 -36', '#8F5B3A', 5)) +
      plant(196, 250, 1, '#6FA45B', '#8E6BC0') + plant(238, 266, 1.1, '#4E8F4E', '#F7C948') + plant(438, 254, 1, '#5F9A6A', '#E0567A') + plant(486, 266, 1.15, '#6FA45B', '#FFFFFF') + plant(534, 252, 0.9, '#4E8F4E', '#F2A31B') + plant(152, 270, 0.85, '#5F9A6A', '#E0567A'),
  );
})();

const paithan = (() => {
  const lotus = (x: number, y: number, k: number) => at(x, y, k, path('M0 0 C-8 -8 -6 -20 0 -24 C6 -20 8 -8 0 0 Z M0 0 C-14 -4 -18 -12 -18 -18 C-10 -18 -4 -10 0 0 Z M0 0 C14 -4 18 -12 18 -18 C10 -18 4 -10 0 0 Z', '#F08BA8') + path('M-20 0 C-10 -5 10 -5 20 0 C10 6 -10 6 -20 0 Z', '#4E9A6A'));
  const pillar = (x: number) => rect(x - 6, 130, 12, 70, '#E3B071') + rect(x - 10, 124, 20, 8, '#C98C4B', 2) + rect(x - 10, 196, 20, 8, '#C98C4B', 2);
  return scene(
    'paithan',
    '#F2B56E',
    '#FFF0CC',
    sun(560, 78, 26) + birds(470, 48) + cloud(84, 40, 0.9, '#FFFFFF', 0.6) + path('M0 180 C120 166 260 176 380 170 C500 166 600 178 680 168 V210 H0 Z', '#A9B86A') +
      // A lakeside hall with a peacock-blue curtain, as on Paithani silk.
      rect(96, 98, 250, 28, '#C8553A') + path('M84 100 L110 74 H332 L358 100 Z', '#A53F2B') + rep(9, (i) => circle(112 + i * 27, 112, 5, '#F7C948')) + rect(108, 126, 226, 76, '#7A2F4A') + rep(3, (i) => path(`M${122 + i * 72} 126 H${182 + i * 72} C${178 + i * 72} 156 ${150 + i * 72} 156 ${126 + i * 72} 180 Z`, ['#1F7A8C', '#2F9A8A', '#1F7A8C'][i])) + pillar(112) + pillar(184) + pillar(258) + pillar(330) +
      tower(420, 200, 0.62, '#F0DFC0', '#D3BA92') + rep(4, (i) => rect(0, 200 + i * 7, 680, 7, ['#F3D9A8', '#E2BC80', '#EFCF98', '#D9AE70'][i])) +
      rect(0, 226, 680, 54, '#3F8FA8') + ripples('#CDEBEE', [[60, 244, 60], [230, 262, 50], [520, 246, 70], [430, 268, 40]]) +
      // King and queen in the water, and a pot of sweets on the step.
      at(286, 252, 1.15, path('M-20 0 C-20 -28 16 -28 16 0 Z', '#E0567A') + circle(-2, -34, 10, '#A86B45') + path('M-14 -32 C-14 -50 10 -50 10 -34 C4 -40 -6 -40 -14 -32 Z', '#23213A') + circle(-12, -30, 6, '#23213A') + path('M-6 -46 L-2 -52 L2 -46 Z', '#F7C948') + line('M12 -16 L28 -26', '#A86B45', 5)) +
      at(372, 252, 1.15, path('M-18 0 C-18 -30 20 -30 20 0 Z', '#F2A31B') + circle(0, -36, 10, '#8F5B3A') + path('M-11 -40 L-13 -56 L-6 -48 L0 -58 L6 -48 L13 -56 L11 -40 Z', '#F7C948') + line('M-14 -16 L-28 -30', '#8F5B3A', 5) + circle(-30, -34, 5.4, '#F2C56B')) + line('M318 214 q6 -10 12 0 M340 206 q6 -10 12 0', '#CDEBEE', 3) +
      at(520, 224, 1, path('M-22 -26 H22 C30 -12 20 2 0 2 C-20 2 -30 -12 -22 -26 Z', '#B9563A') + rect(-24, -30, 48, 7, '#D9785A', 3) + rep(5, (i) => circle(-16 + i * 8, -34, 6, '#F2C56B')) + rep(4, (i) => circle(-12 + i * 8, -42, 6, '#F7D48A')) + circle(0, -49, 6, '#F2C56B')) +
      lotus(120, 262, 1) + lotus(170, 250, 0.7) + lotus(600, 264, 1) + lotus(562, 272, 0.7),
  );
})();

const ramtek = (() => {
  const elephantCloud = path('M150 128 C120 126 116 96 142 90 C146 62 186 52 208 68 C230 40 286 42 304 66 C340 52 376 70 374 98 C392 104 396 124 380 132 C388 150 384 168 372 176 C364 180 358 172 364 164 C368 154 362 142 350 136 C320 148 280 146 262 138 C230 150 180 146 150 128 Z', '#5E6E92') + path('M168 116 C160 96 184 80 206 88 C226 66 272 66 288 86 C312 78 340 86 344 104 C320 96 300 104 290 112 C260 98 226 104 210 118 C196 112 180 112 168 116 Z', '#8492B4');
  return scene(
    'ramtek',
    '#7E8FB5',
    '#E3E4DC',
    cloud(520, 30, 1.3, '#A9B4CE', 0.9) + cloud(40, 44, 1.1, '#A9B4CE', 0.8) + elephantCloud + circle(338, 100, 2.6, '#23213A') + line('M452 60 L440 84 L452 84 L438 112', '#FFF3C9', 3, 0.9) +
      rep(16, (i) => line(`M${166 + i * 13} ${152 + (i % 3) * 6} l-5 14`, '#C9D6EC', 2, 0.7)) + line('M400 128 q12 -8 22 0 q12 -8 22 0', '#FFFFFF', 3) +
      // Rāma's hill with its white temples.
      path('M170 280 C250 236 300 190 372 172 C440 150 560 146 620 176 C650 190 668 206 690 214 V280 Z', '#5F8E55') + path('M372 172 C440 150 560 146 620 176 C560 178 520 196 470 194 C430 192 400 184 372 172 Z', '#7FAE66') + rect(430, 150, 176, 14, '#D8C7A6', 2) + rep(9, (i) => rect(434 + i * 20, 144, 11, 7, '#D8C7A6', 1)) + tower(474, 152, 0.62, '#FFFFFF', '#D6DBE6') + tower(524, 152, 0.8, '#FFFFFF', '#D6DBE6') + tower(570, 152, 0.56, '#FFFFFF', '#D6DBE6') +
      path('M0 250 C80 222 190 232 300 244 C440 258 560 238 680 246 V280 H0 Z', '#4E8249') + rep(8, (i) => at(400 + i * 34, 238 + (i % 3) * 8, 0.8, path('M-22 0 C-24 -20 -8 -30 0 -32 C10 -30 24 -20 22 0 C10 8 -10 8 -22 0 Z', i % 2 ? '#3F7F46' : '#5C9A55'))) +
      // The yakṣa, asking the cloud.
      at(116, 256, 1.2, line('M-6 0 V-20 M6 0 V-20', '#A86B45', 5) + path('M-15 -14 C-15 -52 15 -52 15 -14 Z', '#F7C948') + path('M-15 -30 L15 -44 L15 -36 L-14 -20 Z', '#C8402F') + circle(0, -58, 10, '#A86B45') + path('M-11 -58 C-12 -74 12 -74 11 -60 C4 -66 -4 -66 -11 -58 Z', '#23213A') + path('M-7 -68 L0 -80 L7 -68 Z', '#F2B53A') + line('M12 -40 L26 -58 M-11 -40 L-2 -30 L20 -50', '#A86B45', 4.6) + circle(27, -62, 5, '#FFFFFF') + circle(33, -58, 4, '#FBEBB8') + circle(23, -56, 4, '#FFFFFF')) +
      rep(6, (i) => line(`M${40 + i * 7} 274 q${i - 3} -16 ${i * 3 - 8} -28`, '#7FAE66', 3)),
  );
})();

const kotdwar = (() => {
  const sal = (x: number, y: number, k: number, c: string) => at(x, y, k, line('M0 0 V-74', '#6B4630', 8) + path('M-34 -60 C-44 -94 -20 -124 0 -136 C22 -124 46 -94 34 -60 C14 -46 -14 -46 -34 -60 Z', c) + path('M-22 -74 C-26 -98 -10 -114 0 -122 C2 -102 -8 -84 -22 -74 Z', '#8DB96A', 0.7));
  const hut = (x: number, y: number, k: number) => at(x, y, k, rect(-30, -32, 60, 32, '#D9A868') + path('M-44 -30 L0 -68 L44 -30 C20 -36 -20 -36 -44 -30 Z', '#B98A3E') + line('M-30 -36 L0 -62 L30 -36', '#8F6A2C', 2, 0.7) + path('M-9 0 V-18 C-9 -26 9 -26 9 -18 V0 Z', '#6B4630'));
  return scene(
    'kotdwar',
    '#94D0EA',
    '#F7F6DC',
    sun(590, 54, 22) + cloud(250, 30, 0.9) + path('M0 160 L90 96 L170 136 L268 74 L350 128 L440 88 L540 140 L620 104 L680 134 V210 H0 Z', '#8FB5C4') + path('M0 188 C110 146 220 170 330 160 C450 150 580 170 680 156 V280 H0 Z', '#7DAA72') +
      sal(48, 224, 1, '#3F7F46') + sal(110, 214, 0.76, '#5C9A55') + sal(636, 222, 1, '#3F7F46') + sal(576, 212, 0.74, '#5C9A55') + hut(196, 214, 1) + hut(262, 204, 0.72) +
      path('M0 220 C150 202 320 214 440 210 C560 206 630 214 680 208 V280 H0 Z', '#A9CB72') + path('M420 280 C452 256 520 240 580 236 L680 232 V280 Z', '#7FC3D2') + ripples('#E6F6F4', [[520, 256, 50], [590, 248, 40], [560, 272, 60]]) +
      // The boy holds the cub's jaws open and counts.
      at(300, 262, 1.24, path('M34 0 V-14 H42 V0 Z M66 0 V-14 H74 V0 Z', '#D9984A') + path('M28 -14 C28 -36 78 -38 80 -16 C76 -6 34 -4 28 -14 Z', '#E9AE5C') + line('M79 -20 C92 -24 90 -38 98 -40', '#D9984A', 4) + circle(100, -42, 4.4, '#8F5B2E') + circle(28, -32, 18, '#C98238') + circle(28, -32, 13, '#F0BC70') + circle(16, -46, 5, '#C98238') + circle(38, -48, 5, '#C98238') + circle(25, -37, 2, '#23213A') + circle(34, -36, 2, '#23213A') + path('M13 -32 L20 -36 L20 -20 L14 -22 Z', '#8E2F3A') + path('M14 -32 l3 4 l3 -5 Z M15 -22 l2 -4 l3 4 Z', '#FFFFFF')) +
      at(292, 264, 1.2, line('M-6 0 V-16 M6 0 V-16', '#A86B45', 6) + path('M-13 -12 C-13 -42 13 -42 13 -12 Z', '#E0662B') + circle(0, -50, 12, '#A86B45') + path('M-13 -50 C-14 -68 14 -68 13 -52 C6 -58 -6 -58 -13 -50 Z', '#23213A') + circle(0, -66, 5, '#23213A') + circle(5, -49, 1.8, '#23213A') + line('M2 -43 q4 3 7 0', '#7A2F2A', 2) + line('M10 -32 L20 -40 M10 -26 L19 -24', '#A86B45', 5)) +
      rep(7, (i) => circle(80 + i * 22, 256 + (i % 3) * 7, 4, ['#E0567A', '#FFFFFF', '#F7C948'][i % 3])) + rep(6, (i) => line(`M${30 + i * 8} 280 q${i - 3} -14 ${i * 3 - 8} -26`, '#6E9A4E', 3)),
  );
})();

const thrissur = (() => {
  const lamp = (x: number, y: number, k: number) => at(x, y, k, circle(0, -80, 26, '#F7C948', 0.22) + rect(-14, -6, 28, 6, '#B98A2E', 2) + line('M0 -6 V-66', '#D9A93E', 6) + circle(0, -34, 6, '#D9A93E') + path('M-16 -66 H16 C14 -56 -14 -56 -16 -66 Z', '#F2C24E') + rep(3, (i) => path(`M${-10 + i * 10} -66 C${-15 + i * 10} -74 ${-10 + i * 10} -80 ${-10 + i * 10} -86 C${-10 + i * 10} -80 ${-5 + i * 10} -74 ${-10 + i * 10} -66 Z`, '#FFB347')));
  const head = (x: number, y: number, c: string, flower: string) => circle(x, y, 13, c) + path(`M${x - 24} 280 C${x - 24} ${y + 14} ${x + 24} ${y + 14} ${x + 24} 280 Z`, c) + (flower ? circle(x + 8, y - 9, 4.4, flower) + circle(x + 13, y - 4, 3.6, flower) : '');
  return scene(
    'thrissur',
    '#3A1F2E',
    '#7A3B2E',
    // Inside the temple theatre: carved roof, pillars, one great lamp.
    path('M0 0 H680 V46 L470 78 H210 L0 46 Z', '#5B2E22') + rep(17, (i) => line(`M${i * 42.5} 0 L${210 + i * 16.2} 78`, '#8A4A30', 4, 0.8)) + line('M0 46 L210 78 H470 L680 46', '#C98C4B', 6) + rect(196, 78, 288, 148, '#B5573A') + rect(208, 84, 264, 136, '#D98A4A') + path('M208 84 H262 C254 130 226 150 208 210 Z M472 84 H418 C426 130 454 150 472 210 Z', '#A52A2F') + rep(8, (i) => circle(214 + i * 36, 88, 5, '#F7C948')) +
      rep(2, (i) => at(i ? 560 : 120, 226, 1, rect(-13, -168, 26, 168, '#7A4028') + rep(4, (j) => rect(-17, -160 + j * 46, 34, 9, '#C98C4B', 3)))) +
      rect(150, 220, 380, 16, '#8A4A30', 3) + rect(150, 220, 380, 5, '#E3A868', 2) +
      // The actor: tall crown, green face, wide skirt, hands in a gesture.
      at(340, 220, 1.08, line('M-10 0 V-14 M10 0 V-14', '#F0E2C8', 5) + path('M-46 -12 C-44 -44 -20 -56 0 -56 C20 -56 44 -44 46 -12 C20 -4 -20 -4 -46 -12 Z', '#FFFFFF') + path('M-46 -12 C-20 -4 20 -4 46 -12 L45 -19 C20 -11 -20 -11 -45 -19 Z', '#C8402F') + rep(5, (i) => line(`M${-28 + i * 14} -14 L${-12 + i * 6} -50`, '#D9CDBA', 2)) + path('M-17 -50 C-20 -78 20 -78 17 -50 Z', '#C8402F') + path('M-12 -70 H12 L0 -52 Z', '#F7C948') + circle(0, -86, 13, '#3FA764') + path('M-14 -80 C-10 -66 10 -66 14 -80 C8 -74 -8 -74 -14 -80 Z', '#FFFFFF') + line('M-8 -89 h6 M2 -89 h6', '#23213A', 3) + circle(0, -80, 2, '#E0463A') + path('M-17 -92 C-16 -108 -8 -112 0 -128 C8 -112 16 -108 17 -92 C6 -98 -6 -98 -17 -92 Z', '#F2B53A') + circle(0, -106, 5, '#C8402F') + line('M-16 -62 L-40 -72 L-46 -92 M16 -62 L42 -58 L56 -76', '#C8402F', 7) + line('M-46 -92 l-6 -9 M-46 -92 l1 -11 M-46 -92 l7 -7 M56 -76 l-3 -10 M56 -76 l5 -9 M56 -76 l10 -3', '#F0E2C8', 3)) +
      lamp(222, 238, 0.86) + lamp(458, 238, 0.86) +
      head(70, 246, '#2A1626', '#FFFFFF') + head(138, 254, '#351B2C', '') + head(204, 260, '#2A1626', '#F2A31B') + head(276, 264, '#351B2C', '') + head(402, 264, '#351B2C', '#FFFFFF') + head(474, 260, '#2A1626', '') + head(544, 254, '#351B2C', '#F2A31B') + head(612, 246, '#2A1626', ''),
  );
})();

const nainital = (() => {
  const pine = (x: number, y: number, k: number, c: string) => at(x, y, k, rect(-3, -8, 6, 10, '#6B4630') + path('M0 -90 L13 -62 L6 -63 L22 -36 L12 -38 L30 -4 H-30 L-12 -38 L-22 -36 L-6 -63 L-13 -62 Z', c));
  const cottage = (x: number, y: number, k: number, roof: string) => at(x, y, k, rect(-22, -22, 44, 22, '#FBF1E2') + path('M-28 -20 L0 -42 L28 -20 Z', roof) + rect(-15, -15, 9, 9, '#6B8FA8') + rect(6, -15, 9, 9, '#6B8FA8') + rect(-4, -14, 8, 14, '#8A5A34'));
  const sail = (x: number, y: number, k: number, a: string, b: string) => at(x, y, k, path('M0 -58 C18 -40 24 -22 22 -6 H0 Z', a) + path('M-3 -50 C-16 -34 -18 -18 -18 -6 H-3 Z', b) + line('M-1 -62 V2', '#7A4E32', 2.6) + path('M-28 0 H30 C24 12 -18 12 -28 0 Z', '#8A4B2E'));
  return scene(
    'nainital',
    '#79BEE6',
    '#EAF4EC',
    sun(110, 48, 20) + cloud(300, 24, 0.9) + cloud(560, 40, 1) +
      path('M0 150 C70 90 130 62 190 92 C240 60 290 52 340 96 C390 48 460 40 520 84 C580 56 640 90 680 120 V210 H0 Z', '#6FA58A') + path('M0 176 C90 122 170 126 240 158 C320 130 400 120 470 152 C550 116 620 136 680 158 V214 H0 Z', '#4E8A66') +
      cottage(116, 168, 0.8, '#C8553A') + cottage(168, 180, 0.7, '#3E6FA0') + cottage(566, 164, 0.8, '#C8553A') + cottage(520, 178, 0.66, '#7A9A4E') + cottage(612, 182, 0.7, '#3E6FA0') + rep(9, (i) => pine([56, 84, 208, 236, 440, 470, 640, 26, 660][i], [188, 194, 186, 192, 186, 192, 200, 204, 210][i], [0.7, 0.56, 0.6, 0.5, 0.6, 0.5, 0.7, 0.8, 0.8][i], i % 2 ? '#2F6B4C' : '#3B7D58')) +
      // The lake, shaped like an eye.
      path('M-20 232 C120 178 520 174 700 226 V300 H-20 Z', '#3F8FA0') + path('M80 214 C200 190 460 188 600 210 C480 224 220 228 80 214 Z', '#6FB9C0', 0.7) + ripples('#DDF3F0', [[150, 226, 60], [420, 214, 60], [300, 240, 70], [540, 238, 50], [200, 262, 60]]) + sail(250, 222, 0.8, '#F7C948', '#FFFFFF') + sail(452, 232, 0.94, '#E0567A', '#FFFFFF') + sail(372, 206, 0.5, '#FFFFFF', '#8FC7E8') +
      // A white crane, the shape the yakṣa took.
      path('M300 280 C330 262 400 260 440 280 Z', '#8DAE62') + at(366, 266, 1.1, line('M-3 0 V-24 M5 0 V-24', '#5B5A6A', 2.4) + path('M-24 -30 C-16 -50 10 -48 18 -34 C10 -18 -10 -18 -24 -30 Z', '#FFFFFF') + path('M-28 -28 C-14 -36 0 -34 8 -26 C-6 -20 -18 -20 -28 -28 Z', '#D6DBE6') + line('M14 -37 C28 -46 12 -58 22 -68', '#FFFFFF', 5.4) + circle(23, -69, 5, '#FFFFFF') + line('M27 -69 L42 -64', '#F2B53A', 3.4) + circle(24, -70, 1.3, '#23213A')) +
      pine(30, 284, 1.1, '#28593F') + pine(84, 290, 0.9, '#2F6B4C') + pine(652, 286, 1.1, '#28593F') + pine(600, 290, 0.84, '#2F6B4C'),
  );
})();

const spiti = (() => {
  const block = (x: number, y: number, w: number, h: number) => rect(x, y - h, w, h, '#FBF3E4') + rect(x - 1, y - h, w + 2, 5, '#A53F2B') + rep(Math.max(1, Math.floor(w / 13)), (i) => rect(x + 4 + i * 13, y - h + 10, 6, 7, '#5B2E22', 1));
  const flags = (x: number, y: number, w: number, d: number) => line(`M${x} ${y} Q${x + w / 2} ${y + d} ${x + w} ${y + 6}`, '#5B4A42', 1.6) + rep(9, (i) => { const t = (i + 0.8) / 10; const fy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + d) + t * t * (y + 6); return rect(x + w * t - 5, fy, 11, 13, ['#2E6FB0', '#FFFFFF', '#C8402F', '#3FA764', '#F7C948'][i % 5]); });
  const ant = (x: number, y: number, k: number) => at(x, y, k, line('M-8 -4 L-14 4 M-2 -4 L-4 5 M4 -4 L8 5 M12 -7 L19 -14 M10 -8 L13 -17', '#3A2320', 1.8) + path('M-18 -6 C-18 -13 -6 -13 -5 -6 C-6 0 -18 0 -18 -6 Z', '#5B2E22') + circle(0, -6, 4.4, '#6E3A2A') + circle(9, -7, 5, '#5B2E22'));
  return scene(
    'spiti',
    '#3F7FC8',
    '#D6E8F2',
    sun(566, 56, 20) + cloud(80, 40, 0.8) +
      path('M-10 170 L70 78 L128 120 L206 40 L290 116 L352 72 L430 126 L520 62 L600 118 L690 74 V210 H-10 Z', '#A58A86') + path('M206 40 L290 116 L262 108 L244 122 L222 98 L200 112 L176 90 L160 94 Z M520 62 L584 107 L556 104 L540 118 L516 98 L494 108 L474 96 Z M70 78 L112 108 L88 108 L70 122 L52 106 L36 114 Z M352 72 L396 103 L374 102 L358 114 L338 98 L322 98 Z', '#FFFFFF') +
      // Garuḍa high above the peaks.
      at(414, 44, 1, path('M0 0 C-12 -18 -40 -22 -62 -12 C-48 -8 -46 -2 -52 4 C-34 -2 -18 4 -4 10 Z M0 0 C12 -18 40 -22 62 -12 C48 -8 46 -2 52 4 C34 -2 18 4 4 10 Z', '#C98A3E') + path('M-7 -2 C-7 -12 7 -12 7 -2 L4 16 L10 26 H-10 L-4 16 Z', '#8A5A2E') + circle(0, -9, 5, '#FBF3E4') + path('M3 -9 L10 -6 L3 -5 Z', '#F2B53A')) +
      path('M-10 206 C80 168 160 178 240 196 C330 160 420 158 500 190 C580 178 640 186 690 176 V280 H-10 Z', '#C9A68A') +
      // The monastery, heaped on its cone of rock.
      path('M226 236 C262 212 290 176 340 104 C392 172 424 208 462 236 Z', '#B58A6A') + path('M340 104 C392 172 424 208 462 236 H372 C376 190 364 146 340 104 Z', '#9A7056') + block(322, 126, 36, 22) + block(302, 150, 34, 24) + block(340, 152, 42, 26) + block(286, 176, 40, 24) + block(330, 180, 36, 26) + block(370, 176, 32, 22) + block(270, 204, 44, 26) + block(318, 208, 40, 26) + block(362, 206, 48, 28) + rect(334, 96, 12, 9, '#F2B53A', 1) + line('M340 96 V84', '#7A4E32', 2) +
      flags(96, 150, 206, 34) + flags(378, 144, 200, 40) + line('M96 150 V206 M578 150 V200', '#7A4E32', 3) +
      path('M-10 236 C120 214 300 232 440 226 C560 222 640 230 690 222 V280 H-10 Z', '#D9BE9A') + path('M190 280 C250 250 340 252 392 240 C420 232 400 226 372 224 L382 220 C430 224 450 236 420 248 C370 262 320 264 290 280 Z', '#F3E2C4') +
      // Ants on the road, step by step, and an open book on the stone.
      ant(236, 270, 1) + ant(282, 262, 0.92) + ant(326, 256, 0.84) + ant(366, 250, 0.72) + path('M478 280 C482 256 566 252 580 280 Z', '#A58A86') + at(530, 256, 1, path('M0 0 C-10 -8 -26 -9 -36 -5 V-24 C-26 -28 -10 -26 0 -18 C10 -26 26 -28 36 -24 V-5 C26 -9 10 -8 0 0 Z', '#FFFDF4') + line('M0 -18 V0 M-28 -18 q12 -3 21 3 M-28 -12 q12 -3 21 3 M28 -18 q-12 -3 -21 3 M28 -12 q-12 -3 -21 3', '#B98A54', 1.8) + line('M-36 -5 C-26 -9 -10 -8 0 0 C10 -8 26 -9 36 -5', '#C8402F', 3)),
  );
})();

export const SCENES: Record<PlaceId, string> = {
  varanasi, jaipur, kutch, srinagar, punjab, hampi, konark, kaziranga, kerala, kanyakumari,
  madurai, mysuru, hyderabad, mumbai, ujjain, rishikesh, nalanda, darjeeling, kolkata, sundarbans,
  puri, mahabalipuram, goa, ajanta, jaisalmer, delhi, ladakh, shimla, meghalaya, narmada,
  santiniketan, amritsar, thanjavur, lucknow, agra, sriharikota, flowervalley, tawang, udaipur, chilika,
  sanchi, gangtok, kanchipuram, prayagraj, pune, gir, chitrakoot, rameswaram, bithoor, kurukshetra,
  bharatpur, gwalior, almora, nilgiri, surat, loktak, nashik, bhopal, madhubani, bhimbetka,
  sambhar, vijayapura, patna, rajgir, paithan, ramtek, kotdwar, thrissur, nainital, spiti,
};
