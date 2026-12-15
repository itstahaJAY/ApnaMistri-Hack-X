import { useEffect, useState, type ReactNode } from 'react';
import { Image, View } from 'react-native';

import { t, tDay } from '../../i18n';
import type { Booking } from '../../data/bookings';
import { BOOKING_TYPES } from '../../data/bookingType';
import type { JobSession } from '../../data/job';
import { colors, createStyles, radii } from '../../theme';
import { formatDuration, formatPkr, formatTimer } from '../../utils/format';
import { AppText } from '../AppText';
import { Button } from '../Button';
import { withDots } from '../dots';
import { ArrowRightIcon, CheckCircleIcon, PinIcon } from '../icons';
import {
  ClipboardClockIcon,
  HourglassIcon,
  SealCheckIcon,
  StopwatchIcon,
  TickIcon,
  TimerActiveIcon,
} from '../workerIcons';

const firstPart = (text: string) => text.split(',')[0];

/** Price, time and place the two sides agreed on. */
export function BookingSummaryCard({
  booking,
  completed,
}: {
  booking: Booking;
  completed: boolean;
}) {
  return (
    <View style={[styles.card, styles.summary]}>
      <View style={styles.summaryTitleRow}>
        <CheckCircleIcon size={13.4} color={colors.green} tick={colors.creamEdge} />
        <AppText weight="bold" style={styles.summaryTitle}>
          {booking.urgent
            ? t('Agreed Price: {price} · Confirmed', { price: formatPkr(booking.agreedPricePkr) })
            : t('Scheduled booking confirmed')}
        </AppText>
        {completed ? (
          <CheckCircleIcon size={13.4} color={colors.green} tick={colors.creamEdge} />
        ) : (
          <SealCheckIcon size={13} color={colors.avatarRing} />
        )}
      </View>
      <AppText weight="medium" style={styles.summaryText}>
        {withDots(
          booking.urgent
            ? `${t(BOOKING_TYPES.urgent.name)} ▪ ${t(booking.time)}`
            : t('Agreed Price: {price} ▪ Scheduled time: {day}, {time}', {
                price: formatPkr(booking.agreedPricePkr),
                day: tDay(firstPart(booking.date)),
                time: booking.time,
              }),
        )}
      </AppText>
      <View style={styles.summaryPlace}>
        <PinIcon size={7.6} />
        <AppText weight="medium" style={styles.summaryPlaceText}>
          {booking.location}
        </AppText>
      </View>
    </View>
  );
}

/** Map of the job's area, shown once the worker has arrived. */
export function ArrivalMapCard({ location }: { location: string }) {
  const area = firstPart(location);
  return (
    <View style={[styles.card, styles.map]}>
      <View style={styles.mapArea}>
        <Image
          source={require('../../../assets/worker/map.jpg')}
          style={styles.mapImage}
          resizeMode="cover"
          accessibilityLabel={t('Map of {area}', { area })}
        />
        <View style={styles.mapPin}>
          <PinIcon size={14} />
          <AppText weight="semibold" style={styles.mapLabel}>
            {area}
          </AppText>
        </View>
        <View style={styles.mapChip}>
          <View style={styles.mapDot} />
          <AppText weight="semibold" style={styles.mapChipText}>
            {t('Arrived at {area}', { area })}
          </AppText>
        </View>
      </View>
      <View style={styles.mapFooter}>
        <PinIcon size={8} color={colors.iconGrey} />
        <AppText style={styles.mapFooterText}>
          {withDots(t('You’ve reached the customer ▪ Location sharing stopped'))}
        </AppText>
      </View>
    </View>
  );
}

/** Seconds on the job timer, updated every second while it runs. */
function useElapsed({ elapsed, runningSince }: JobSession) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (runningSince === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [runningSince]);
  return (
    elapsed + (runningSince === null ? 0 : Math.max(0, Math.floor((now - runningSince) / 1000)))
  );
}

