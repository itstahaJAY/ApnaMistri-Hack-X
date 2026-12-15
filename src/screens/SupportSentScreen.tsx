import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { TitleHeader } from '../components/TitleHeader';
import { SealCheckIcon } from '../components/workerIcons';
import type { SupportQuery } from '../data/support';
import { colors, createStyles, radii, scale, spacing } from '../theme';

type Props = { query: SupportQuery; onBack: () => void; onGoHome: () => void };

/** Last step of a support query: it was received, and Admin will contact the customer. */
export function SupportSentScreen({ query, onBack, onGoHome }: Props) {
  const insets = useSafeAreaInsets();
  const { category, details, referenceId } = query;
  return (
    <View style={styles.screen}>
      <TitleHeader title="24/7 Support" onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.seal}>
            <SealCheckIcon size={48} />
          </View>
          <View accessible accessibilityLiveRegion="polite">
            <AppText weight="bold" style={styles.title}>
              Query submitted successfully
            </AppText>
            <AppText style={styles.text}>
              The Apna Mistri admin team will review your request and contact you.
            </AppText>
          </View>

          {referenceId ? (
            <Card highlighted style={styles.reference}>
              <AppText style={styles.factLabel}>Reference ID</AppText>
              <AppText weight="bold" selectable style={styles.referenceId}>
                {referenceId}
              </AppText>
            </Card>
          ) : null}

          <Card style={styles.summary}>
            <AppText style={styles.factLabel}>Issue</AppText>
            <AppText weight="semibold" style={styles.factValue}>
              {category}
            </AppText>
            {details ? (
              <>
                <AppText style={[styles.factLabel, styles.nextFact]}>Details</AppText>
                <AppText style={styles.factValue}>{details}</AppText>
              </>
            ) : null}
          </Card>
        </ScrollView>
        <View style={[styles.homeBar, { paddingBottom: Math.max(insets.bottom, scale(8.4)) }]}>
          <Button label="Back to Home" onPress={onGoHome} style={styles.button} />
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 34, paddingHorizontal: spacing.page, paddingBottom: 16 },
  seal: { alignItems: 'center' },
  title: {
    marginTop: 11,
    fontSize: 17,
    lineHeight: 23,
    textAlign: 'center',
    color: colors.textGreen,
  },
  text: {
    marginTop: 3,
    paddingHorizontal: 22,
    fontSize: 11.2,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.textMuted,
  },
  reference: { marginTop: 20, paddingVertical: 10, alignItems: 'center' },
  referenceId: { fontSize: 17, lineHeight: 23, letterSpacing: 0.4, color: colors.textGreen },
  summary: { marginTop: 9, paddingVertical: 9, paddingHorizontal: 11 },
  factLabel: { fontSize: 10.2, lineHeight: 14.6, color: colors.textMuted },
  factValue: { fontSize: 11.6, lineHeight: 16 },
  nextFact: { marginTop: 7 },
  homeBar: {
    paddingTop: 8,
    paddingHorizontal: spacing.page,
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
  button: { minHeight: 39, borderRadius: radii.pill },
});
