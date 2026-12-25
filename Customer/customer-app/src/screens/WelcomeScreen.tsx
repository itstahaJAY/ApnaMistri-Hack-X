import { useEffect, useState } from 'react';
import { Animated, Image, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { InfoIcon, LogoIcon } from '../components/icons';
import { colors, createStyles, radii, scale, spacing } from '../theme';

type Props = {
  /** Shows Login and Register instead of Continue. */
  choosing: boolean;
  /** The customer has been to the registration website. Whether they finished is unknown. */
  backFromRegistration: boolean;
  onContinue: () => void;
  onLogin: () => void;
  onRegister: () => void;
};

/** First screen for anyone who is not logged in: the brand, then Login or Register. */
export function WelcomeScreen({
  choosing,
  backFromRegistration,
  onContinue,
  onLogin,
  onRegister,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, scale(16));
  return (
    <View style={styles.screen}>
      <Image
        source={require('../../assets/worker/header-texture.jpg')}
        style={styles.texture}
        resizeMode="cover"
        accessible={false}
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        bounces={false}
      >
        <View style={styles.language}>
          <LanguageSwitch />
        </View>
        <View style={styles.brand}>
          <LogoIcon size={92} />
          <AppText weight="bold" accessibilityRole="header" style={styles.name}>
            {t('Apna Mistri')}
          </AppText>
          <AppText weight="medium" style={styles.tagline}>
            {t('Find skilled workers near you')}
          </AppText>
        </View>

        {choosing ? (
          <Panel
            paddingBottom={bottom}
            backFromRegistration={backFromRegistration}
            onLogin={onLogin}
            onRegister={onRegister}
          />
        ) : (
          <View style={[styles.start, { paddingBottom: bottom }]}>
            <Button
              label={t('Continue')}
              variant="outline"
              onPress={onContinue}
              style={styles.button}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

type PanelProps = Pick<Props, 'backFromRegistration' | 'onLogin' | 'onRegister'> & {
  paddingBottom: number;
};

/** Slides up with the two ways in. */
function Panel({ paddingBottom, backFromRegistration, onLogin, onRegister }: PanelProps) {
  const [y] = useState(() => new Animated.Value(scale(220)));
  useEffect(() => {
    Animated.timing(y, { toValue: 0, duration: 260, useNativeDriver: true }).start();
  }, [y]);

  return (
    <Animated.View style={[styles.panel, { paddingBottom, transform: [{ translateY: y }] }]}>
      <AppText weight="bold" style={styles.title}>
        {t('Welcome')}
      </AppText>
      <AppText style={styles.text}>
        {t('Log in to book a worker, or register to get started.')}
      </AppText>
      {backFromRegistration ? (
        <View style={styles.notice}>
          <InfoIcon size={13} />
          <AppText style={styles.noticeText}>
            {t('Finished registering? Log in with your email and password.')}
          </AppText>
        </View>
      ) : null}
      <View style={styles.buttons}>
        <Button label={t('Login')} onPress={onLogin} style={styles.button} />
        <Button
          label={t('Register')}
          variant="outline"
          accessibilityHint={t('Opens the registration website in your browser')}
          onPress={onRegister}
          style={styles.button}
        />
      </View>
      <AppText style={styles.hint}>{t('Registration opens in your browser.')}</AppText>
    </Animated.View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.green },
  texture: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.7 },
  content: { flexGrow: 1 },
  language: {
    width: 190,
    marginTop: 14,
    alignSelf: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
  },

  brand: { flex: 1, minHeight: 230, alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 12, fontSize: 29, lineHeight: 37, color: colors.white },
  tagline: { marginTop: 2, fontSize: 12, lineHeight: 17, color: colors.windowGold },

  start: { paddingHorizontal: spacing.page },
  button: { minHeight: 41, borderRadius: radii.pill },

  panel: {
    paddingTop: 22,
    paddingHorizontal: spacing.page,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.cream,
  },
  title: { fontSize: 17, lineHeight: 24, textAlign: 'center', color: colors.textGreen },
  text: {
    marginTop: 3,
    paddingHorizontal: 16,
    fontSize: 11.8,
    lineHeight: 17,
    textAlign: 'center',
    color: colors.textMuted,
  },
  notice: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.panel,
    backgroundColor: colors.mint,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 15.6, color: colors.textGreen },
  buttons: { marginTop: 16, gap: 9 },
  hint: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
    color: colors.iconGrey,
  },
});
