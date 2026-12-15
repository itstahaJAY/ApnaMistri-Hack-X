import { Image, Pressable, ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ScreenBackground } from '../components/ScreenBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionHeader } from '../components/SectionHeader';
import { StatusBadge } from '../components/StatusBadge';
import { AdminAvatar, AdminSupportTag } from '../components/SupportBadges';
import { withDots } from '../components/dots';
import { bookingState } from '../data/bookingStatus';
import { BOOKING_TYPES } from '../data/bookingType';
import { ADMIN_SUPPORT_NAME, describeQuery } from '../data/support';
import { chatId, type Chat } from '../state/useChats';
import { colors, createStyles, spacing } from '../theme';

type Props = {
  /** The latest message first. */
  chats: Chat[];
  notificationCount: number;
  unreadChats: number;
  onOpen: (chat: Chat) => void;
  onBook: () => void;
  onNotificationsPress: () => void;
  onTabPress: (tab: MainTab) => void;
};

function ChatRow({ chat, onOpen }: { chat: Chat; onOpen: () => void }) {
  const { last, unread } = chat;
  const support = chat.kind === 'support';
  const name = support ? ADMIN_SUPPORT_NAME : chat.booking.worker.name;
  const subject = support
    ? describeQuery(chat.query)
    : `${t(chat.booking.category)} · ${chat.booking.description}`;
  const preview = last
    ? `${last.from === 'customer' ? t('You: ') : ''}${last.image ? t('Photo') : last.text}`
    : t('No messages yet');
  const spoken = [
    ...(unread ? [t('Unread')] : []),
    t('Chat with {name}', { name }),
    ...(support
      ? [subject]
      : [t(BOOKING_TYPES[chat.booking.type].name), bookingState(chat.booking).text]),
    preview,
  ].join('. ');

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card highlighted={unread} style={styles.card}>
        {support ? (
          <AdminAvatar size={44} />
        ) : (
          <Image source={chat.booking.worker.avatar} style={styles.avatar} accessible={false} />
        )}
        <View style={styles.body}>
          <View style={styles.row}>
            <AppText weight="semibold" numberOfLines={1} style={styles.name}>
              {name}
            </AppText>
            {support ? null : <BookingTypeTag type={chat.booking.type} style={styles.tag} />}
            {last ? <AppText style={styles.time}>{last.time}</AppText> : null}
          </View>
          <View style={styles.row}>
            <AppText
              weight={unread ? 'medium' : 'regular'}
              numberOfLines={1}
              style={[styles.preview, !unread && styles.muted]}
            >
              {withDots(preview)}
            </AppText>
            {unread ? <View style={styles.dot} /> : null}
          </View>
          <View style={[styles.row, styles.jobRow]}>
            <AppText numberOfLines={1} style={styles.job}>
              {subject}
            </AppText>
            {support ? (
              <AdminSupportTag style={styles.tag} />
            ) : (
              <StatusBadge booking={chat.booking} style={styles.status} />
            )}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

/** The Messages tab: Admin Support in its own section, then the workers. */
export function MessagesScreen({
  chats,
  notificationCount,
  unreadChats,
  onOpen,
  onBook,
  onNotificationsPress,
  onTabPress,
}: Props) {
  const workerChats = chats.filter(({ kind }) => kind === 'worker');
  const sections = [
    { title: t('Admin Support'), items: chats.filter(({ kind }) => kind === 'support') },
    { title: t('Active'), items: workerChats.filter(({ closed }) => !closed) },
    { title: t('Closed'), items: workerChats.filter(({ closed }) => closed) },
  ].filter(({ items }) => items.length > 0);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t('Messages')}
        subtitle={t('Your conversations with workers and support')}
        notificationCount={notificationCount}
        onNotificationsPress={onNotificationsPress}
      />
      <View style={styles.screen}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          {sections.map(({ title, items }) => (
            <View key={title}>
              <SectionHeader title={title} />
              <View style={styles.list}>
                {items.map((chat) => (
                  <ChatRow key={chatId(chat)} chat={chat} onOpen={() => onOpen(chat)} />
                ))}
              </View>
            </View>
          ))}
          {sections.length === 0 ? (
            <EmptyState
              icon="message-text-outline"
              title={t('No messages yet')}
              text={t('A chat starts when a worker wants to do your job.')}
              onBook={onBook}
            />
          ) : null}
        </ScrollView>
      </View>
      <BottomTabBar active="messages" unreadChats={unreadChats} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  pressed: { opacity: 0.7 },
  content: { paddingTop: 12, paddingHorizontal: spacing.gutter, paddingBottom: 18, gap: 17 },
  list: { gap: 8.4 },
  card: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9.6,
  },
  avatar: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: colors.avatarRing,
    borderRadius: 22,
  },
  body: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  jobRow: { marginTop: 4 },
  name: { flexShrink: 1, fontSize: 12.8, lineHeight: 17.4 },
  tag: { alignSelf: 'center' },
  time: { marginLeft: 'auto', fontSize: 9.6, lineHeight: 14, color: colors.textMuted },
  preview: { flex: 1, fontSize: 10.8, lineHeight: 15.6 },
  muted: { color: colors.textMuted },
  dot: { width: 7.6, height: 7.6, borderRadius: 3.8, backgroundColor: colors.gold },
  job: { flex: 1, fontSize: 9.8, lineHeight: 13.8, color: colors.textMuted },
  status: { flexShrink: 0, paddingVertical: 2, paddingHorizontal: 7 },
});
