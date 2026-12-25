import { View } from 'react-native';

import { t, tDay } from '../../i18n';
import { stageIndex, type JobStage } from '../../data/job';
import { colors, createStyles, radii } from '../../theme';
import { AppText } from '../AppText';
import { withDots } from '../dots';
import { CheckCircleIcon } from '../icons';
import { CurrentStepIcon, MovingStepIcon } from '../workerIcons';

const STEPS: readonly { stage: JobStage; label: string }[] = [
  { stage: 'confirmed', label: 'Confirmed' },
  { stage: 'departed', label: 'Departed' },
  { stage: 'arrived', label: 'Arrived' },
  { stage: 'inProgress', label: 'In progress' },
  { stage: 'completed', label: 'Completed' },
];

const NODE = 16.6;

/** Progress of the job, from confirmed to completed. */
export function JobStepper({ stage, day }: { stage: JobStage; day: string }) {
  const current = stageIndex(stage);
  const footer =
    stage === 'completionRequested'
      ? t('Awaiting customer confirmation')
      : stage === 'completed'
        ? t('Job successfully completed ▪ {day}', { day: tDay(day) })
        : null;

  return (
    <View style={styles.card}>
      <View style={styles.steps}>
        {STEPS.map((step, index) => {
          const done = stageIndex(step.stage) <= current;
          const next = STEPS[index + 1];
          const nextDone = next !== undefined && stageIndex(next.stage) <= current;
          // The line turns green as soon as the next step is the one to take.
          const lineDone = nextDone || (stage === 'confirmed' && index === 0);
          const isNow = stage === 'inProgress' && step.stage === 'inProgress';
          return (
            <View
              key={step.stage}
              accessible
              accessibilityLabel={`${t(step.label)}: ${isNow ? t('in progress') : done ? t('done') : t('not yet')}`}
              style={styles.step}
            >
              {next ? (
                <View style={styles.lineArea}>
                  <View style={[styles.line, lineDone && styles.lineDone]} />
                </View>
              ) : null}
              {isNow ? (
                <CurrentStepIcon size={NODE} />
              ) : stage === 'departed' && step.stage === 'departed' ? (
                <MovingStepIcon size={NODE} />
              ) : done ? (
                <CheckCircleIcon size={NODE} color={colors.green} tick={colors.creamEdge} />
              ) : (
                <View style={styles.pending} />
              )}
              <View
                style={[
                  styles.label,
                  stage === 'confirmed' && index === 0 && styles.labelHighlighted,
                ]}
              >
                <AppText
                  weight={done ? 'semibold' : 'regular'}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                  style={[styles.labelText, done && styles.labelDone]}
                >
                  {t(step.label)}
                </AppText>
              </View>
              {stage === 'completionRequested' && step.stage === 'inProgress' ? (
                <View style={styles.awaiting}>
                  <AppText
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.1}
                    style={styles.awaitingText}
                  >
                    {t('Awaiting confirmation')}
                  </AppText>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {footer ? <AppText style={styles.footer}>{withDots(footer)}</AppText> : null}
    </View>
  );
}

const styles = createStyles({
  card: {
    paddingTop: 4,
    paddingHorizontal: 6.8,
    paddingBottom: 3.8,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 10,
    backgroundColor: colors.creamEdge,
    boxShadow: '0px 1px 2.5px rgba(120, 95, 45, 0.18)',
  },
  steps: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center' },
  // Runs from the middle of this step to the middle of the next one.
  lineArea: {
    position: 'absolute',
    top: NODE / 2 - 0.7,
    left: '50%',
    width: '100%',
    paddingHorizontal: NODE / 2 + 3.4,
  },
  line: { height: 1.4, backgroundColor: colors.stepPending },
  lineDone: { backgroundColor: colors.green },
  pending: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    backgroundColor: colors.stepPending,
  },
  label: {
    minHeight: 14.6,
    paddingHorizontal: 5,
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  labelHighlighted: { backgroundColor: colors.mint },
  labelText: { fontSize: 9.2, lineHeight: 13, color: colors.textMuted },
  labelDone: { color: colors.textGreen },
  // Wider than its step, so the full note fits on one line.
  awaiting: { width: 90, marginTop: -0.6 },
  awaitingText: {
    textAlign: 'center',
    fontSize: 7.7,
    lineHeight: 10,
    color: colors.textMuted,
  },
  footer: {
    marginTop: 4.6,
    marginBottom: 0.4,
    textAlign: 'center',
    fontSize: 9.2,
    lineHeight: 13,
    color: colors.textMuted,
  },
});