export function InProgressCard({
  session,
  onRequestCompletion,
}: {
  session: JobSession;
  onRequestCompletion: () => void;
}) {
  const elapsed = useElapsed(session);
  return (
    <View style={[styles.card, styles.status]}>
      <View style={styles.progressTitleRow}>
        <TimerActiveIcon size={22.4} />
        <AppText weight="semibold" accessibilityRole="header" style={styles.progressTitle}>
          {t('Job in progress')}
        </AppText>
      </View>
      <View style={styles.progressRow}>
        <View style={styles.progressBody}>
          <AppText weight="semibold" style={styles.elapsedLabel}>
            {t('Elapsed:')}
          </AppText>
          <View style={styles.elapsedRow}>
            <StopwatchIcon size={17.2} color={colors.avatarRing} />
            <AppText
              weight="bold"
              maxFontSizeMultiplier={1.1}
              accessibilityRole="timer"
              style={styles.elapsed}
            >
              {formatTimer(elapsed)}
            </AppText>
          </View>
        </View>
        <Button
          label={t('Request job completion')}
          size="pill"
          fontSize={10.3}
          trailing={<ArrowRightIcon size={9.4} />}
          onPress={onRequestCompletion}
        />
      </View>
      <AppText style={styles.started}>
        {withDots(
          t('Timer started at {startedAt} ▪ {startedDay}', {
            startedAt: session.startedAt,
            startedDay: tDay(session.startedDay),
          }),
        )}
      </AppText>
      <Footer>{t('The job is marked as completed once the customer confirms.')}</Footer>
    </View>
  );
}

function Footer({ children }: { children: ReactNode }) {
  return (
    <View style={styles.footer}>
      <AppText style={styles.footerText}>{children}</AppText>
    </View>
  );
}

export function CompletionRequestedCard({
  session,
  customerName,
}: {
  session: JobSession;
  customerName: string;
}) {
  return (
    <View style={[styles.card, styles.status, styles.requested]}>
      <View style={styles.cornerRow}>
        <View style={styles.cornerTab}>
          <HourglassIcon size={8.6} />
          <AppText weight="semibold" style={styles.cornerTabText}>
            {t('Completion requested')}
          </AppText>
        </View>
        <View style={styles.awaitingPill}>
          <AppText weight="semibold" numberOfLines={1} style={styles.awaitingText}>
            {t('Awaiting Customer')}
          </AppText>
          <TickIcon size={9.4} color={colors.textMuted} />
        </View>
      </View>
      <View style={styles.requestedRow}>
        <ClipboardClockIcon size={25} color={colors.brown} solidClock={false} />
        <View style={styles.requestedBody}>
          <AppText weight="semibold" style={styles.duration}>
            {t('Job Duration: {duration}', { duration: formatTimer(session.elapsed) })}
          </AppText>
          <AppText style={styles.recorded}>
            {t('Total recorded time: {duration}', { duration: formatDuration(session.elapsed) })}
          </AppText>
        </View>
      </View>
      <Footer>
        {t(
          'Waiting for {customerName} to confirm completion. Once accepted, the job will be marked as completed.',
          { customerName },
        )}
      </Footer>
    </View>
  );
}

export function JobCompletedCard({
  session,
  agreedPricePkr,
}: {
  session: JobSession;
  agreedPricePkr: number;
}) {
  return (
    <View style={[styles.card, styles.status, styles.completed]}>
      <View style={styles.completedRow}>
        <View style={styles.completedSeal}>
          <SealCheckIcon size={27} />
        </View>
        <View style={styles.completedBody}>
          <AppText weight="semibold" accessibilityRole="header" style={styles.completedTitle}>
            {t('Job completed')}
          </AppText>
          <AppText weight="semibold" style={styles.completedStrong}>
            {t('Duration: {duration}', { duration: formatTimer(session.elapsed) })}
          </AppText>
          <AppText style={styles.completedText}>
            {t('Total recorded time: {duration}', { duration: formatDuration(session.elapsed) })}
          </AppText>
          <AppText weight="semibold" style={styles.completedStrong}>
            {t('Payment agreed: {price}', { price: formatPkr(agreedPricePkr) })}
          </AppText>
          <AppText style={styles.completedText}>
            {t('Customer confirmed completion at {completedAt}', {
              completedAt: session.completedAt,
            })}
          </AppText>
        </View>
        <View style={styles.confirmedPill}>
          <AppText weight="medium" numberOfLines={1} style={styles.confirmedText}>
            {t('Confirmed')}
          </AppText>
          <TickIcon size={9.6} color={colors.creamText} />
        </View>
      </View>
      <Footer>{t('Added to your earnings. Thank you for your work!')}</Footer>
    </View>
  );
}

