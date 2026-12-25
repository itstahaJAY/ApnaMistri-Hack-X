import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t, tDay } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { FlowHeader } from '../components/FlowHeader';
import { ScreenBackground } from '../components/ScreenBackground';
import { WorkerSummary } from '../components/WorkerSummary';
import type { Category } from '../data/categories';
import { firstName, ratingOf, type Worker } from '../data/workers';
import { colors, createStyles, radii, scale, spacing } from '../theme';
import { freeSlots, type TimeSlot } from '../utils/bookingTimes';

type Props = {
  worker: Worker;
  category: Category;
  /** The search window. The free slots are inside it. */
  searchWindow: TimeSlot;
  selected: TimeSlot | null;
  onSelect: (slot: TimeSlot) => void;
  onBack: () => void;
  onRequest: () => void;
};

/** A worker of a scheduled search, with the free times to pick from. */
export function WorkerProfileScreen({
  worker,
  category,
  searchWindow,
  selected,
  onSelect,
  onBack,
  onRequest,
}: Props) {
  const insets = useSafeAreaInsets();
  const name = firstName(worker);

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader
        title={t('Worker profile')}
        subtitle={t('{category} · Verified professional', {
          category: t(category),
        })}
        onBack={onBack}
      />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <WorkerSummary experience tags worker={worker} category={category} />
        </Card>
        <Card style={styles.card}>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>
            {t('Choose a free time')}
          </AppText>
          <AppText style={styles.text}>
            {t('{day}, between {from} and {to}', {
              day: tDay(searchWindow.day),
              from: searchWindow.from,
              to: searchWindow.to,
            })}
          </AppText>
          <View style={styles.slots}>
            {freeSlots(worker, searchWindow).map((slot) => {
              const active = slot.from === selected?.from;
              return (
                <Pressable
                  key={slot.from}
                  onPress={() => onSelect(slot)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  style={({ pressed }) => [
                    styles.slot,
                    active && styles.slotActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppText
                    weight="semibold"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[styles.slotText, active && styles.slotTextActive]}
                  >
                    {slot.from}–{slot.to}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </Card>
        <Card style={styles.card}>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>
            {t('About {name}', { name })}
          </AppText>
          <AppText style={styles.text}>
            {t(
              worker.rating === null
                ? 'A verified {category} with {yearsExperience} years of experience. {name} is new on Apna Mistri.'
                : 'A verified {category} with {jobs} completed jobs and {yearsExperience}+ years of experience. Customers rate {name} {rating} out of 5.',
              {
                category: t(category),
                jobs: worker.jobs,
                yearsExperience: worker.yearsExperience,
                name,
                rating: ratingOf(worker),
              },
            )}
          </AppText>
        </Card>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, scale(12)) }]}>
        <Button
          label={selected ? t('Request booking') : t('Choose a free time first')}
          fontSize={13.4}
          disabled={!selected}
          onPress={onRequest}
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingVertical: 10, paddingHorizontal: spacing.page, gap: 9 },
  card: { padding: 12, borderRadius: radii.card },
  title: { fontSize: 13, lineHeight: 17.6, color: colors.textGreen },
  text: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 15.8,
    color: colors.textMuted,
  },
  slots: { marginTop: 9, flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  slot: {
    width: '48.4%',
    minHeight: 38,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: radii.panel,
    backgroundColor: colors.mint,
  },
  slotActive: { borderColor: colors.green, backgroundColor: colors.green },
  slotText: { fontSize: 11, lineHeight: 15.2, color: colors.textGreen },
  slotTextActive: { color: colors.creamText },
  pressed: { opacity: 0.7 },
  footer: {
    paddingTop: 9,
    paddingHorizontal: spacing.page,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
  button: { minHeight: 44, borderRadius: radii.pill },
});
