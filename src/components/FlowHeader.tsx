import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, spacing } from '../theme';
import { AppText } from './AppText';
import { FlagBackdrop } from './FlagBackdrop';
import { MdIcon } from './MdIcon';

type Props = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  /** An ✕ instead of an arrow, for a screen that ends the flow. */
  closes?: boolean;
};

/** Light header of the booking steps. */
export function FlowHeader({ title, subtitle, onBack, closes = false }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <FlagBackdrop />
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          hitSlop={14}
          accessibilityRole="button"
          accessibilityLabel={closes ? t('Close') : t('Go back')}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <MdIcon
            name={closes ? 'close' : 'chevron-left'}
            size={closes ? 22 : 28}
            color={colors.green}
          />
        </Pressable>
        <View style={styles.titles}>
          <AppText
            weight="bold"
            accessibilityRole="header"
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={styles.title}
          >
            {title}
          </AppText>
          {subtitle ? (
            <AppText numberOfLines={1} style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  header: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  row: {
    minHeight: 54,
    paddingVertical: 6,
    paddingHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
  },
  back: { width: 28, marginLeft: -6, marginRight: 4, alignItems: 'center' },
  titles: { flex: 1 },
  title: { fontSize: 17.4, lineHeight: 23, color: colors.textGreen },
  subtitle: { fontSize: 10.4, lineHeight: 14.6, color: colors.textGreen },
  pressed: { opacity: 0.6 },
});
