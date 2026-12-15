import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingSummary } from '../components/BookingSummary';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { FlowHeader } from '../components/FlowHeader';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { StatusBadge } from '../components/StatusBadge';
import { WorkerSummary } from '../components/WorkerSummary';
import type { Booking } from '../data/bookings';
import { firstName } from '../data/workers';
import { colors, createStyles, radii, scale, spacing } from '../theme';

type Props = {
  booking: Booking;
  /** Opens the chat, or the other workers when this one declined. */
  onOpenResponse: () => void;
  onViewBookings: () => void;
  onHome: () => void;
};

/** A scheduled request is on its way. It is not confirmed until the worker answers. */
export function RequestSentScreen({ booking, onOpenResponse, onViewBookings, onHome }: Props) {
  const insets = useSafeAreaInsets();
  const { worker, category, location, slot, description, status } = booking;
  const responded = status !== 'waiting';

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader closes title={t('Booking Request')} onBack={onHome} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, scale(16)) },
        ]}
      >
        <View style={styles.icon}>
          <MdIcon name="clock-outline" size={32} color={colors.avatarRing} />
        </View>
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>
          {t('Booking request sent')}
        </AppText>
        <StatusBadge booking={booking} style={styles.badge} />
        <AppText style={styles.text}>
          {responded
            ? t('{name} has responded.', { name: firstName(worker) })
            : t('We’ll notify you when {name} responds.', { name: firstName(worker) })}
        </AppText>

        <Card style={styles.worker}>
          <WorkerSummary experience tags worker={worker} category={category} />
        </Card>
        <AppText weight="semibold" accessibilityRole="header" style={styles.heading}>
          {t('Request summary')}
        </AppText>
        <BookingSummary
          category={category}
          location={location}
          slot={slot}
          description={description}
        />

        <View style={styles.note}>
          <AppText style={styles.noteText}>
            {t('You can follow this request in your Bookings tab.')}
          </AppText>
        </View>
        {responded ? (
          <Button
            label={status === 'declined' ? t('Choose another worker') : t('Open chat')}
            onPress={onOpenResponse}
            style={styles.button}
          />
        ) : null}
        <Button
          label={t('View Bookings')}
          variant={responded ? 'outline' : 'solid'}
          onPress={onViewBookings}
          style={styles.button}
        />
        <Button label={t('Back to Home')} variant="sand" onPress={onHome} style={styles.button} />
      </ScrollView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 20, paddingHorizontal: spacing.page },
  icon: {
    width: 56,
    height: 56,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: colors.mint,
    borderRadius: 28,
    backgroundColor: colors.creamEdge,
  },
  title: {
    marginTop: 8,
    fontSize: 16.4,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.textGreen,
  },
  badge: { marginTop: 5, alignSelf: 'center' },
  text: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 15.4,
    textAlign: 'center',
    color: colors.textMuted,
  },
  worker: { marginTop: 14, padding: 11, borderRadius: radii.card },
  heading: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 12.4,
    lineHeight: 17,
    color: colors.textGreen,
  },
  note: {
    marginTop: 14,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: radii.panel,
    backgroundColor: colors.mint,
  },
  noteText: { fontSize: 10.6, lineHeight: 14.8, textAlign: 'center', color: colors.textGreen },
  button: { minHeight: 41, marginTop: 8, borderRadius: radii.pill },
});
