import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';

type Props = { count: number; style?: StyleProp<ViewStyle> };

/** Red unread counter. Renders nothing when there is nothing to show. */
export function CountBadge({ count, style }: Props) {
  if (count <= 0) return null;
  return (
    <View style={[styles.badge, style]}>
      <AppText maxFontSizeMultiplier={1} style={styles.label}>
        {count > 9 ? '9+' : count}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  badge: {
    minWidth: 12,
    height: 12,
    paddingHorizontal: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  label: { fontSize: 8.6, lineHeight: 12, color: colors.white },
});
