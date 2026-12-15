import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { NotificationSection } from '../components/NotificationSection';
import { ScreenBackground } from '../components/ScreenBackground';
import { TabBar, type AppTab } from '../components/TabBar';
import { HeaderLink, TitleHeader } from '../components/TitleHeader';
import type { AppNotification } from '../data/notifications';
import { colors, createStyles, spacing } from '../theme';

type Props = {
  notifications: AppNotification[];
  requestCount: number;
  onBack: () => void;
  onMarkAllRead: () => void;
  onOpen: (notification: AppNotification) => void;
  onTabPress: (tab: AppTab) => void;
};

export function NotificationsScreen({
  notifications,
  requestCount,
  onBack,
  onMarkAllRead,
  onOpen,
  onTabPress,
}: Props) {
  const unread = notifications.filter((item) => item.unread).length;
  return (
    <View style={styles.screen}>
      <TitleHeader
        title={t('Notifications')}
        onBack={onBack}
        right={
          unread > 0 ? <HeaderLink label={t('Mark all as read')} onPress={onMarkAllRead} /> : null
        }
      />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <NotificationSection
            title={t('Today')}
            note={unread > 0 ? t('{unread} unread', { unread }) : undefined}
            items={notifications.filter((item) => item.section === 'today')}
            onOpen={onOpen}
          />
          <NotificationSection
            title={t('Earlier')}
            items={notifications.filter((item) => item.section === 'earlier')}
            onOpen={onOpen}
          />
        </ScrollView>
      </View>
      <TabBar active="home" requestCount={requestCount} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    paddingTop: 17.6,
    paddingHorizontal: spacing.page,
    paddingBottom: 18,
    gap: 17.2,
  },
});
