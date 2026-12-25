import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { SectionHeader } from '../components/SectionHeader';
import { TitleHeader } from '../components/TitleHeader';
import { CheckCircleIcon, CoinsIcon } from '../components/icons';
import { LockIcon, PencilIcon } from '../components/workerIcons';
import { parseGoal, type Earnings } from '../data/earnings';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';
import { formatNumber, formatPkr } from '../utils/format';

type Props = {
  earnings: Earnings;
  onSaveGoal: (goalPkr: number) => void;
  onBack: () => void;
};

const todayNote = (jobs: number) =>
  jobs === 0
    ? t('No completed jobs yet today')
    : t(jobs === 1 ? 'From 1 completed job' : 'From {jobs} completed jobs', { jobs });

type GoalFormProps = { goalPkr: number; onSave: (goalPkr: number) => void; onCancel: () => void };

function GoalForm({ goalPkr, onSave, onCancel }: GoalFormProps) {
  const [amount, setAmount] = useState(goalPkr);
  const submit = () => {
    if (amount > 0) onSave(amount);
  };
  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <AppText weight="semibold" style={styles.currency}>
          PKR
        </AppText>
        <TextInput
          autoFocus
          value={amount > 0 ? formatNumber(amount) : ''}
          onChangeText={(text) => setAmount(parseGoal(text))}
          onSubmitEditing={submit}
          keyboardType="number-pad"
          returnKeyType="done"
          placeholder={t('Enter amount')}
          placeholderTextColor={colors.iconGrey}
          accessibilityLabel={t('Monthly goal in rupees')}
          maxFontSizeMultiplier={1.3}
          style={styles.input}
        />
      </View>
      <View style={styles.formButtons}>
        <Button
          label={t('Cancel')}
          variant="outline"
          onPress={onCancel}
          style={styles.formButton}
        />
        <Button
          label={t('Save')}
          disabled={amount <= 0}
          onPress={submit}
          style={styles.formButton}
        />
      </View>
    </View>
  );
}

