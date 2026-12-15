import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Card } from '../components/Card';
import { MdIcon, type IconName } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { TitleHeader } from '../components/TitleHeader';
import { colors, createStyles, scale, spacing } from '../theme';

const STEPS: readonly { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'wrench',
    title: 'Tell us what you need',
    text: 'Choose a service, like a plumber or an electrician, and describe the problem.',
  },
  {
    icon: 'calendar-clock',
    title: 'Choose when',
    text: 'Urgent Booking gets you help right away. Schedule Booking lets you pick a day and time.',
  },
  {
    icon: 'hard-hat',
    title: 'Pick a worker',
    text: 'Compare ratings, experience and prices, then choose the worker you like.',
  },
  {
    icon: 'cash-multiple',
    title: 'Agree on the price',
    text: 'Accept the worker’s price or offer your own. The booking is confirmed once you both agree.',
  },
  {
    icon: 'map-marker-radius-outline',
    title: 'Follow the worker',
    text: 'See them on the map on their way to you. The job starts only when you confirm it.',
  },
  {
    icon: 'star',
    title: 'Confirm and rate',
    text: 'Check the work, confirm that it is done and give the worker a rating.',
  },
];

/** How to book a worker, step by step. */
export function HowItWorksScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <TitleHeader title={t('How It Works')} onBack={onBack} />
      <View style={styles.screen}>
        <ScreenBackground />
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, scale(16)) },
          ]}
        >
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>
            {t('Book a worker in {count} steps', { count: STEPS.length })}
          </AppText>
          {STEPS.map(({ icon, title, text }, index) => (
            <View
              key={title}
              accessible
              accessibilityLabel={t('Step {value}. {title}. {text}', {
                value: index + 1,
                title: t(title),
                text: t(text),
              })}
              style={styles.step}
            >
              <View style={styles.rail}>
                <View style={styles.number}>
                  <AppText weight="bold" maxFontSizeMultiplier={1} style={styles.numberText}>
                    {index + 1}
                  </AppText>
                </View>
                {index < STEPS.length - 1 ? <View style={styles.line} /> : null}
              </View>
              <Card style={styles.card}>
                <MdIcon name={icon} size={22} color={colors.green} />
                <View style={styles.texts}>
                  <AppText weight="semibold" style={styles.stepTitle}>
                    {t(title)}
                  </AppText>
                  <AppText style={styles.text}>{t(text)}</AppText>
                </View>
              </Card>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 14, paddingHorizontal: spacing.page },
  title: { marginBottom: 12, fontSize: 16, lineHeight: 22, color: colors.textGreen },
  step: { flexDirection: 'row', gap: 10 },
  rail: { alignItems: 'center' },
  number: {
    width: 26,
    height: 26,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.green,
  },
  numberText: { fontSize: 12.4, lineHeight: 17, color: colors.creamText },
  // Reaches down to the next number.
  line: { flex: 1, width: 1.6, marginBottom: -8, backgroundColor: colors.sage },
  card: {
    flex: 1,
    marginBottom: 9,
    paddingVertical: 10,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  texts: { flex: 1 },
  stepTitle: { fontSize: 12.8, lineHeight: 17.6, color: colors.textGreen },
  text: { marginTop: 1, fontSize: 10.8, lineHeight: 15.4, color: colors.textMuted },
});
