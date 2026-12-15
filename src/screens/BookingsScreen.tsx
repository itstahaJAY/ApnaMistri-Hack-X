import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingCard } from '../components/BookingCard';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { ScreenBackground } from '../components/ScreenBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedTabs } from '../components/SegmentedTabs';
import type { Booking, BookingPeriod } from '../data/bookings';
import { colors, createStyles, radii, spacing } from '../theme';

type Props = {
  bookings: Record<BookingPeriod, Booking[]>;
  initialPeriod?: BookingPeriod;
  notificationCount?: number;
  requestCount?: number;
  onNotificationsPress?: () => void;
  onMessageCustomer?: (booking: Booking) => void;
  onViewDetails?: (booking: Booking) => void;
  onTabPress?: (tab: MainTab) => void;
};

const EMPTY_TEXT: Record<BookingPeriod, string> = {
  present: 'No job in progress right now.',
  upcoming: 'No upcoming jobs.',
  past: 'No past jobs yet.',
};

const CARD_LABEL: Record<BookingPeriod, string> = {
  present: 'Present',
  upcoming: 'Upcoming',
  past: 'Past',
};

export function BookingsScreen({
  bookings,
  initialPeriod = 'upcoming',
  notificationCount = 0,
  requestCount = 0,
  onNotificationsPress,
  onMessageCustomer,
  onViewDetails,
  onTabPress,
}: Props) {
  const [period, setPeriod] = useState(initialPeriod);
  const visible = bookings[period];

  // The first upcoming booking is the "Next Job"; the count covers the ones after it.
  const laterCount = Math.max(bookings.upcoming.length - 1, 0);
  const tabs: { key: BookingPeriod; label: string }[] = [
    { key: 'present', label: t('Present') },
    {
      key: 'upcoming',
      label: laterCount > 0 ? t('Upcoming ({laterCount})', { laterCount }) : t('Upcoming'),
    },
    { key: 'past', label: t('Past') },
  ];

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t('Bookings')}
        subtitle={t('Manage your confirmed and upcoming jobs')}
        notificationCount={notificationCount}
        onNotificationsPress={onNotificationsPress}
      />

      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <SegmentedTabs tabs={tabs} selected={period} onSelect={setPeriod} />
          <View style={styles.list}>
            {visible.map((booking, index) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                label={period === 'upcoming' && index === 0 ? t('Next Job') : t(CARD_LABEL[period])}
                // The chat of a finished job is closed.
                onMessage={period === 'past' ? undefined : onMessageCustomer}
                onViewDetails={onViewDetails}
              />
            ))}
            {visible.length === 0 ? (
              <View style={styles.empty}>
                <AppText style={styles.emptyText}>{t(EMPTY_TEXT[period])}</AppText>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </View>

      <BottomTabBar active="bookings" requestCount={requestCount} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    paddingTop: 11.4,
    paddingHorizontal: spacing.gutter,
    paddingBottom: 18,
  },
  list: { marginTop: 11.6, gap: spacing.cardGap },
  empty: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
  },
  emptyText: { fontSize: 11, lineHeight: 16, color: colors.textMuted, textAlign: 'center' },
});
