// Shuka (शुकः), the guide: a rose-ringed parakeet with a traveller's marigold scarf.
// Drawn for this app; shares its look with the app icon (tools/brand/parrot.mjs).

const C = {
  body: '#4DB46C',
  back: '#2F8F58',
  wing: '#1F7A4A',
  belly: '#A6DDA6',
  tail: '#1E7F8C',
  tailLight: '#3FA6B0',
  beak: '#D8402F',
  beakDark: '#A62C20',
  ring: '#23213A',
  rose: '#EE8AA8',
  scarf: '#F2A31B',
  scarfDark: '#D2820A',
  foot: '#8C7A72',
};

export type ShukaPose = 'perch' | 'cheer' | 'read';

/** Head and neck, in the coordinates of the full figure (centre about 118, 62). */
const head = (eye: 'open' | 'happy') => `
  <path d="M84 40 C88 20 110 12 130 20 C150 28 158 48 152 68 C148 86 130 96 112 94 C92 92 80 78 80 60 Z" fill="${C.body}"/>
  <path d="M86 38 C92 20 112 12 130 20 C120 20 104 26 96 40 Z" fill="${C.belly}" opacity="0.55"/>
  <path d="M84 78 C96 92 122 98 144 82" fill="none" stroke="${C.ring}" stroke-width="5" stroke-linecap="round"/>
  <path d="M83 85 C97 100 124 105 145 89" fill="none" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>
  <path d="M142 44 C160 40 176 50 175 70 C174 78 170 83 166 84 C166 74 160 70 151 70 L143 70 C138 62 137 51 142 44 Z" fill="${C.beak}"/>
  <path d="M143 70 L153 70 C159 71 162 76 160 81 C153 84 145 80 141 74 Z" fill="${C.beakDark}"/>
  <circle cx="149" cy="51" r="1.8" fill="${C.beakDark}"/>
  ${
    eye === 'open'
      ? `<circle cx="125" cy="50" r="11" fill="#fff"/><circle cx="128" cy="50" r="6.6" fill="${C.ring}"/><circle cx="130.4" cy="47.4" r="2.3" fill="#fff"/>`
      : `<path d="M114 53 C117 42 131 42 135 53" fill="none" stroke="${C.ring}" stroke-width="4.5" stroke-linecap="round"/>`
  }
  <ellipse cx="112" cy="68" rx="7" ry="4.5" fill="${C.rose}" opacity="0.55"/>`;

const tail = `
  <path d="M66 146 C50 170 38 196 34 224 L48 220 C56 200 72 180 92 164 Z" fill="${C.tail}"/>
  <path d="M74 152 C62 174 54 196 52 216 L64 206 C70 190 82 176 96 166 Z" fill="${C.tailLight}"/>`;

const torso = `
  <path d="M86 78 C64 96 54 124 62 148 C70 170 98 182 122 172 C148 160 158 128 150 102 C146 90 140 84 134 80 Z" fill="${C.body}"/>
  <path d="M118 96 C140 100 150 122 142 146 C136 162 122 172 108 172 C124 150 128 120 118 96 Z" fill="${C.belly}"/>`;

const scarf = `
  <path d="M80 86 C96 104 126 110 148 92 L150 102 C130 120 96 116 78 98 Z" fill="${C.scarf}"/>
  <path d="M84 100 C76 110 72 122 74 134 L84 128 L92 136 C92 122 94 112 98 106 Z" fill="${C.scarfDark}"/>`;

const wingDown = `
  <path d="M92 104 C68 108 54 134 60 164 C82 164 106 146 110 122 C111 112 104 103 92 104 Z" fill="${C.wing}"/>
  <path d="M66 156 C82 152 96 142 102 126 M62 146 C76 142 88 132 94 118" fill="none" stroke="${C.back}" stroke-width="4" stroke-linecap="round"/>`;

const wingUp = `
  <path d="M96 116 C76 112 44 92 32 56 C46 60 54 58 58 54 C64 66 74 72 84 74 C98 82 108 100 104 112 Z" fill="${C.wing}"/>
  <path d="M46 70 C56 86 72 98 88 104 M62 66 C70 80 82 90 94 96" fill="none" stroke="${C.back}" stroke-width="4" stroke-linecap="round"/>`;

const feet = `
  <path d="M100 172 V188 M92 190 H108 M124 168 V186 M116 188 H132" fill="none" stroke="${C.foot}" stroke-width="5" stroke-linecap="round"/>`;

const branch = `
  <path d="M28 192 C70 186 130 194 184 188" fill="none" stroke="#7A4E32" stroke-width="9" stroke-linecap="round"/>
  <path d="M160 188 C168 176 180 172 190 174 C186 186 174 190 160 188 Z" fill="${C.back}"/>
  <path d="M46 191 C40 180 30 176 22 178 C24 188 34 192 46 191 Z" fill="${C.body}"/>`;

const book = `
  <path d="M96 176 L140 164 L186 176 L186 206 L140 194 L96 206 Z" fill="#fff" stroke="#2E3A8C" stroke-width="5" stroke-linejoin="round"/>
  <path d="M140 164 V194 M106 184 L130 178 M106 193 L130 187 M150 178 L176 184 M150 187 L176 193" fill="none" stroke="#2E3A8C" stroke-width="3" stroke-linecap="round"/>`;

const wrap = (body: string, box = '0 0 200 230') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;

export const SHUKA: Record<ShukaPose, string> = {
  perch: wrap(tail + torso + feet + branch + wingDown + scarf + head('open')),
  cheer: wrap(tail + torso + feet + branch + scarf + wingUp + head('happy')),
  read: wrap(tail + torso + wingDown + scarf + `<g transform="rotate(7 112 84)">${head('open')}</g>` + book),
};

/** Head only, for avatars and small places. */
export const SHUKA_HEAD = wrap(head('open'), '72 6 112 104');
