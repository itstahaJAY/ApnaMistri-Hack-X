import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { t } from '../../i18n';
import { jobSeconds, type Job } from '../../data/job';
import { useNow } from '../../state/hooks';
import { colors, createStyles, radii } from '../../theme';
import { formatClock, formatDuration, formatTimer } from '../../utils/format';
import { AppText } from '../AppText';
import { Button } from '../Button';
import { ChatCard, chatCardText } from '../ChatCard';
import { withDots } from '../dots';
import { MdIcon } from '../MdIcon';
import { StopwatchIcon, TimerActiveIcon } from '../workerIcons';

type StartProps = { workerName: string; onNotYet: () => void; onConfirm: () => void };

/** The worker is at the door and asks to start. The timer waits for the customer. */
export function StartRequestCard({ workerName, onNotYet, onConfirm }: StartProps) {
  return (
    <ChatCard icon="tools" iconColor={colors.gold} title={t('Start job request')}>
      <AppText style={chatCardText.text}>
        {t(
          '{workerName} wants to start the job. Confirm if they have arrived and you are ready. The timer starts then.',
          { workerName },
        )}
      </AppText>
      <View style={styles.row}>
        <Button label={t('Not yet')} variant="outline" onPress={onNotYet} style={styles.half} />
        <Button label={t('Confirm start')} onPress={onConfirm} style={styles.half} />
      </View>
    </ChatCard>
  );
}

export function TimerCard({ job }: { job: Job }) {
  const now = useNow(1000);
  return (
    <View style={styles.timer}>
      <TimerActiveIcon size={32} />
      <View style={styles.timerTexts}>
        <AppText weight="semibold" style={styles.timerTitle}>
          {t('Job in progress')}
        </AppText>
        {job.startedAt === null ? null : (
          <AppText style={styles.timerText}>
            {t('Started at {time}', { time: formatClock(job.startedAt) })}
          </AppText>
        )}
      </View>
      <AppText
        weight="bold"
        maxFontSizeMultiplier={1.1}
        accessibilityRole="timer"
        style={styles.timerValue}
      >
        {formatTimer(jobSeconds(job, now))}
      </AppText>
    </View>
  );
}

type CompletionProps = { job: Job; workerName: string; onConfirm: () => void };

/** The worker marked the work done. The job is completed when the customer confirms. */
export function CompletionCard({ job, workerName, onConfirm }: CompletionProps) {
  return (
    <ChatCard
      icon={<StopwatchIcon size={17} color={colors.avatarRing} />}
      title={t('Recorded duration: {duration}', { duration: formatTimer(jobSeconds(job)) })}
    >
      <AppText weight="semibold" style={chatCardText.strong}>
        {t('{workerName} marked the work done.', { workerName })}
      </AppText>
      <AppText style={chatCardText.text}>
        {withDots(
          job.finishedAt === null
            ? t('Awaiting your confirmation')
            : t('Marked done at {time} ▪ Awaiting your confirmation', {
                time: formatClock(job.finishedAt),
              }),
        )}
      </AppText>
      <AppText style={chatCardText.text}>
        {t('Check the work first. If something is missing, tell {workerName} in the chat.', {
          workerName,
        })}
      </AppText>
      <Button
        label={t('Confirm completion')}
        leading={<MdIcon name="check-circle-outline" size={16} color={colors.creamText} />}
        onPress={onConfirm}
        style={styles.button}
      />
    </ChatCard>
  );
}

const STARS = [1, 2, 3, 4, 5];
const STAR_TEXTS = ['Tap the stars to rate', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

type RatingProps = { job: Job; workerName: string; onRate: (rating: number) => void };

/** Stars for the worker after the job. They cannot be changed once they are sent. */
export function RatingCard({ job, workerName, onRate }: RatingProps) {
  const [choice, setChoice] = useState(0);
  const sent = job.rating !== null;
  const stars = job.rating ?? choice;

  return (
    <ChatCard
      icon="star"
      iconColor={colors.gold}
      title={
        sent ? t('You rated {workerName}', { workerName }) : t('Rate {workerName}', { workerName })
      }
    >
      <AppText style={chatCardText.text}>
        {sent
          ? t('Thank you. Your rating helps other customers.')
          : t('How was the service? Your rating helps other customers.')}
      </AppText>
      <View style={styles.duration}>
        <StopwatchIcon size={11} color={colors.brown} />
        <AppText weight="medium" style={styles.durationText}>
          {t('Job completed · {duration}', { duration: formatDuration(jobSeconds(job)) })}
        </AppText>
      </View>
      <View style={styles.stars}>
        {STARS.map((star) => (
          <Pressable
            key={star}
            disabled={sent}
            onPress={() => setChoice(star)}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityLabel={t(star === 1 ? '{star} star' : '{star} stars', { star })}
            accessibilityState={{ checked: stars === star, disabled: sent }}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <MdIcon
              name="star"
              size={36}
              color={star <= stars ? colors.gold : colors.stepPending}
            />
          </Pressable>
        ))}
      </View>
      <AppText style={styles.starText}>{t(STAR_TEXTS[stars])}</AppText>
      {sent ? null : (
        <Button
          label={t('Submit rating')}
          disabled={choice === 0}
          leading={<MdIcon name="star" size={15} color={colors.creamText} />}
          onPress={() => onRate(choice)}
          style={styles.button}
        />
      )}
    </ChatCard>
  );
}

const styles = createStyles({
  pressed: { opacity: 0.6 },
  row: { marginTop: 9, flexDirection: 'row', gap: 8 },
  half: { flex: 1, minHeight: 38, borderRadius: radii.pill },
  button: { minHeight: 39, marginTop: 10, borderRadius: radii.pill },

  timer: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: colors.goldLine,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  timerTexts: { flex: 1 },
  timerTitle: { fontSize: 12.8, lineHeight: 17.4, color: colors.textGreen },
  timerText: { fontSize: 10.2, lineHeight: 14, color: colors.textMuted },
  timerValue: {
    fontSize: 20,
    lineHeight: 26,
    fontVariant: ['tabular-nums'],
    color: colors.textGreen,
  },

  duration: {
    marginTop: 7,
    paddingVertical: 3,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radii.field,
    backgroundColor: colors.goldTint,
  },
  durationText: { flexShrink: 1, fontSize: 10, lineHeight: 13.8, color: colors.brown },
  stars: { marginTop: 8, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  starText: {
    marginTop: 2,
    fontSize: 10.8,
    lineHeight: 15,
    textAlign: 'center',
    color: colors.textMuted,
  },
});
