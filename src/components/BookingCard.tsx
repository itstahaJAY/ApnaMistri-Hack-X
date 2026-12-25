import { Image, View } from 'react-native';

import { t } from '../i18n';
import { ratingOf } from '../data/workers';
import { hasChat, isClosed, type Booking } from '../data/bookings';
import { colors, createStyles, radii } from '../theme';
import { formatSlot } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';
import { AppText } from './AppText';
import { BookingTypeTag } from './BookingTypeTag';
import { Button } from './Button';
import { Card } from './Card';
import { DetailLine } from './DetailLine';
import { MdIcon } from './MdIcon';
import { StatusBadge } from './StatusBadge';

type Props = {
  booking: Booking;
  onOpenChat: () => void;
  onChooseAnother: () => void;
  onRemove: () => void;
};

/** One request or booking in the Bookings tab. */
export function BookingCard({ booking, onOpenChat, onChooseAnother, onRemove }: Props) {
  const { worker, category, location, slot, description, agreedPricePkr, job } = booking;
  const confirmed = booking.status === 'confirmed';
  const completed = job.stage === 'completed';
  const toRate = completed && job.rating === null;

  return (
    <Card highlighted={confirmed} style={styles.card}>
      <View style={styles.head}>
        <Image source={worker.avatar} style={styles.avatar} accessible={false} />
        <View style={styles.names}>
          <AppText weight="bold" numberOfLines={1} style={styles.name}>
            {worker.name}
          </AppText>
          <View style={styles.rating}>
            <AppText numberOfLines={1} style={styles.category}>
              {t(category)} · {ratingOf(worker)}
            </AppText>
            <MdIcon name="star" size={11} color={colors.gold} />
          </View>
        </View>
        <BookingTypeTag type={booking.type} style={styles.tag} />
      </View>

      <View style={styles.line} />
      <DetailLine strong icon="calendar-clock" text={formatSlot(slot)} />
      <DetailLine icon="map-marker-outline" text={location} />
      <DetailLine icon="text-box-outline" text={description} />
      {agreedPricePkr === null ? null : (
        <DetailLine
          icon="cash-multiple"
          text={t('Agreed price: {price}', { price: formatPkr(agreedPricePkr) })}
        />
      )}

      {job.rating === null ? null : (
        <DetailLine icon="star" text={t('You gave {rating} of 5 stars', { rating: job.rating })} />
      )}

      <View style={styles.foot}>
        <View style={styles.status}>
          <StatusBadge booking={booking} />
        </View>
        {isClosed(booking) ? (
          <Button
            label={t('Remove')}
            variant="outline"
            accessibilityLabel={t('Remove the request to {name}', { name: worker.name })}
            onPress={onRemove}
            style={styles.button}
          />
        ) : hasChat(booking) ? (
          <Button
            label={toRate ? t('Rate worker') : completed ? t('View job') : t('Open chat')}
            variant={completed && !toRate ? 'outline' : 'solid'}
            accessibilityLabel={
              toRate
                ? t('Rate {name}', { name: worker.name })
                : t('Open the chat with {name}', { name: worker.name })
            }
            leading={
              completed && !toRate ? null : (
                <MdIcon
                  name={toRate ? 'star' : 'message-text-outline'}
                  size={14}
                  color={colors.creamText}
                />
              )
            }
            onPress={onOpenChat}
            style={styles.button}
          />
        ) : null}
      </View>
      {isClosed(booking) ? (
        <Button label={t('Choose another worker')} onPress={onChooseAnother} style={styles.wide} />
      ) : null}
    </Card>
  );
}

const styles = createStyles({
  card: { marginBottom: 10, padding: 11, borderRadius: radii.card },
  head: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  names: { flex: 1, marginHorizontal: 9 },
  name: { fontSize: 13.4, lineHeight: 18, color: colors.textGreen },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2.4 },
  category: { flexShrink: 1, fontSize: 10.4, lineHeight: 14.6, color: colors.textMuted },
  tag: { alignSelf: 'flex-start' },
  line: { height: 0.8, marginTop: 9, marginBottom: 4, backgroundColor: colors.hairline },
  foot: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  status: { flex: 1, flexDirection: 'row' },
  button: { minHeight: 34, borderRadius: radii.pill },
  wide: { minHeight: 38, marginTop: 9, borderRadius: radii.pill },
});
