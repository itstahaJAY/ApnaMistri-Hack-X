import type { ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { t, tDay } from '../i18n';
import type { Booking } from '../data/bookings';
import { bookingTypeOf } from '../data/bookingType';
import { colors, createStyles, fonts, radii, scale } from '../theme';
import { formatPkr } from '../utils/format';
import { AppText } from './AppText';
import { BookingTypeTag } from './BookingTypeTag';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  CoinsIcon,
  InfoIcon,
  MessageIcon,
  PinIcon,
  StarIcon,
} from './icons';

type Props = {
  booking: Booking;
  /** Text on the green tab, e.g. "Next Job". */
  label: string;
  /** Leave out to hide the button. */
  onMessage?: (booking: Booking) => void;
  onViewDetails?: (booking: Booking) => void;
};

/** Small square between details, as drawn in the mockup. */
const dot = <Text style={{ fontSize: scale(7.4) }}>▪</Text>;

function DetailRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      {children}
    </View>
  );
}

export function BookingCard({ booking, label, onMessage, onViewDetails }: Props) {
  const { customerName, rating, customerSince } = booking;

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <View style={styles.summary}>
          <View style={styles.avatarRing}>
            <Image
              source={booking.avatar}
              style={styles.avatar}
              accessibilityLabel={customerName}
            />
          </View>

          <View style={styles.details}>
            <View style={styles.nameRow}>
              <AppText weight="semibold" numberOfLines={1} style={styles.name}>
                {customerName}
              </AppText>
              {/* BACKEND(booking-status): always "Confirmed", also for running and finished jobs. */}
              <View style={styles.status}>
                <CheckCircleIcon size={12.5} />
                <AppText weight="medium" style={styles.statusLabel}>
                  {t('Confirmed')}
                </AppText>
              </View>
            </View>

            {rating !== undefined && customerSince !== undefined ? (
              <View style={styles.row}>
                <View style={styles.starIcon}>
                  <StarIcon size={10.4} />
                </View>
                <AppText numberOfLines={1} style={[styles.body, styles.muted]}>
                  {rating.toFixed(1)} {dot} {t('Customer since {customerSince}', { customerSince })}
                </AppText>
              </View>
            ) : null}

            <View style={styles.row}>
              <AppText numberOfLines={1} style={[styles.body, styles.muted]}>
                {t(booking.service)} {dot} {t(booking.job)}
              </AppText>
            </View>

            <DetailRow icon={<ClockIcon size={10.8} />}>
              <AppText weight="semibold" numberOfLines={1} style={styles.body}>
                {tDay(booking.date)} {dot} {t(booking.time)}
              </AppText>
            </DetailRow>
            <DetailRow icon={<PinIcon size={7.9} />}>
              <AppText numberOfLines={1} style={styles.body}>
                {booking.location}
              </AppText>
            </DetailRow>
            <DetailRow icon={<CoinsIcon size={11.2} />}>
              <AppText numberOfLines={1} style={styles.body}>
                {t('Agreed Price:')}{' '}
                <Text style={styles.price}>{formatPkr(booking.agreedPricePkr)}</Text>
              </AppText>
              <BookingTypeTag type={bookingTypeOf(!booking.urgent)} style={styles.typeTag} />
            </DetailRow>
          </View>
        </View>

        {booking.autoBlocked ? (
          <View style={styles.note}>
            <InfoIcon size={10.8} />
            <AppText style={styles.noteLabel}>{t('Auto-blocked in My Schedule.')}</AppText>
          </View>
        ) : null}

        <View style={styles.actions}>
          {onMessage ? (
            <Pressable
              onPress={() => onMessage(booking)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('Message {customerName}', { customerName })}
              style={({ pressed }) => [styles.message, pressed && styles.pressed]}
            >
              <MessageIcon size={11.4} />
              <AppText weight="semibold" style={styles.messageLabel}>
                {t('Message customer')}
              </AppText>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => onViewDetails?.(booking)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t("View details of {customerName}'s booking", { customerName })}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <View style={styles.buttonInner}>
              <AppText weight="medium" style={styles.buttonLabel}>
                {t('View Details')}
              </AppText>
              <ArrowRightIcon size={9.8} />
            </View>
          </Pressable>
        </View>
      </View>

      <View style={styles.tab}>
        <CalendarIcon size={12.9} />
        <AppText weight="medium" style={styles.tabLabel}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const styles = createStyles({
  // The green tab sits half above the card, so the card starts a little lower.
  wrapper: { paddingTop: 8.3 },
  tab: {
    position: 'absolute',
    top: 0,
    left: 0,
    minHeight: 20.2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14.4,
    paddingRight: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 10.1,
    borderBottomRightRadius: 10.1,
    backgroundColor: colors.green,
  },
  tabLabel: {
    marginLeft: 7.2,
    fontSize: 10.3,
    lineHeight: 15,
    color: colors.creamText,
  },

  card: {
    paddingTop: 16.3,
    paddingHorizontal: 10.3,
    paddingBottom: 7.2,
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: '0px 1.5px 5px rgba(120, 95, 45, 0.32)',
  },
  summary: { flexDirection: 'row' },
  avatarRing: {
    width: 48.2,
    height: 48.2,
    marginTop: 1.2,
    marginRight: 10.8,
    marginLeft: -0.5,
    padding: 1.6,
    borderRadius: 24.1,
    backgroundColor: colors.avatarRing,
  },
  avatar: { width: 45, height: 45, borderRadius: 22.5 },

  details: { flex: 1, minWidth: 0 },
  nameRow: { minHeight: 17, flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 17 },
  status: {
    minHeight: 19.6,
    marginVertical: -2,
    marginLeft: 6,
    marginRight: -2,
    paddingLeft: 7.7,
    paddingRight: 7.2,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.confirmed,
  },
  statusLabel: {
    marginLeft: 3.8,
    fontSize: 9.1,
    lineHeight: 13,
    color: colors.textGreen,
  },

  row: { minHeight: 15, flexDirection: 'row', alignItems: 'center' },
  rowIcon: { width: 11.4, marginRight: 4.6, alignItems: 'center' },
  typeTag: { marginLeft: 'auto', alignSelf: 'center' },
  starIcon: { width: 11, marginRight: 3.6 },
  body: { flexShrink: 1, fontSize: 9.8, lineHeight: 15 },
  muted: { color: colors.textMuted },
  price: { fontFamily: fonts.semibold },

  note: {
    minHeight: 17.8,
    marginTop: 4.2,
    paddingLeft: 5.7,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.note,
    backgroundColor: colors.note,
  },
  noteLabel: {
    flexShrink: 1,
    marginLeft: 5.2,
    fontSize: 9.3,
    lineHeight: 14,
    color: colors.textGreen,
  },

  actions: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  message: { flexDirection: 'row', alignItems: 'center' },
  messageLabel: {
    marginLeft: 5,
    fontSize: 9.8,
    lineHeight: 15,
    color: colors.textGreen,
  },
  button: {
    marginLeft: 'auto',
    minHeight: 23.3,
    padding: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.green,
    boxShadow: '0px 1.5px 2.5px rgba(70, 60, 25, 0.4)',
  },
  // Thin lighter line just inside the button edge.
  buttonInner: {
    minHeight: 21.3,
    paddingLeft: 8.3,
    paddingRight: 8.8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.greenLine,
    borderRadius: radii.pill,
  },
  buttonLabel: {
    marginRight: 5.7,
    fontSize: 10.2,
    lineHeight: 15,
    color: colors.creamText,
  },
  pressed: { opacity: 0.7 },
});
