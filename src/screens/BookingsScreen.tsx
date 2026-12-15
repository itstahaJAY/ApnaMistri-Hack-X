import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { BookingCard } from '../components/BookingCard';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { EmptyState } from '../components/EmptyState';
import { ScreenBackground } from '../components/ScreenBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedTabs } from '../components/SegmentedTabs';
import type { Booking } from '../data/bookings';
import { createStyles, spacing } from '../theme';

type Props = {
  /** Newest first. */
  bookings: Booking[];
  notificationCount: number;
  unreadChats: number;
  onOpenChat: (booking: Booking) => void;
  /** Reopens the search of a request that did not work out. */
  onChooseAnother: (booking: Booking) => void;
  onRemove: (booking: Booking) => void;
  onBook: () => void;
  onNotificationsPress: () => void;
  onTabPress: (tab: MainTab) => void;
};

type Tab = 'requests' | 'confirmed' | 'completed';

const TABS: readonly { key: Tab; label: string }[] = [
  { key: 'requests', label: 'Requests' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
];

function tabOf({ status, job }: Booking): Tab {
  if (status !== 'confirmed') return 'requests';
  return job.stage === 'completed' ? 'completed' : 'confirmed';
}

const EMPTY: Record<Tab, { title: string; text: string }> = {
  requests: {
    title: 'No open requests',
    text: 'Scheduled requests you send stay here until they are confirmed.',
  },
  confirmed: {
    title: 'No confirmed bookings',
    text: 'A booking shows up here when you and the worker agree on it.',
  },
  completed: {
    title: 'No completed jobs',
    text: 'Finished jobs stay here, and you can rate the worker.',
  },
};

export function BookingsScreen({
  bookings,
  notificationCount,
  unreadChats,
  onOpenChat,
  onChooseAnother,
  onRemove,
  onBook,
  onNotificationsPress,
  onTabPress,
}: Props) {
  // Opens on the newest booking.
  const [tab, setTab] = useState<Tab>(bookings[0] ? tabOf(bookings[0]) : 'requests');
  const of = (key: Tab) => bookings.filter((booking) => tabOf(booking) === key);
  const visible = of(tab);
  const tabs = TABS.map(({ key, label }) => {
    const count = of(key).length;
    return { key, label: count > 0 ? `${t(label)} (${count})` : t(label) };
  });

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t('Bookings')}
        subtitle={t('Your requests and confirmed jobs')}
        notificationCount={notificationCount}
        onNotificationsPress={onNotificationsPress}
      />
      <View style={styles.screen}>
        <ScreenBackground />
        <View style={styles.tabs}>
          <SegmentedTabs tabs={tabs} selected={tab} onSelect={setTab} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {visible.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onOpenChat={() => onOpenChat(booking)}
              onChooseAnother={() => onChooseAnother(booking)}
              onRemove={() => onRemove(booking)}
            />
          ))}
          {visible.length === 0 ? (
            <EmptyState
              icon="calendar-month-outline"
              title={t(EMPTY[tab].title)}
              text={t(EMPTY[tab].text)}
              onBook={onBook}
            />
          ) : null}
        </ScrollView>
      </View>
      <BottomTabBar active="bookings" unreadChats={unreadChats} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  tabs: { paddingTop: 10, paddingHorizontal: spacing.gutter },
  content: { paddingTop: 10, paddingBottom: 14, paddingHorizontal: spacing.gutter },
});
