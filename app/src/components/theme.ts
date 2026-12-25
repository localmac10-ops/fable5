// Design tokens: every colour, text size, corner radius and gap in the app comes from here.
// theme.test.ts fails when a component writes a raw font size or corner radius instead.

export const colors = {
  // Indigo is the app's own colour: buttons, selection, links, progress.
  primary: '#2E3A8C',
  primaryDark: '#1F2866',
  primaryLight: '#E9EBFA',
  // Marigold: rewards and highlights.
  marigold: '#F2A31B',
  marigoldDark: '#8A4B08',
  marigoldLight: '#FDF1D7',
  // Green only ever means "correct" or "done".
  leaf: '#2E7D4F',
  leafDark: '#1E5C38',
  leafLight: '#E4F3E9',
  // Sindoor red only ever means "wrong" or a destructive action.
  red: '#C8402F',
  redDark: '#9C2C1F',
  redLight: '#FCEBE8',
  ink: '#23213A',
  muted: '#62607A',
  line: '#E4E2EC',
  lineDark: '#CBC8D8',
  card: '#FBF7F0',
  bg: '#FFFFFF',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#D5D9F5',
  overlay: 'rgba(35,33,58,0.5)',
};

/** Text sizes. `glyph` and `poster` are for a single letter or word on show, not for reading. */
export const size = { xs: 13, sm: 15, md: 17, lg: 20, xl: 24, xxl: 30, xxxl: 40, glyph: 64, poster: 112 };

/** Corner radii: small parts, controls, cards and sheets, circles. */
export const radius = { sm: 8, md: 14, lg: 24, full: 999 };

/** Column widths: text and exercises, and the wider path. */
export const width = { column: 560, path: 680, rail: 232 };

/** From this window width on, the tabs move to a rail at the side. */
export const WIDE = 900;

/**
 * Shuka Text is Mukta with the Gurmukhi of its sister font Mukta Mahee (tools/fonts.py): Devanagari,
 * Gurmukhi and every Roman letter with marks (ā ṛ ṣ ṃ ḥ) in one design, so a line never changes font half-way. Tiro Devanagari Sanskrit was drawn for Sanskrit and its conjuncts;
 * it is used where a Sanskrit word or sentence is the thing being learned.
 */
export const font = { regular: 'ShukaText_Regular', bold: 'ShukaText_Bold', sanskrit: 'TiroDevanagariSanskrit_400Regular' };

/** Line height that fits Devanagari marks above and below at any size. */
export const leading = (fontSize: number) => Math.round(fontSize * (fontSize >= size.glyph ? 1.4 : 1.5));
