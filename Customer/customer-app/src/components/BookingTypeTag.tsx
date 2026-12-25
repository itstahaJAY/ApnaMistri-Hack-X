import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';

import { t } from '../i18n';
import { BOOKING_TYPES, type BookingType } from '../data/bookingType';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { BoltIcon, CalendarOutlineIcon } from './workerIcons';

type Props = { type: BookingType; style?: StyleProp<ViewStyle> };

/** Marks a request, chat or booking as urgent (gold) or scheduled (outlined green). */
export function BookingTypeTag({ type, style }: Props) {
  const { label, name } = BOOKING_TYPES[type];
  const urgent = type === 'urgent';
  return (
    <View
      accessible
      accessibilityLabel={t(name)}
      style={[styles.tag, urgent ? styles.urgent : styles.scheduled, style]}
    >
      {urgent ? (
        <BoltIcon size={7} color={colors.brown} />
      ) : (
        <CalendarOutlineIcon size={8} solidTop color={colors.avatarRing} />
      )}
      <AppText
        weight="semibold"
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
        style={[styles.label, urgent && styles.labelUrgent]}
      >
        {t(label)}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  tag: {
    flexShrink: 0,
    paddingVertical: 1,
    paddingHorizontal: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.4,
    borderWidth: 0.8,
    borderRadius: radii.pill,
  },
  scheduled: { borderColor: colors.sage, backgroundColor: colors.creamEdge },
  urgent: { borderColor: colors.gold, backgroundColor: colors.goldTint },
  label: { fontSize: 8.6, lineHeight: 11.8, color: colors.textGreen },
  labelUrgent: { color: colors.brown },
});
