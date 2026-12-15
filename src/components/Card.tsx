import { View, type ViewProps } from 'react-native';

import { colors, createStyles, radii } from '../theme';

/** Cream surface behind a group of content. `highlighted` gives it the gold outline. */
export function Card({
  highlighted = false,
  style,
  ...rest
}: ViewProps & { highlighted?: boolean }) {
  return <View {...rest} style={[styles.card, highlighted && styles.highlighted, style]} />;
}

const styles = createStyles({
  card: {
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.panel,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 2.5px rgba(120, 95, 45, 0.18)',
  },
  highlighted: {
    borderColor: colors.goldLine,
    boxShadow: '0px 1.5px 4px rgba(120, 95, 45, 0.3)',
  },
});
