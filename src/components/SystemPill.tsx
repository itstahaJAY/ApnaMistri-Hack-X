import type { ReactNode } from 'react';
import { View } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { withDots } from './dots';

type Props = { icon: ReactNode; text: string; strong?: boolean };

/** Centred note in a conversation, e.g. "Booking Scheduled". */
export function SystemPill({ icon, text, strong = false }: Props) {
  return (
    <View style={[styles.pill, strong && styles.pillStrong]}>
      {icon}
      <AppText
        weight={strong ? 'semibold' : 'regular'}
        style={[styles.text, strong && styles.strong]}
      >
        {withDots(text)}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  pill: {
    minHeight: 19.4,
    maxWidth: '100%',
    paddingVertical: 2.6,
    paddingHorizontal: 13,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7.4,
    borderRadius: 9.7,
    backgroundColor: colors.note,
  },
  pillStrong: { paddingHorizontal: 12 },
  text: { flexShrink: 1, fontSize: 9.25, lineHeight: 13.4 },
  strong: { fontSize: 8.95 },
});
