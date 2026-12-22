// The travellers met along the way. Head and shoulders in a circle, drawn for this app.

export type PersonId = 'ravi' | 'mira' | 'lata' | 'arjuna' | 'kabira';

const INK = '#23213A';

type Look = { bg: string; skin: string; shade: string; behind?: string; top: string; front: string; brows?: string; blush?: boolean };

function person(l: Look): string {
  const brow = l.brows ?? INK;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <clipPath id="c"><circle cx="100" cy="100" r="100"/></clipPath>
  <g clip-path="url(#c)">
    <rect width="200" height="200" fill="${l.bg}"/>
    ${l.behind ?? ''}
    <path d="M82 128 H118 V158 H82 Z" fill="${l.shade}"/>
    ${l.top}
    <circle cx="58" cy="98" r="9" fill="${l.shade}"/><circle cx="142" cy="98" r="9" fill="${l.shade}"/>
    <path d="M58 84 C58 52 76 40 100 40 C124 40 142 52 142 84 C142 120 124 142 100 142 C76 142 58 120 58 84 Z" fill="${l.skin}"/>
    <path d="M74 80 C78 76 86 76 90 79 M110 79 C114 76 122 76 126 80" fill="none" stroke="${brow}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="82" cy="93" rx="4.6" ry="5.6" fill="${INK}"/><ellipse cx="118" cy="93" rx="4.6" ry="5.6" fill="${INK}"/>
    <circle cx="83.6" cy="91" r="1.5" fill="#fff"/><circle cx="119.6" cy="91" r="1.5" fill="#fff"/>
    <path d="M100 96 C98 103 97 107 101 108" fill="none" stroke="${l.shade}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M86 117 C92 126 108 126 114 117" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${l.blush === false ? '' : `<ellipse cx="72" cy="108" rx="7" ry="4.5" fill="#D9604C" opacity="0.28"/><ellipse cx="128" cy="108" rx="7" ry="4.5" fill="#D9604C" opacity="0.28"/>`}
    ${l.front}
  </g></svg>`;
}

const shoulders = (fill: string) => `<path d="M20 210 C22 172 50 152 82 150 C90 162 110 162 118 150 C150 152 178 172 180 210 Z" fill="${fill}"/>`;

export const PEOPLE: Record<PersonId, string> = {
  // Ravi, a schoolboy from Chennai.
  ravi: person({
    bg: '#CFE6F2',
    skin: '#8F5B3A',
    shade: '#754727',
    top: `${shoulders('#FFFFFF')}<path d="M82 150 L100 172 L118 150 L126 154 L108 186 L100 178 L92 186 L74 154 Z" fill="#DDE3F2"/><path d="M96 178 L104 178 L108 210 L92 210 Z" fill="#2E3A8C"/>`,
    front: `<path d="M54 90 C46 46 72 24 104 26 C138 26 154 52 146 90 C142 78 138 68 130 62 C112 68 88 64 76 56 C66 64 60 76 54 90 Z" fill="#1D1A2B"/>`,
  }),
  // Mīrā, a girl from Jaipur, in an orange odhni.
  mira: person({
    bg: '#FBE0C4',
    skin: '#B97A4E',
    shade: '#9C6038',
    behind: `<path d="M40 210 C30 120 36 28 100 24 C164 28 170 120 160 210 Z" fill="#E0662B"/><path d="M46 210 C38 124 44 36 100 32 C156 36 162 124 154 210" fill="none" stroke="#F7C948" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>`,
    top: shoulders('#B02A5B') + `<path d="M34 176 C60 156 84 154 96 210 L20 210 Z" fill="#E0662B"/>`,
    front: `<path d="M56 92 C50 52 72 34 100 34 C128 34 150 52 144 92 C140 70 126 54 100 50 C74 54 60 70 56 92 Z" fill="#241A2E"/>
      <path d="M100 34 V52" stroke="#E5B04A" stroke-width="4"/><circle cx="100" cy="56" r="5" fill="#F7C948"/><circle cx="100" cy="74" r="3.6" fill="#C8402F"/>
      <circle cx="58" cy="112" r="5" fill="#F7C948"/><circle cx="142" cy="112" r="5" fill="#F7C948"/>`,
  }),
  // Latā, a young woman from Assam, in a white and red mekhela sador.
  lata: person({
    bg: '#D8EBD5',
    skin: '#D9A273',
    shade: '#BD8456',
    behind: `<circle cx="138" cy="42" r="24" fill="#2A2030"/><circle cx="150" cy="30" r="8" fill="#F4F0FF"/><circle cx="158" cy="40" r="7" fill="#F4F0FF"/><circle cx="142" cy="24" r="6" fill="#F4F0FF"/>`,
    top: shoulders('#C8402F') + `<path d="M118 150 C96 170 60 186 34 210 L180 210 C178 176 150 152 118 150 Z" fill="#FFFDF6"/><path d="M118 152 C98 172 66 188 44 208" fill="none" stroke="#C8402F" stroke-width="7" stroke-dasharray="7 6"/>`,
    front: `<path d="M55 92 C48 48 74 28 104 30 C136 32 152 56 145 92 C140 74 130 60 112 52 C98 66 70 70 55 92 Z" fill="#2A2030"/><circle cx="100" cy="76" r="4" fill="#C8402F"/>`,
  }),
  // Arjuna, a farmer's son from Punjab, in a turban.
  arjuna: person({
    bg: '#FBEBB8',
    skin: '#C08656',
    shade: '#A36B3E',
    top: shoulders('#2E7D4F') + `<path d="M88 154 L100 178 L112 154" fill="none" stroke="#1E5C38" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    front: `<path d="M52 74 C44 34 70 12 102 12 C138 12 158 38 148 74 C136 60 118 54 100 42 C84 56 66 60 52 74 Z" fill="#2E3A8C"/>
      <path d="M52 74 C62 54 86 50 112 18 M60 48 C76 44 90 34 98 14 M148 74 C140 56 122 48 100 42 M150 56 C140 44 126 38 112 34" fill="none" stroke="#5563C1" stroke-width="4" stroke-linecap="round"/>
      <path d="M80 114 C86 110 94 110 100 113 C106 110 114 110 120 114" fill="none" stroke="#1D1A2B" stroke-width="4" stroke-linecap="round"/>`,
  }),
  // Kabīra, a weaver and storyteller, the eldest of them.
  kabira: person({
    bg: '#E3DDF3',
    skin: '#9A6642',
    shade: '#7E4F2E',
    brows: '#FFFFFF',
    blush: false,
    top: shoulders('#F4E7CE') + `<path d="M58 154 C70 180 72 196 70 210 L44 210 C44 188 48 168 58 154 Z" fill="#C8402F"/>`,
    front: `<path d="M58 64 C58 34 78 24 100 24 C122 24 142 34 142 64 C120 56 80 56 58 64 Z" fill="#FFFDF6"/><path d="M58 64 C80 56 120 56 142 64" fill="none" stroke="#D9C9A5" stroke-width="5"/>
      <path d="M56 98 C60 116 72 122 82 118 C88 110 96 109 100 112 C104 109 112 110 118 118 C128 122 140 116 144 98 C148 138 126 168 100 170 C74 168 52 138 56 98 Z" fill="#FFFDF6"/>
      <path d="M90 124 C95 129 105 129 110 124" fill="none" stroke="#7E4F2E" stroke-width="4" stroke-linecap="round"/>`,
  }),
};
