import { View } from 'react-native';

import { t } from '../i18n';
import { MAX_MISSED_REPLIES, NEW_TIME_LIMIT_MS } from '../data/bookings';
import { useNow } from '../state/hooks';
import { colors, createStyles, radii } from '../theme';
import { formatSlot, type TimeSlot } from '../utils/bookingTimes';
import { AppText } from './AppText';
import { Button } from './Button';
import { ChatCard, chatCardText } from './ChatCard';

type TimeProposalProps = {
  workerName: string;
  proposal: TimeSlot;
  /** The time the customer asked for. */
  requested: TimeSlot;
  onAccept: () => void;
  onNotYet: () => void;
};

/** The worker sent a time. Accepting it confirms the booking. */
export function TimeProposalCard({
  workerName,
  proposal,
  requested,
  onAccept,
  onNotYet,
}: TimeProposalProps) {
  const sameTime = formatSlot(proposal) === formatSlot(requested);
  return (
    <ChatCard icon="calendar-clock" title={t('Time to approve')}>
      <AppText weight="bold" style={chatCardText.strong}>
        {formatSlot(proposal)}
      </AppText>
      <AppText style={chatCardText.text}>
        {sameTime
          ? t('The time you asked for. Accept it to confirm the booking.')
          : t('{workerName} proposed another time. You asked for {slot}.', {
              workerName,
              slot: formatSlot(requested),
            })}
      </AppText>
      <View style={styles.row}>
        <Button label={t('Accept this time')} onPress={onAccept} style={styles.wide} />
        <Button label={t('Not yet')} variant="outline" onPress={onNotYet} style={styles.button} />
      </View>
    </ChatCard>
  );
}

type NewTimeProps = {
  workerName: string;
  deadline: number;
  /** The worker refused the customer's last proposal. */
  again: boolean;
  missedReplies: number;
  onChoose: () => void;
};

const onLastChance = (missedReplies: number) => missedReplies === MAX_MISSED_REPLIES - 1;

/** After "Not yet": the customer has to propose a time before the countdown ends. */
export function NewTimeCard({
  workerName,
  deadline,
  again,
  missedReplies,
  onChoose,
}: NewTimeProps) {
  return (
    <ChatCard
      icon="calendar-clock"
      title={again ? t('Propose another time') : t('Propose a new time')}
      right={<Countdown deadline={deadline} />}
    >
      <AppText style={chatCardText.text}>
        {again
          ? t('{workerName} isn’t free then. Choose another time before the countdown ends.', {
              workerName,
            })
          : t('Choose a time that works for you before the countdown ends.')}
      </AppText>
      {onLastChance(missedReplies) ? (
        <AppText weight="medium" style={chatCardText.warning}>
          {t('This is the last chance. The request ends if the time runs out.')}
        </AppText>
      ) : null}
      <View style={styles.row}>
        <Button label={t('Choose a time')} onPress={onChoose} style={styles.wide} />
      </View>
    </ChatCard>
  );
}

/** The countdown ended. The worker asks again. */
export function MissedTimeCard({
  workerName,
  missedReplies,
}: {
  workerName: string;
  missedReplies: number;
}) {
  return (
    <ChatCard icon="clock-outline" iconColor={colors.brown} title={t('No new time was proposed')}>
      <AppText style={chatCardText.text}>
        {t('The {value} minutes ran out. {workerName} can ask you again.', {
          value: NEW_TIME_LIMIT_MS / 60000,
          workerName,
        })}
      </AppText>
      {onLastChance(missedReplies) ? (
        <AppText weight="medium" style={chatCardText.warning}>
          {t('One more missed countdown ends this request.')}
        </AppText>
      ) : null}
    </ChatCard>
  );
}

/** "1:05" left until `deadline`, updated while it runs. */
function Countdown({ deadline }: { deadline: number }) {
  const now = useNow(500);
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

const styles = createStyles({
  row: { marginTop: 9, flexDirection: 'row', gap: 8 },
  wide: { flex: 3, minHeight: 38, borderRadius: radii.pill },
  button: { flex: 2, minHeight: 38, borderRadius: radii.pill },
  countdown: {
    minWidth: 46,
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
});
