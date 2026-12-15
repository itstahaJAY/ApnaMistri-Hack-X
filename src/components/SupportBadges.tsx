import { View, type StyleProp, type ViewStyle } from 'react-native';

import { t } from '../i18n';
import { colors, createStyles, radii, scale } from '../theme';
import { AppText } from './AppText';
import { LogoIcon } from './icons';
import { ShieldIcon } from './workerIcons';

/** Apna Mistri's own photo in a chat: the logo on green. `size` is in mockup units. */
export function AdminAvatar({ size, style }: { size: number; style?: StyleProp<ViewStyle> }) {
  const side = scale(size);
  return (
    <View style={[styles.avatar, { width: side, height: side, borderRadius: side / 2 }, style]}>
      <LogoIcon size={size * 0.6} />
    </View>
  );
}

/** Marks a chat or notification as official, where a job has its booking type. */
export function AdminSupportTag({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View
      accessible
      accessibilityLabel={t('Official Apna Mistri support')}
      style={[styles.tag, style]}
    >
      <ShieldIcon size={7} color={colors.creamText} />
      <AppText
        weight="semibold"
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
        style={styles.tagLabel}
      >
        {t('Official')}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLine,
    backgroundColor: colors.green,
  },
  tag: {
    flexShrink: 0,
    paddingVertical: 1,
    paddingHorizontal: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.4,
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: radii.pill,
    backgroundColor: colors.green,
  },
  tagLabel: { fontSize: 8.6, lineHeight: 11.8, color: colors.creamText },
});
