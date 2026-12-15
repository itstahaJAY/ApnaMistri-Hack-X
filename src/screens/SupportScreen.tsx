import { useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconCircle } from '../components/IconCircle';
import { ScreenBackground } from '../components/ScreenBackground';
import { TitleHeader } from '../components/TitleHeader';
import { CoinsIcon, InfoIcon, MessageIcon, ProfileIcon } from '../components/icons';
import { DeviceIcon, MoreIcon, ShieldIcon, WrenchIcon } from '../components/workerIcons';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_DETAILS_LIMIT,
  type SupportCategory,
  type SupportQueryDraft,
} from '../data/support';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';

type Props = {
  /** Categories that already have a query: each one can only be used once. */
  raised: SupportCategory[];
  /** The query is on its way: the form is locked. */
  sending: boolean;
  onBack: () => void;
  onSubmit: (query: SupportQueryDraft) => void;
};

const ICONS: Record<SupportCategory, ReactNode> = {
  'Job-related issues': <WrenchIcon size={14} />,
  'Price & payment': <CoinsIcon size={15} color={colors.textGreen} />,
  'Account & profile': <ProfileIcon size={12.4} color={colors.textGreen} />,
  'Worker-related issues': <MessageIcon size={14} />,
  'Safety & security': <ShieldIcon size={12.6} />,
  'App & technical issues': <DeviceIcon size={9.6} />,
  Other: <MoreIcon size={13} />,
};

/** The customer picks what the problem is about and sends it to Admin. */
export function SupportScreen({ raised, sending, onBack, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<SupportCategory | null>(null);
  const [details, setDetails] = useState('');
  // While sending, the query being sent is the one in this category.
  const alreadyRaised = !sending && category !== null && raised.includes(category);
  const scroll = useRef<ScrollViewInstance>(null);
  const typing = useRef(false);

  // The field is the last thing on the page, so the end stays above the keyboard.
  const keepFieldVisible = () => {
    if (typing.current) scroll.current?.scrollToEnd({ animated: true });
  };

  return (
    <View style={styles.screen}>
      <TitleHeader title={t('How can we help?')} onBack={onBack} />
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView
          ref={scroll}
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onLayout={keepFieldVisible}
          onContentSizeChange={keepFieldVisible}
        >
          <AppText weight="semibold" accessibilityRole="header" style={styles.label}>
            {t('What is the issue about?')}
          </AppText>
          <Card accessibilityRole="radiogroup" style={styles.options}>
            {SUPPORT_CATEGORIES.map((option, index) => {
              const selected = option === category;
              return (
                <Pressable
                  key={option}
                  disabled={sending}
                  onPress={() => setCategory(option)}
                  accessibilityRole="radio"
                  accessibilityLabel={t(option)}
                  accessibilityState={{ checked: selected, disabled: sending }}
                  style={({ pressed }) => [
                    styles.option,
                    index > 0 && styles.divided,
                    selected && styles.selected,
                    pressed && styles.pressed,
                  ]}
                >
                  <IconCircle>{ICONS[option]}</IconCircle>
                  <AppText weight={selected ? 'semibold' : 'medium'} style={styles.optionLabel}>
                    {t(option)}
                  </AppText>
                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected ? <View style={styles.radioDot} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </Card>

          <AppText weight="semibold" style={[styles.label, styles.detailsLabel]}>
            {t('Additional details (optional)')}
          </AppText>
          <TextInput
            multiline
            value={details}
            onChangeText={setDetails}
            onFocus={() => {
              typing.current = true;
            }}
            onBlur={() => {
              typing.current = false;
            }}
            editable={!sending}
            maxLength={SUPPORT_DETAILS_LIMIT}
            placeholder={t('Tell us what happened')}
            placeholderTextColor={colors.iconGrey}
            accessibilityLabel={t('Additional details, optional')}
            maxFontSizeMultiplier={1.3}
            style={styles.input}
          />
          <AppText style={styles.counter}>
            {details.length} / {SUPPORT_DETAILS_LIMIT}
          </AppText>
        </ScrollView>

        <View style={[styles.submitBar, { paddingBottom: Math.max(insets.bottom, scale(8.4)) }]}>
          {alreadyRaised ? (
            <View accessible accessibilityRole="alert" style={styles.notice}>
              <InfoIcon size={13} color={colors.brown} />
              <AppText style={styles.noticeText}>
                {t(
                  'You have already raised a query about “{category}”. Please choose another category.',
                  { category: t(category) },
                )}
              </AppText>
            </View>
          ) : null}
          <Button
            label={sending ? t('Sending…') : t('Raise a Query')}
            style={styles.button}
            disabled={sending || category === null || alreadyRaised}
            accessibilityHint={
              category === null ? t('Choose what the issue is about first') : undefined
            }
            onPress={() => {
              if (category) onSubmit({ category, details });
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 13, paddingHorizontal: spacing.page, paddingBottom: 14 },
  label: { marginBottom: 6, fontSize: 11.9, lineHeight: 16, color: colors.textGreen },

  options: { overflow: 'hidden' },
  option: {
    minHeight: 38,
    paddingVertical: 4,
    paddingHorizontal: 9.4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8.8,
  },
  divided: { borderTopWidth: 0.6, borderTopColor: colors.hairline },
  selected: { backgroundColor: colors.confirmed },
  pressed: { opacity: 0.65 },
  optionLabel: { flex: 1, fontSize: 11.4, lineHeight: 15.4 },
  radio: {
    width: 15,
    height: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: colors.sage,
    borderRadius: 7.5,
    backgroundColor: colors.creamEdge,
  },
  radioSelected: { borderColor: colors.green },
  radioDot: { width: 7.4, height: 7.4, borderRadius: 3.7, backgroundColor: colors.green },

  detailsLabel: { marginTop: 13 },
  input: {
    minHeight: 72,
    paddingTop: 7.4,
    paddingBottom: 7,
    paddingHorizontal: 9.4,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.panel,
    fontFamily: fonts.regular,
    fontSize: 11.4,
    color: colors.text,
    textAlignVertical: 'top',
    includeFontPadding: false,
    backgroundColor: colors.creamEdge,
  },
  counter: {
    marginTop: 3.2,
    fontSize: 9.7,
    lineHeight: 13.4,
    textAlign: 'right',
    color: colors.textMuted,
  },

  notice: {
    marginBottom: 8,
    paddingVertical: 6.4,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7.4,
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: radii.field,
    backgroundColor: colors.goldTint,
  },
  noticeText: { flex: 1, fontSize: 10.4, lineHeight: 14.6, color: colors.brown },
  submitBar: {
    paddingTop: 8,
    paddingHorizontal: spacing.page,
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
  button: { minHeight: 39, borderRadius: radii.pill },
});