const styles = createStyles({
  card: {
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.2)',
  },

  summary: {
    minHeight: 50,
    paddingTop: 4.4,
    paddingHorizontal: 4,
    paddingBottom: 2.4,
    alignItems: 'center',
  },
  summaryTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7.2 },
  summaryTitle: { flexShrink: 1, fontSize: 10.55, lineHeight: 14.6 },
  summaryText: { fontSize: 8.95, lineHeight: 13.2, textAlign: 'center' },
  summaryPlace: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryPlaceText: { fontSize: 9.3, lineHeight: 13 },

  map: { overflow: 'hidden' },
  mapArea: { height: 127 },
  mapImage: { width: '100%', height: '100%' },
  mapPin: {
    position: 'absolute',
    top: 65.2,
    left: '79.2%',
    width: 80,
    marginLeft: -40,
    alignItems: 'center',
  },
  mapLabel: { fontSize: 9.4, lineHeight: 12.4 },
  mapChip: {
    position: 'absolute',
    left: 7.4,
    bottom: 6.6,
    minHeight: 18.8,
    paddingLeft: 5.8,
    paddingRight: 6.4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 4.6,
    backgroundColor: colors.creamEdge,
    boxShadow: '0px 1px 2.5px rgba(120, 95, 45, 0.3)',
  },
  mapDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.stepPending },
  mapChipText: { fontSize: 9.3, lineHeight: 13 },
  mapFooter: {
    minHeight: 23,
    paddingHorizontal: 12.4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 0.7,
    borderTopColor: colors.goldLine,
  },
  mapFooterText: { flexShrink: 1, fontSize: 9.35, lineHeight: 13.4 },

  status: { paddingTop: 11, paddingHorizontal: 11.2, paddingBottom: 8.6 },
  footer: { marginTop: 9, paddingTop: 7.2, borderTopWidth: 0.8, borderTopColor: colors.hairline },
  footerText: { fontSize: 9.4, lineHeight: 12.4 },

  progressTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  progressTitle: { fontSize: 13.4, lineHeight: 18.4 },
  progressRow: {
    marginTop: 7.6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: 6,
  },
  progressBody: { flexShrink: 0 },
  elapsedLabel: { fontSize: 12.9, lineHeight: 17 },
  elapsedRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  elapsed: {
    fontSize: 21.4,
    lineHeight: 28,
    color: colors.textGreen,
    fontVariant: ['tabular-nums'],
  },
  started: { marginTop: 0.6, fontSize: 9.1, lineHeight: 13, color: colors.textMuted },

  requested: { paddingTop: 0, overflow: 'hidden' },
  cornerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cornerTab: {
    minHeight: 20.6,
    marginLeft: -11.2,
    paddingLeft: 13.6,
    paddingRight: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6.2,
    borderBottomRightRadius: 10.5,
    backgroundColor: colors.goldTint,
  },
  cornerTabText: { fontSize: 10.6, lineHeight: 14, color: colors.brown },
  requestedRow: { marginTop: 11, flexDirection: 'row', alignItems: 'center' },
  requestedBody: { flex: 1, marginLeft: 8.8, marginRight: 6 },
  duration: { fontSize: 12.5, lineHeight: 16 },
  recorded: { fontSize: 9.4, lineHeight: 14.4, color: colors.textMuted },
  awaitingPill: {
    minHeight: 20.6,
    marginTop: 7,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5.4,
    borderRadius: radii.pill,
    backgroundColor: colors.note,
  },
  awaitingText: { fontSize: 9.6, lineHeight: 14, color: colors.textMuted },

  completed: { paddingTop: 10.6 },
  completedRow: { flexDirection: 'row' },
  completedSeal: { marginTop: 0.6, marginRight: 8.8 },
  completedBody: { flex: 1 },
  completedTitle: { marginBottom: 2, fontSize: 13, lineHeight: 17 },
  completedStrong: { fontSize: 9.7, lineHeight: 12.9 },
  completedText: { fontSize: 9.4, lineHeight: 13.2 },
  confirmedPill: {
    minHeight: 22.2,
    position: 'absolute',
    top: 18,
    right: 0,
    paddingHorizontal: 8.2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.green,
  },
  confirmedText: { fontSize: 10.5, lineHeight: 14, color: colors.creamText },
});
