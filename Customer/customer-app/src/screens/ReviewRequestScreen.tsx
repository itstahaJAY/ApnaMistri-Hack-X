import { KeyboardAvoidingView, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailLine } from '../components/DetailLine';
import { FlowHeader } from '../components/FlowHeader';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { WorkerSummary } from '../components/WorkerSummary';
import type { Category } from '../data/categories';
import { firstName, type Worker } from '../data/workers';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';
import { formatSlot, type TimeSlot } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';

type Props = {
  worker: Worker;
  category: Category;
  location: string;
  slot: TimeSlot;
  description: string;
  onChangeDescription: (description: string) => void;
  onBack: () => void;
  onSend: () => void;
};

/** Last look at a scheduled request before it goes to the worker. */
export function ReviewRequestScreen({
  worker,
  category,
  location,
  slot,
  description,
  onChangeDescription,
  onBack,
  onSend,
}: Props) {
  const insets = useSafeAreaInsets();
  const tooShort = description.trim().length < 4;

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader
        title={t('Review booking request')}
        subtitle={t('Check the details before sending')}
        onBack={onBack}
      />
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, scale(16)) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.card}>
            <WorkerSummary experience worker={worker} category={category} />
          </Card>
          <Card style={styles.card}>
            <AppText weight="bold" style={styles.title}>
              {t('Time and place')}
            </AppText>
            <DetailLine strong icon="calendar-clock" text={formatSlot(slot)} />
            <DetailLine icon="map-marker-outline" text={location} />
          </Card>
          <Card style={styles.card}>
            <AppText weight="bold" style={styles.title}>
              {t('Job description')}
            </AppText>
            <TextInput
              value={description}
              onChangeText={onChangeDescription}
              accessibilityLabel={t('Job description')}
              multiline
              maxLength={300}
              maxFontSizeMultiplier={1.3}
              style={styles.input}
            />
            {tooShort ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {t('Add a short description so {name} knows what needs fixing.', {
                  name: firstName(worker),
                })}
              </AppText>
            ) : null}
          </Card>
          <View style={styles.estimate}>
            <AppText style={styles.estimateText}>{t('Estimated price')}</AppText>
            <AppText weight="bold" style={styles.amount}>
              {formatPkr(worker.offerPkr)}
            </AppText>
            <AppText style={styles.estimateText}>
              {t('You agree on the final price together after {name} responds.', {
                name: firstName(worker),
              })}
            </AppText>
          </View>
          <Button
            label={t('Send booking request')}
            fontSize={13.6}
            disabled={tooShort}
            leading={<MdIcon name="send-check" size={18} color={colors.creamText} />}
            onPress={onSend}
            style={styles.button}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 10, paddingHorizontal: spacing.page, gap: 9 },
  card: { padding: 12, borderRadius: radii.card },
  title: { marginBottom: 2, fontSize: 12.4, lineHeight: 17, color: colors.textGreen },
  input: {
    minHeight: 64,
    marginTop: 4,
    padding: 8,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.panel,
    backgroundColor: colors.creamEdge,
    textAlignVertical: 'top',
    fontFamily: fonts.regular,
    fontSize: 11.6,
    lineHeight: 16.4,
    color: colors.text,
  },
  error: { marginTop: 5, fontSize: 10.4, lineHeight: 14.4, color: colors.dangerText },
  estimate: { padding: 12, borderRadius: radii.card, backgroundColor: colors.mint },
  estimateText: { fontSize: 10.8, lineHeight: 15.2, color: colors.textGreen },
  amount: { marginVertical: 1, fontSize: 18, lineHeight: 24, color: colors.textGreen },
  button: { minHeight: 46, marginTop: 4, borderRadius: radii.pill },
});
