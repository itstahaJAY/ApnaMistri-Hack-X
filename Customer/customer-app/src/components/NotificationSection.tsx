import { View } from 'react-native';

import { t } from '../i18n';
import type { AppNotification } from '../data/notifications';
import { colors, createStyles } from '../theme';
import { formatAgo } from '../utils/format';
import { AppText } from './AppText';
import { BookingTypeTag } from './BookingTypeTag';
import { Button } from './Button';
import { Card } from './Card';
import { IconCircle } from './IconCircle';
import { MdIcon } from './MdIcon';
import { SectionHeader } from './SectionHeader';
import { AdminSupportTag } from './SupportBadges';

type CardProps = {
  item: AppNotification;
  now: number;
  /** What opening it leads to, e.g. "Open chat". */
  action: string;
  onOpen: () => void;
};

/** The button is solid until the notification is read. */
function NotificationCard({ item, now, action, onOpen }: CardProps) {
  const { icon, title, text, about, bookingType, sentAt, unread } = item;
  return (
    <Card highlighted={unread} style={styles.card}>
      <IconCircle unread={unread}>
        <MdIcon name={icon} size={16} color={colors.green} />
      </IconCircle>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText
            weight="semibold"
            accessibilityLabel={unread ? t('Unread. {title}', { title }) : title}
            style={styles.title}
          >
            {title}
          </AppText>
          <AppText style={styles.time}>{formatAgo(sentAt, now)}</AppText>
        </View>
        <AppText style={styles.text}>{text}</AppText>
        <View style={styles.foot}>
          <View style={styles.about}>
            {bookingType ? <BookingTypeTag type={bookingType} /> : <AdminSupportTag />}
            <AppText numberOfLines={1} style={[styles.text, styles.muted]}>
              {about}
            </AppText>
          </View>
          <Button
            label={action}
            size="small"
            variant={unread ? 'solid' : 'outline'}
            onPress={onOpen}
            accessibilityLabel={`${action}: ${title}`}
          />
        </View>
      </View>
    </Card>
  );
}

type SectionProps = {
  title: string;
  note?: string;
  items: AppNotification[];
  now: number;
  actionOf: (item: AppNotification) => string;
  onOpen: (item: AppNotification) => void;
};

/** Titled list of notification cards. */
export function NotificationSection({ title, note, items, now, actionOf, onOpen }: SectionProps) {
  if (items.length === 0) return null;
  return (
    <View>
      <SectionHeader title={title} note={note} />
      <View style={styles.list}>
        {items.map((item) => (
          <NotificationCard
            key={item.id}
            item={item}
            now={now}
            action={actionOf(item)}
            onOpen={() => onOpen(item)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = createStyles({
  list: { gap: 9 },
  card: { paddingVertical: 8.4, paddingHorizontal: 10, flexDirection: 'row', gap: 9 },
  body: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  title: { flex: 1, fontSize: 11.8, lineHeight: 16 },
  time: { fontSize: 9.6, lineHeight: 15, color: colors.textMuted },
  text: { flexShrink: 1, fontSize: 10.2, lineHeight: 14.6 },
  muted: { color: colors.textMuted },
  foot: { marginTop: 4, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  about: { flex: 1, gap: 2 },
});
