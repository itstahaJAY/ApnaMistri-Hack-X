import type { ReactNode } from 'react';
import { View } from 'react-native';

import { colors, createStyles } from '../theme';

/** Pale green disc behind an icon, with an optional gold "unread" dot. */
export function IconCircle({
  children,
  unread = false,
}: {
  children: ReactNode;
  unread?: boolean;
}) {
  return (
    <View style={styles.circle}>
      {children}
      {unread ? <View style={styles.dot} /> : null}
    </View>
  );
}

const styles = createStyles({
  circle: {
    width: 29.2,
    height: 29.2,
    borderRadius: 14.6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint,
  },
  dot: {
    position: 'absolute',
    top: -1.8,
    right: -1.2,
    width: 9.6,
    height: 9.6,
    borderWidth: 1,
    borderColor: colors.cream,
    borderRadius: 4.8,
    backgroundColor: colors.gold,
  },
});
