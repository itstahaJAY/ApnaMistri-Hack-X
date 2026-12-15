import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { t, tDay } from '../i18n';
import {
  MAX_MISSED_REPLIES,
  NEW_TIME_LIMIT_MS,
  SUPPORT_AFTER_NOT_YET,
  type TimeHold,
} from '../data/requests';
import type { TimeSlot } from '../data/schedule';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { CalendarClockIcon, HourglassIcon } from './workerIcons';

type Props = {
  hold: TimeHold;
  /** The time the customer wants. */
  slot: TimeSlot;
  customerName: string;
  notYetCount: number;
  missedReplies: number;
  findConflict: (slot: TimeSlot) => string | null;
  onAccept: () => void;
  onAskForAnother: () => void;
  onRequestAgain: (slot: TimeSlot) => void;
  onPropose: () => void;
  onContactSupport: () => void;
};

/** "1:05" left until `deadline`, updated while it runs. */
function Countdown({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <AppText
      weight="bold"
      maxFontSizeMultiplier={1.1}
      accessibilityRole="timer"
      accessibilityLabel={t('{seconds} seconds left', { seconds })}
      style={styles.countdown}
    >
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </AppText>
  );
}

/** After "Not yet": the customer owes a new time, and the worker then answers it. */
export function NewTimeCard({
  hold,
  slot,
  customerName,
  notYetCount,
  missedReplies,
  findConflict,
  onAccept,
  onAskForAnother,
  onRequestAgain,
  onPropose,
  onContactSupport,
}: Props) {
  const action = (label: string, onPress: () => void, solid = false) => (
    <Button
      label={label}
      size="pill"
      variant={solid ? 'solid' : 'outline'}
      fontSize={9.6}
      onPress={onPress}
      style={styles.action}
    />
  );
  const support =
    hold.status === 'expired' || notYetCount >= SUPPORT_AFTER_NOT_YET
      ? action(t('Contact support'), onContactSupport)
      : null;
  const lastChance = missedReplies === MAX_MISSED_REPLIES - 1;

  if (hold.status === 'proposed') {
    const conflict = findConflict(slot);
    return (
      <View style={styles.card}>
        <View style={styles.top}>
          <CalendarClockIcon size={18} color={colors.green} />
          <View style={styles.body}>
            <AppText style={styles.text}>
              {t('{customerName} proposed a new time', { customerName })}
            </AppText>
            <AppText weight="semibold" style={styles.slot}>
              {tDay(slot.day)}, {slot.from} – {slot.to}
            </AppText>
          </View>
        </View>
        <AppText style={[styles.text, conflict !== null && styles.conflict]}>
          {conflict ?? t('The booking is confirmed for this time once you accept.')}
        </AppText>
        <View style={styles.actions}>
          {conflict ? null : action(t('Accept new time'), onAccept, true)}
          {action(t('Ask for another time'), onAskForAnother, conflict !== null)}
          {support}
        </View>
      </View>
    );
  }

  if (hold.status === 'waiting') {
    return (
      <View style={styles.card}>
        <View style={styles.top}>
          <HourglassIcon size={13} color={colors.green} />
          <View style={styles.body}>
            <AppText weight="semibold" style={styles.title}>
              {t('Customer said “Not yet”')}
            </AppText>
            <AppText style={styles.text}>
              {t(
                lastChance
                  ? '{customerName} must propose a new time now, or this request ends.'
                  : '{customerName} must propose a new time now.',
                { customerName },
              )}
            </AppText>
          </View>
          <Countdown deadline={hold.deadline} />
        </View>
        {support ? <View style={styles.actions}>{support}</View> : null}
      </View>
    );
  }

  // Another booking may have taken the time since it was sent.
  const conflict = findConflict(hold.refused);
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <HourglassIcon size={13} color={colors.brown} />
        <View style={styles.body}>
          <AppText weight="semibold" style={styles.title}>
            {t('No new time from the customer')}
          </AppText>
          <AppText style={[styles.text, conflict !== null && styles.conflict]}>
            {conflict ??
              t('{customerName} didn’t propose one within {minutes} minutes.', {
                customerName,
                minutes: NEW_TIME_LIMIT_MS / 60000,
              })}
          </AppText>
          {lastChance ? (
            <AppText weight="medium" style={[styles.text, styles.conflict]}>
              {t('One more missed reply will end this request.')}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={styles.actions}>
        {conflict ? null : action(t('Request again'), () => onRequestAgain(hold.refused), true)}
        {action(t('Propose another time'), onPropose, conflict !== null)}
        {support}
      </View>
    </View>
  );
}

const styles = createStyles({
  card: {
    paddingTop: 7.4,
    paddingHorizontal: 10.6,
    paddingBottom: 8.4,
    gap: 5.4,
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 9.6 },
  body: { flex: 1 },
  title: { fontSize: 10.9, lineHeight: 14 },
  slot: { fontSize: 12.4, lineHeight: 16.6, color: colors.textGreen },
  text: { fontSize: 9.2, lineHeight: 12.4, color: colors.textMuted },
  conflict: { color: colors.brown },
  countdown: {
    minWidth: 42,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.goldTint,
    overflow: 'hidden',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
    color: colors.brown,
  },
  actions: { marginTop: 1.6, flexDirection: 'row', flexWrap: 'wrap', gap: 6.6 },
  action: { flexGrow: 1 },
});
