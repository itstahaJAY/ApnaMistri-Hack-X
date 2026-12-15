import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { t } from '../i18n';
import type { AppNotification, NotificationKind, NotificationLine } from '../data/notifications';
import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { BookingTypeTag } from './BookingTypeTag';
import { Button } from './Button';
import { Card } from './Card';
import { IconCircle } from './IconCircle';
import { NotificationIcon } from './NotificationIcon';
import { SectionHeader } from './SectionHeader';
import { AdminSupportTag } from './SupportBadges';
import { withDots } from './dots';
import { ArrowRightIcon, MessageIcon } from './icons';
import { PinOutlineIcon } from './workerIcons';

const arrow = <ArrowRightIcon size={8.2} />;

/** New requests and offers get the solid button; everything else is outlined. */
const ACTIONS: Record<
  NotificationKind,
  { solid: boolean; leading?: ReactNode; trailing?: ReactNode }
> = {
  scheduledRequest: { solid: true, trailing: arrow },
  urgentRequest: { solid: true, trailing: arrow },
  counteroffer: { solid: true, leading: <MessageIcon size={9.6} color={colors.creamText} /> },
  priceAgreed: { solid: true, leading: <MessageIcon size={9.6} color={colors.creamText} /> },
  bookingConfirmed: { solid: true, trailing: arrow },
  scheduleAccepted: { solid: false },
  schedulePending: { solid: true, leading: <MessageIcon size={9.6} color={colors.creamText} /> },
  requestEnded: { solid: false },
  message: { solid: false },
  jobStarted: { solid: false },
  jobConfirmed: { solid: false },
  supportAccepted: { solid: true, leading: <MessageIcon size={9.6} color={colors.creamText} /> },
  supportMessage: { solid: false },
};

function Line({ text, strong, pin }: NotificationLine) {
  return (
    <View style={styles.line}>
      {pin ? <PinOutlineIcon size={8.8} color={colors.textMuted} /> : null}
      <AppText style={[styles.lineText, !strong && styles.muted]}>
        {typeof text === 'string'
          ? withDots(t(text))
          : text.map((part) => (
              <Text key={part.text} style={part.strong && styles.strong}>
                {t(part.text)}
              </Text>
            ))}
      </AppText>
    </View>
  );
}

function NotificationCard({
  item,
  onOpen,
}: {
  item: AppNotification;
  onOpen: (notification: AppNotification) => void;
}) {
  const { solid, leading, trailing } = ACTIONS[item.kind];
  return (
    <Card highlighted={item.unread} style={styles.card}>
      <IconCircle unread={item.unread}>
        <NotificationIcon kind={item.kind} />
      </IconCircle>
      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <AppText
            weight="semibold"
            accessibilityLabel={
              item.unread ? t('Unread. {title}', { title: t(item.title) }) : t(item.title)
            }
            style={styles.title}
          >
            {t(item.title)}
          </AppText>
          <AppText style={styles.time}>{t(item.time)}</AppText>
        </View>
        {item.bookingType ? (
          <BookingTypeTag type={item.bookingType} style={styles.tag} />
        ) : (
          <AdminSupportTag style={styles.tag} />
        )}
        {item.lines.slice(0, -1).map((line, index) => (
          <Line key={index} {...line} />
        ))}
        <View style={styles.detailRow}>
          <View style={styles.lines}>
            {item.lines.slice(-1).map((line, index) => (
              <Line key={index} {...line} />
            ))}
          </View>
          <Button
            label={t(item.action)}
            size="small"
            variant={solid ? 'solid' : 'outline'}
            leading={leading}
            trailing={trailing}
            onPress={() => onOpen(item)}
            accessibilityLabel={`${t(item.action)}: ${t(item.title)}`}
            style={styles.action}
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
  onOpen: (notification: AppNotification) => void;
};

/** Titled list of notification cards. Also used for the list of requests. */
export function NotificationSection({ title, note, items, onOpen }: SectionProps) {
  if (items.length === 0) return null;
  return (
    <View>
      <SectionHeader title={title} note={note} />
      <View style={styles.list}>
        {items.map((item) => (
          <NotificationCard key={item.id} item={item} onOpen={onOpen} />
        ))}
      </View>
    </View>
  );
}

const styles = createStyles({
  list: { gap: 9.2 },

  card: {
    flexDirection: 'row',
    paddingTop: 7.4,
    paddingBottom: 7,
    paddingLeft: 9.2,
    paddingRight: 9.6,
  },
  cardBody: { flex: 1, marginLeft: 8.8 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  title: { flex: 1, fontSize: 10.95, lineHeight: 14.8 },
  time: { fontSize: 9.3, lineHeight: 14.8, color: colors.textMuted },
  tag: { marginTop: 1.6, marginBottom: 2.2 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  action: { marginBottom: 1.4 },
  lines: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lineText: { flexShrink: 1, fontSize: 9.35, lineHeight: 14.7 },
  muted: { color: colors.textMuted },
  strong: { color: colors.text },
});
