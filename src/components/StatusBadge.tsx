import { View, type StyleProp, type ViewStyle } from 'react-native';

import type { Booking } from '../data/bookings';
import { bookingState } from '../data/bookingStatus';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { MdIcon } from './MdIcon';

/** Where a booking stands. The dark badge means it is the customer's turn. */
export function StatusBadge({
  booking,
  style,
}: {
  booking: Booking;
  style?: StyleProp<ViewStyle>;
}) {
  const { tone, icon, text } = bookingState(booking);
  const color = {
    turn: colors.creamText,
    wait: colors.brown,
    done: colors.textGreen,
    closed: colors.dangerText,
  }[tone];
  return (
    <View style={[styles.badge, styles[tone], style]}>
      <MdIcon name={icon} size={12} color={color} />
      <AppText weight="semibold" numberOfLines={1} style={[styles.text, { color }]}>
        {text}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  badge: {
    flexShrink: 1,
    paddingVertical: 3,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radii.pill,
  },
  turn: { backgroundColor: colors.greenLine },
  done: { backgroundColor: colors.confirmed },
  wait: { backgroundColor: colors.goldTint },
  closed: { backgroundColor: colors.dangerTint },
  text: { flexShrink: 1, fontSize: 10, lineHeight: 13.8 },
});
