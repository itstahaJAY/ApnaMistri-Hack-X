import { useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { TitleHeader } from '../components/TitleHeader';
import { InfoIcon } from '../components/icons';
import { colors, createStyles, fonts, radii, spacing } from '../theme';

type Props = {
  identifier: string;
  password: string;
  onChangeIdentifier: (text: string) => void;
  onChangePassword: (text: string) => void;
  /** Why the customer has to log in again, or null. */
  notice: string | null;
  error: string | null;
  busy: boolean;
  onSubmit: () => void;
  onBack: () => void;
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View>
      <AppText weight="semibold" accessible={false} style={styles.label}>
        {label}
      </AppText>
      <View style={styles.field}>{children}</View>
    </View>
  );
}

export function LoginScreen({
  identifier,
  password,
  onChangeIdentifier,
  onChangePassword,
  notice,
  error,
  busy,
  onSubmit,
  onBack,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const passwordInput = useRef<TextInputInstance>(null);
  const ready = identifier.trim() !== '' && password !== '' && !busy;
  const submit = () => {
    if (ready) onSubmit();
  };

  return (
    <View style={styles.screen}>
      <TitleHeader title={t('Login')} onBack={onBack} />
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View>
            <AppText weight="bold" accessibilityRole="header" style={styles.title}>
              {t('Welcome back')}
            </AppText>
            <AppText style={styles.text}>
              {t('Use the account you made when you registered.')}
            </AppText>
          </View>

          {notice ? (
            <View style={styles.notice}>
              <InfoIcon size={13} />
              <AppText style={styles.noticeText}>{notice}</AppText>
            </View>
          ) : null}

          <Card style={styles.card}>
            <Field label={t('Email')}>
              <TextInput
                value={identifier}
                onChangeText={onChangeIdentifier}
                onSubmitEditing={() => passwordInput.current?.focus()}
                submitBehavior="submit"
                accessibilityLabel={t('Email')}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                keyboardType="email-address"
                returnKeyType="next"
                maxFontSizeMultiplier={1.3}
                style={styles.input}
              />
            </Field>
            <Field label={t('Password')}>
              <TextInput
                ref={passwordInput}
                value={password}
                onChangeText={onChangePassword}
                onSubmitEditing={submit}
                accessibilityLabel={t('Password')}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                maxFontSizeMultiplier={1.3}
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPassword((shown) => !shown)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? t('Hide password') : t('Show password')}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <AppText weight="semibold" style={styles.show}>
                  {showPassword ? t('Hide') : t('Show')}
                </AppText>
              </Pressable>
            </Field>
            {error ? (
              <AppText weight="medium" accessibilityRole="alert" style={styles.error}>
                {error}
              </AppText>
            ) : null}
            <Button
              label={busy ? t('Logging in…') : t('Login')}
              disabled={!ready}
              onPress={submit}
              style={styles.button}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 20, paddingHorizontal: spacing.page, paddingBottom: 20, gap: 13 },
  pressed: { opacity: 0.6 },
  title: { fontSize: 18, lineHeight: 25, color: colors.textGreen },
  text: { marginTop: 1, fontSize: 11.8, lineHeight: 17, color: colors.textMuted },

  notice: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.panel,
    backgroundColor: colors.mint,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 15.6, color: colors.textGreen },

  card: { padding: 13, gap: 12 },
  label: { marginBottom: 4, fontSize: 11.2, lineHeight: 16, color: colors.textGreen },
  field: {
    minHeight: 36,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 0.8,
    borderColor: colors.sage,
    borderRadius: radii.field,
    backgroundColor: colors.creamEdge,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 34,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 12.6,
    color: colors.text,
    includeFontPadding: false,
  },
  show: { fontSize: 11, lineHeight: 16, color: colors.textGreen },
  button: { minHeight: 39, borderRadius: radii.pill },
  error: { fontSize: 11, lineHeight: 15.6, color: colors.dangerText },
});
