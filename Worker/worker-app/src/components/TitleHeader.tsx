import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, radii, spacing } from '../theme';
import { AppText } from './AppText';
import { HeaderArt } from './HeaderArt';
import { BackIcon } from './workerIcons';

type Props = { title: string; onBack: () => void; right?: ReactNode };

/** Green header with a back button, a centred title and room for one action. */
export function TitleHeader({ title, onBack, right }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <HeaderArt
        height={200}
        crescent={{ x: -88, y: 5.5, scaleX: 1.2, scaleY: 1.2 }}
        star={{ x: -33.8, y: 6.6, scaleX: 1.11, scaleY: 1.11 }}
      />
      <View style={styles.row}>
        <View style={styles.side}>
          <Pressable
            onPress={onBack}
            hitSlop={18}
            accessibilityRole="button"
            accessibilityLabel={t('Go back')}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <BackIcon size={7.6} />
          </Pressable>
        </View>
        <AppText
          weight="bold"
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={styles.title}
        >
          {title}
        </AppText>
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
  );
}

/** Gold text action, e.g. "Mark all as read". */
export function HeaderLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={14}
      accessibilityRole="button"
      style={({ pressed }) => pressed && styles.pressed}
    >
      <AppText numberOfLines={1} maxFontSizeMultiplier={1.1} weight="medium" style={styles.link}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Gold status pill, e.g. "New request". */
export function HeaderPill({ label }: { label: string }) {
  return (
    <View style={styles.pill}>
      <AppText
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
        weight="medium"
        style={styles.pillLabel}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  header: { backgroundColor: colors.green, overflow: 'hidden' },
  row: {
    height: 48.4,
    marginBottom: 7.8,
    paddingHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: { flexGrow: 1, flexBasis: 0, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  back: { paddingLeft: 4.6, paddingRight: 8 },
  title: { fontSize: 16.8, lineHeight: 24, color: colors.white },
  link: { fontSize: 10, lineHeight: 16, color: colors.windowGold },
  pill: {
    minHeight: 18,
    paddingHorizontal: 6.4,
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.goldSoft,
  },
  pillLabel: { fontSize: 8.9, lineHeight: 14, color: colors.textGreen },
  pressed: { opacity: 0.6 },
});
