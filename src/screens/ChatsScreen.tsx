import { Image, Pressable, ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionHeader } from '../components/SectionHeader';
import { AdminAvatar, AdminSupportTag } from '../components/SupportBadges';
import { withDots } from '../components/dots';
import { BOOKING_TYPES } from '../data/bookingType';
import type { Chat } from '../state/useChats';
import { colors, createStyles, radii, spacing } from '../theme';

type Props = {
  chats: Chat[];
  notificationCount: number;
  requestCount: number;
  onOpen: (chat: Chat) => void;
  onNotificationsPress: () => void;
  onTabPress: (tab: MainTab) => void;
};

function ChatCard({ chat, onOpen }: { chat: Chat; onOpen: (chat: Chat) => void }) {
  const { name, subject, last, unread, closed } = chat;
  const about =
    chat.kind === 'support'
      ? t('Official')
      : `${t(BOOKING_TYPES[chat.type].name)}, ${t(chat.status)}`;
  const preview = last
    ? `${last.from === 'worker' ? t('You: ') : ''}${last.image ? t('Photo') : last.text}`
    : t('No messages yet');
  return (
    <Pressable
      onPress={() => onOpen(chat)}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? t('Unread. ') : ''}${t('Chat with {name}', { name })}, ${subject}, ${about}. ${preview}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card highlighted={unread} style={styles.card}>
        {chat.kind === 'support' ? (
          <AdminAvatar size={42} />
        ) : (
          <Image source={chat.avatar} style={styles.avatar} accessible={false} />
        )}
        <View style={styles.body}>
          <View style={styles.row}>
            <AppText weight="semibold" numberOfLines={1} style={styles.name}>
              {name}
            </AppText>
            {chat.kind === 'customer' ? <BookingTypeTag type={chat.type} /> : null}
            {last ? <AppText style={styles.time}>{last.time}</AppText> : null}
          </View>
          <View style={styles.row}>
            <AppText
              weight={unread ? 'medium' : 'regular'}
              numberOfLines={1}
              style={[styles.preview, !unread && styles.muted]}
            >
              {preview}
            </AppText>
            {unread ? <View style={styles.dot} /> : null}
          </View>
          <View style={[styles.row, styles.jobRow]}>
            <AppText numberOfLines={1} style={styles.job}>
              {withDots(subject)}
            </AppText>
            {chat.kind === 'support' ? (
              <AdminSupportTag />
            ) : (
              <View style={[styles.status, closed && styles.statusClosed]}>
                <AppText weight="medium" numberOfLines={1} style={styles.statusText}>
                  {t(chat.status)}
                </AppText>
              </View>
            )}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

/** All conversations: Admin Support in its own section, then the customers. */
export function ChatsScreen({
  chats,
  notificationCount,
  requestCount,
  onOpen,
  onNotificationsPress,
  onTabPress,
}: Props) {
  const customerChats = chats.filter(({ kind }) => kind === 'customer');
  const sections = [
    { title: t('Admin Support'), items: chats.filter(({ kind }) => kind === 'support') },
    { title: t('Active'), items: customerChats.filter(({ closed }) => !closed) },
    { title: t('Closed'), items: customerChats.filter(({ closed }) => closed) },
  ].filter(({ items }) => items.length > 0);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t('Chats')}
        subtitle={t('Your conversations with customers and support')}
        notificationCount={notificationCount}
        onNotificationsPress={onNotificationsPress}
      />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          {sections.map(({ title, items }) => (
            <View key={title}>
              <SectionHeader title={title} />
              <View style={styles.list}>
                {items.map((chat) => (
                  <ChatCard key={chat.id} chat={chat} onOpen={onOpen} />
                ))}
              </View>
            </View>
          ))}
          {sections.length === 0 ? (
            <Card style={styles.empty}>
              <AppText style={styles.emptyText}>
                {t('No chats yet. A chat starts when you are interested in a request.')}
              </AppText>
            </Card>
          ) : null}
        </ScrollView>
      </View>
      <BottomTabBar active="chats" requestCount={requestCount} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 14, paddingHorizontal: spacing.page, paddingBottom: 18, gap: 17.2 },
  list: { gap: 8.4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8.4,
    paddingHorizontal: 9.6,
    gap: 9.6,
  },
  avatar: {
    width: 42,
    height: 42,
    borderWidth: 1,
    borderColor: colors.avatarRing,
    borderRadius: 21,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  jobRow: { marginTop: 3.2 },
  name: { flexShrink: 1, fontSize: 11.9, lineHeight: 16 },
  time: { marginLeft: 'auto', fontSize: 9.3, lineHeight: 14, color: colors.textMuted },
  preview: { flex: 1, fontSize: 10, lineHeight: 14.6 },
  muted: { color: colors.textMuted },
  dot: { width: 7.6, height: 7.6, borderRadius: 3.8, backgroundColor: colors.gold },
  job: { flex: 1, fontSize: 9.2, lineHeight: 13, color: colors.textMuted },
  status: {
    paddingVertical: 1.6,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.confirmed,
  },
  statusClosed: { backgroundColor: colors.note },
  statusText: { fontSize: 8.7, lineHeight: 12, color: colors.textGreen },
  empty: { paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center' },
  emptyText: { fontSize: 11.5, lineHeight: 16, color: colors.textMuted, textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