function GoalCard({ earnings, onSaveGoal }: Pick<Props, 'earnings' | 'onSaveGoal'>) {
  const [editing, setEditing] = useState(false);
  const { monthPkr, monthlyGoalPkr, goalPercent } = earnings;
  const reached = monthPkr >= monthlyGoalPkr;
  return (
    <Card style={styles.card}>
      <View style={styles.goalTop}>
        <AppText weight="semibold" accessibilityRole="header" style={styles.cardTitle}>
          {t('Monthly Goal')}
        </AppText>
        {editing ? null : (
          <Button
            label={t('Edit goal')}
            variant="outline"
            size="small"
            leading={<PencilIcon size={9.6} color={colors.textGreen} />}
            accessibilityLabel={t('Edit monthly goal')}
            onPress={() => setEditing(true)}
          />
        )}
      </View>

      {editing ? (
        <GoalForm
          goalPkr={monthlyGoalPkr}
          onSave={(goalPkr) => {
            onSaveGoal(goalPkr);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <AppText weight="bold" style={styles.goalAmount}>
          {formatPkr(monthlyGoalPkr)}
        </AppText>
      )}

      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t('Monthly goal progress')}
        accessibilityValue={{ min: 0, max: 100, now: goalPercent }}
        style={styles.progress}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${goalPercent}%` }]} />
        </View>
        <AppText weight="semibold" style={styles.percent}>
          {goalPercent}%
        </AppText>
      </View>
      <View style={styles.goalNotes}>
        <AppText style={styles.note}>
          {t('Earned this month: {price}', { price: formatPkr(monthPkr) })}
        </AppText>
        {reached ? (
          <View style={styles.reached}>
            <CheckCircleIcon size={10.6} />
            <AppText weight="semibold" style={styles.reachedText}>
              {t('Goal reached')}
            </AppText>
          </View>
        ) : (
          <AppText style={styles.note}>
            {t('{price} to go', { price: formatPkr(monthlyGoalPkr - monthPkr) })}
          </AppText>
        )}
      </View>
    </Card>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <Card accessible style={styles.stat}>
      {icon}
      <AppText weight="bold" numberOfLines={1} adjustsFontSizeToFit style={styles.statValue}>
        {value}
      </AppText>
      <AppText style={styles.statLabel}>{label}</AppText>
    </Card>
  );
}

/** What the worker has earned. Only the monthly goal can be changed. */
export function EarningsScreen({ earnings, onSaveGoal, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <TitleHeader title={t('Earnings')} onBack={onBack} />
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, scale(16)) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View accessible style={styles.today}>
            <View style={styles.todayText}>
              <AppText weight="medium" style={styles.todayLabel}>
                {t('Today’s Earnings')}
              </AppText>
              <AppText weight="bold" style={styles.todayAmount}>
                {formatPkr(earnings.todayPkr)}
              </AppText>
              <AppText style={styles.todayNote}>{todayNote(earnings.todayJobs)}</AppText>
            </View>
            <CoinsIcon size={38} />
          </View>

          <GoalCard earnings={earnings} onSaveGoal={onSaveGoal} />

          <View style={styles.lifetime}>
            <SectionHeader title={t('Lifetime')} />
            <View style={styles.stats}>
              <Stat
                icon={<CheckCircleIcon size={17} />}
                value={formatNumber(earnings.lifetimeJobs)}
                label={t('Jobs Completed')}
              />
              <Stat
                icon={<CoinsIcon size={17} />}
                value={formatPkr(earnings.lifetimePkr)}
                label={t('Total Earnings')}
              />
            </View>
          </View>

          <View style={styles.locked}>
            <LockIcon size={9.2} />
            <AppText style={styles.lockedText}>
              {t('Calculated from your completed jobs. Customers pay you directly.')}
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 14.9, paddingHorizontal: spacing.page, gap: 10.3 },

  today: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.card,
    backgroundColor: colors.green,
    boxShadow: '0px 1.5px 4px rgba(70, 60, 25, 0.35)',
  },
  todayText: { flex: 1 },
  todayLabel: { fontSize: 11.2, lineHeight: 16, color: colors.headerSubtitle },
  todayAmount: { fontSize: 25, lineHeight: 34, color: colors.white },
  todayNote: { fontSize: 10.4, lineHeight: 15, color: colors.headerSubtitle },

  card: { paddingTop: 9.4, paddingHorizontal: 12, paddingBottom: 10.6 },
  goalTop: {
    minHeight: 19.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: { flexShrink: 1, fontSize: 11.9, lineHeight: 16, color: colors.textGreen },
  goalAmount: { marginTop: 2, fontSize: 18.6, lineHeight: 26, color: colors.textGreen },

  form: { marginTop: 7, marginBottom: 4, gap: 8 },
  field: {
    minHeight: 34,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 0.8,
    borderColor: colors.avatarRing,
    borderRadius: radii.field,
    backgroundColor: colors.creamEdge,
  },
  currency: { fontSize: 11.9, lineHeight: 17, color: colors.textMuted },
  input: {
    flex: 1,
    minWidth: 0,
    height: 32,
    padding: 0,
    fontFamily: fonts.semibold,
    fontSize: 14.6,
    color: colors.text,
    includeFontPadding: false,
  },
  formButtons: { flexDirection: 'row', gap: 8 },
  formButton: { flex: 1 },

  progress: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: {
    flex: 1,
    height: 7,
    overflow: 'hidden',
    borderRadius: radii.pill,
    backgroundColor: colors.track,
  },
  fill: { height: '100%', borderRadius: radii.pill, backgroundColor: colors.confirmedIcon },
  percent: { fontSize: 11.2, lineHeight: 16, color: colors.textGreen },
  goalNotes: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 8,
  },
  note: { fontSize: 10.2, lineHeight: 15, color: colors.textMuted },
  reached: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reachedText: { fontSize: 10.2, lineHeight: 15, color: colors.textGreen },

  lifetime: { marginTop: 4 },
  stats: { flexDirection: 'row', gap: 8.4 },
  stat: { flex: 1, paddingVertical: 11, paddingHorizontal: 11 },
  statValue: { marginTop: 6, fontSize: 15.4, lineHeight: 22, color: colors.textGreen },
  statLabel: { fontSize: 10.2, lineHeight: 15, color: colors.textMuted },

  locked: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 2 },
  lockedText: { flexShrink: 1, fontSize: 9.8, lineHeight: 14.4, color: colors.textMuted },
});
