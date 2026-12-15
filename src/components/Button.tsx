import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, createStyles, radii, scale } from '../theme';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  variant?: 'solid' | 'outline' | 'mint' | 'sand';
  /** `block` fills its row, `small` sits inside a card, `pill` is the round chat button. */
  size?: 'block' | 'small' | 'pill';
  leading?: ReactNode;
  trailing?: ReactNode;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  variant = 'solid',
  size = 'block',
  leading,
  trailing,
  fontSize,
  style,
  disabled,
  ...rest
}: Props) {
  const textSize = scale(fontSize ?? TEXT[size]);
  return (
    <Pressable
      hitSlop={size === 'block' ? 4 : 11}
      {...rest}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={rest.accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        styles[variant],
        size === 'block' && variant === 'outline' && styles.outlineBlock,
        (pressed || disabled) && styles.pressed,
        style,
      ]}
    >
      {leading}
      <AppText
        weight={variant === 'solid' ? 'medium' : 'semibold'}
        numberOfLines={1}
        style={{
          flexShrink: 1,
          fontSize: textSize,
          lineHeight: textSize * 1.4,
          color: variant === 'solid' ? colors.creamText : colors.textGreen,
        }}
      >
        {label}
      </AppText>
      {trailing}
    </Pressable>
  );
}

const TEXT = {
  block: 12.2,
  small: 9.5,
  pill: 10.95,
} as const;

const styles = createStyles({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  block: { minHeight: 33.6, paddingHorizontal: 14, gap: 6, borderRadius: 7 },
  small: { minHeight: 19.2, paddingHorizontal: 7, gap: 5.6, borderRadius: 5 },
  pill: { minHeight: 27, paddingHorizontal: 10.4, gap: 6.6, borderRadius: radii.pill },
  solid: {
    backgroundColor: colors.green,
    boxShadow: '0px 1px 2px rgba(70, 60, 25, 0.35)',
  },
  outline: { borderWidth: 0.8, borderColor: colors.avatarRing, backgroundColor: colors.creamEdge },
  mint: { backgroundColor: colors.confirmed },
  sand: { backgroundColor: colors.track },
  outlineBlock: { borderColor: colors.goldLine },
  pressed: { opacity: 0.65 },
});
