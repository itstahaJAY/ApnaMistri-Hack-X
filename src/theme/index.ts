/**
 * Design tokens measured from the Bookings mockup (756 px wide = 390 dp). Lengths
 * are enlarged by `createStyles`, see `scale.ts`.
 * Every screen uses these colours, even where its own mockup drifts from them.
 */
export const colors = {
  green: '#194027',
  greenLine: '#345a3d',
  cream: '#fbefd5',
  creamEdge: '#fff9e0',
  creamText: '#faefd6',
  headerSubtitle: '#d5dcc0',
  headerLine: 'rgba(190, 206, 170, 0.36)',
  parchment: '#f5e7c9',
  track: 'rgba(165, 158, 100, 0.27)',
  note: '#dedbba',
  confirmed: '#c7dbaf',
  confirmedIcon: '#3c8151',
  confirmedTick: '#cbe8b4',
  avatarRing: '#5c8257',
  text: '#0d0d08',
  textMuted: '#45412f',
  textGreen: '#16301b',
  gold: '#d3a553',
  windowGold: '#e0be62',
  iconGrey: '#6b6555',
  danger: '#e53b30',
  /** Button that answers a call. */
  answer: '#2f8f4e',
  /** Danger colour for text and icons on cream. */
  dangerText: '#a32a21',
  dangerTint: '#f3d3c0',
  white: '#ffffff',
  hairline: '#d7cbb1',

  // Tints of the colours above, for parts the Bookings screen does not have.
  mint: '#dfe5c3',
  sage: '#a9b08c',
  stepPending: '#cbc49d',
  goldSoft: '#e6cd93',
  goldTint: '#f3dda6',
  goldLine: '#d0b272',
  brown: '#74551a',
  online: '#62b26c',
  mapLand: '#f8ecd0',
  mapRoad: '#fffcf0',
  mapBlock: '#ecdcb8',
  scrim: 'rgba(20, 26, 18, 0.42)',
} as const;

export { createStyles, scale, UI_SCALE } from './scale';

export const fonts = {
  regular: 'InterTight_400Regular',
  medium: 'InterTight_500Medium',
  semibold: 'InterTight_600SemiBold',
  bold: 'InterTight_700Bold',
} as const;

export const spacing = {
  /** Space between the screen edge and the cards. */
  gutter: 10,
  /** The same space on the notification, request and profile screens. */
  page: 14,
  /** The same space on the job chat. */
  chat: 11,
  /** Space between the screen edge and the header content. */
  header: 16,
  /** Space between stacked cards. */
  cardGap: 10.3,
} as const;

export const radii = {
  card: 13,
  note: 4.5,
  field: 6.5,
  panel: 8.5,
  pill: 999,
} as const;
