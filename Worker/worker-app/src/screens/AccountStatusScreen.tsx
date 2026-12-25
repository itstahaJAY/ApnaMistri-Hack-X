import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { TitleHeader } from '../components/TitleHeader';
import { BlockIcon, CloseIcon, HourglassIcon } from '../components/workerIcons';
import type { Restriction } from '../services/auth';
import { colors, createStyles, spacing } from '../theme';

type Props = {
  restriction: Restriction;
  /** Asks the server again with the details just used, or null when there are none. */
  onCheckAgain: (() => void) | null;
  checking: boolean;
  error: string | null;
  onOpenWebsite: () => void;
  onBack: () => void;
};

const CONTENT: Record<Restriction['status'], { icon: ReactNode; title: string; text: string }> = {
  pending: {
    icon: <HourglassIcon size={30} />,
    title: 'Your application is under review',
    text: 'The admin team is checking your details and CNIC. You can use the app once you are approved.',
  },
  rejected: {
    icon: <CloseIcon size={24} color={colors.dangerText} />,
    title: 'Your application was not approved',
    text: 'Send the form on the registration website again with the right details and the same password.',
  },
  suspended: {
    icon: <BlockIcon size={30} color={colors.dangerText} />,
    title: 'Your account is suspended',
    text: 'You can’t use the app or take jobs while your account is suspended.',
  },
};

/** Shown instead of the dashboard when the account is not approved. */
export function AccountStatusScreen({
  restriction: { status, reason },
  onCheckAgain,
  checking,
  error,
  onOpenWebsite,
  onBack,
}: Props) {
  const { icon, title, text } = CONTENT[status];
  return (
    <View style={styles.screen}>
      <TitleHeader title={t('Account Status')} onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.icon}>{icon}</View>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>
            {t(title)}
          </AppText>
          <AppText style={styles.text}>{t(text)}</AppText>

          {reason ? (
            <Card style={styles.reason}>
              <AppText weight="semibold" style={styles.reasonLabel}>
                {t('Reason from admin')}
              </AppText>
              <AppText style={styles.reasonText}>{t(reason)}</AppText>
            </Card>
          ) : null}
          {error ? (
            <AppText weight="medium" accessibilityRole="alert" style={styles.error}>
              {error}
            </AppText>
          ) : null}

          <View style={styles.buttons}>
            {status === 'rejected' ? (
              <Button label={t('Open Registration Website')} onPress={onOpenWebsite} />
            ) : null}
            {status === 'pending' && onCheckAgain ? (
              <Button
                label={checking ? t('Checking…') : t('Check Again')}
                disabled={checking}
                onPress={onCheckAgain}
              />
            ) : null}
            <Button label={t('Back to Login')} variant="outline" onPress={onBack} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingTop: 40,
    paddingHorizontal: spacing.page,
    paddingBottom: 24,
    alignItems: 'center',
  },
  icon: {
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 35,
    backgroundColor: colors.cream,
  },
  title: {
    marginTop: 14,
    fontSize: 16.6,
    lineHeight: 23,
    textAlign: 'center',
    color: colors.textGreen,
  },
  text: {
    marginTop: 4,
    paddingHorizontal: 14,
    fontSize: 11.8,
    lineHeight: 17.4,
    textAlign: 'center',
    color: colors.textMuted,
  },
  reason: { alignSelf: 'stretch', marginTop: 18, paddingVertical: 10, paddingHorizontal: 12 },
  reasonLabel: { fontSize: 10.8, lineHeight: 15.4, color: colors.textMuted },
  reasonText: { marginTop: 2, fontSize: 12.2, lineHeight: 17.6 },
  error: { marginTop: 14, fontSize: 11, lineHeight: 15.6, color: colors.dangerText },
  buttons: { alignSelf: 'stretch', marginTop: 22, gap: 9 },
});
