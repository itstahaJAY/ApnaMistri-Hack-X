import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { CountBadge } from './CountBadge';
import { FlagBackdrop } from './FlagBackdrop';
import { LogoIcon } from './icons';
import { MdIcon } from './MdIcon';

type Props = { notificationCount?: number; onNotificationsPress?: () => void };

/** Light header with the app's logo, name and tagline. */
export function BrandHeader({ notificationCount = 0, onNotificationsPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <FlagBackdrop />
      <View style={styles.row}>
        <LogoIcon size={52} color={colors.green} />
        <AppText weight="bold" maxFontSizeMultiplier={1} style={styles.name}>
          {t('Apna\nMistri')}
        </AppText>
        {onNotificationsPress ? (
          <Pressable
            onPress={onNotificationsPress}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('Notifications, {notificationCount} unread', {
              notificationCount,
            })}
            style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
          >
            <MdIcon name="bell-outline" size={23} color={colors.creamText} />
            <CountBadge count={notificationCount} style={styles.bellBadge} />
          </Pressable>
        ) : null}
      </View>
      <AppText weight="medium" style={styles.tagline}>
        {t('Find skilled workers near you')}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  header: { paddingHorizontal: 20, paddingBottom: 9 },
  row: { marginTop: 5, flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, marginLeft: 8, fontSize: 23, lineHeight: 23, color: colors.green },
  bell: { alignSelf: 'flex-start', marginTop: 6 },
  bellBadge: { position: 'absolute', top: -3, right: -3 },
  tagline: { marginTop: 3, marginLeft: 3, fontSize: 10.8, lineHeight: 15 },
  pressed: { opacity: 0.6 },
});
