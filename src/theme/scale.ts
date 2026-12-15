import { Dimensions, StyleSheet } from 'react-native';

/**
 * How much bigger the interface is drawn than the mockups on a 390 dp wide phone.
 * Raise or lower this one number to resize every screen: text, icons, cards and spacing.
 */
const ENLARGEMENT = 1.18;

/** Narrow phones get a little less of it and wide ones a little more, so lines still fit. */
const { width, height } = Dimensions.get('window');
const widthOffset = (Math.min(width, height) - 390) / 600;

export const UI_SCALE = ENLARGEMENT + Math.min(Math.max(widthOffset, -0.1), 0.07);

export const scale = (size: number) => size * UI_SCALE;

/** Numbers that are not lengths, and hairlines that should stay thin. */
const UNSCALED = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'opacity',
  'zIndex',
  'aspectRatio',
  'borderWidth',
  'borderTopWidth',
  'borderBottomWidth',
]);

/** `StyleSheet.create` with every length enlarged by `UI_SCALE`. */
export const createStyles: typeof StyleSheet.create = (styles) =>
  StyleSheet.create(
    Object.fromEntries(
      Object.entries(styles).map(([name, style]) => [
        name,
        Object.fromEntries(
          Object.entries(style as object).map(([key, value]) => [
            key,
            typeof value === 'number' && !UNSCALED.has(key) ? scale(value) : value,
          ]),
        ),
      ]),
    ) as typeof styles,
  );
