import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { EmptyState } from '../components/EmptyState';
import { NotificationSection } from '../components/NotificationSection';
import { ScreenBackground } from '../components/ScreenBackground';
import { HeaderLink, TitleHeader } from '../components/TitleHeader';
import type { AppNotification } from '../data/notifications';
import { useNow } from '../state/hooks';
import { createStyles, spacing } from '../theme';
import { isToday } from '../utils/format';

type Props = {
  /** Newest first. */
  notifications: AppNotification[];
  unreadChats: number;
  /** The button of a notification, e.g. "Open chat". */
  actionOf: (notification: AppNotification) => string;
  onBack: () => void;
  onMarkAllRead: () => void;
  onOpen: (notification: AppNotification) => void;
  onBook: () => void;
  onTabPress: (tab: MainTab) => void;
};

export function NotificationsScreen({
  notifications,
  unreadChats,
  actionOf,
  onBack,
  onMarkAllRead,
  onOpen,
  onBook,
  onTabPress,
}: Props) {
  // Keeps "2m ago" up to date.
  const now = useNow(10_000);
  const unread = notifications.filter((item) => item.unread).length;
  const list = { now, actionOf, onOpen };

  return (
    <View style={styles.screen}>
      <TitleHeader
        title={t('Notifications')}
        onBack={onBack}
        right={
          unread > 0 ? <HeaderLink label={t('Mark all as read')} onPress={onMarkAllRead} /> : null
        }
      />
      <View style={styles.screen}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <NotificationSection
            title={t('Today')}
            note={unread > 0 ? t('{unread} unread', { unread }) : undefined}
            items={notifications.filter(({ sentAt }) => isToday(sentAt, now))}
            {...list}
          />
          <NotificationSection
            title={t('Earlier')}
            items={notifications.filter(({ sentAt }) => !isToday(sentAt, now))}
            {...list}
          />
          {notifications.length === 0 ? (
            <EmptyState
              icon="bell-outline"
              title={t('No notifications yet')}
              text={t(
                'You will see it here when a worker answers, is on the way or finishes your job.',
              )}
              onBook={onBook}
            />
          ) : null}
        </ScrollView>
      </View>
      <BottomTabBar active="home" unreadChats={unreadChats} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 14, paddingHorizontal: spacing.gutter, paddingBottom: 18, gap: 17 },
});
