import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, spacing } from '../theme';
import { AppText } from './AppText';
import { CountBadge } from './CountBadge';
import { HeaderBellIcon, LogoIcon } from './icons';

type Props = {
  title: string;
  subtitle: string;
  notificationCount: number;
  onNotificationsPress?: () => void;
};

export function ScreenHeader({ title, subtitle, notificationCount, onNotificationsPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      <Image
        source={require('../../assets/bookings/header-bg.jpg')}
        style={styles.background}
        resizeMode="cover"
        accessible={false}
      />
      <View style={styles.titleRow}>
        <LogoIcon size={34.6} />
        <AppText weight="bold" accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
        <Pressable
          onPress={onNotificationsPress}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('Notifications, {notificationCount} unread', { notificationCount })}
          style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
        >
          <HeaderBellIcon size={19.6} />
          <CountBadge count={notificationCount} style={styles.bellBadge} />
        </Pressable>
      </View>
      <View style={styles.line} />
      <AppText style={styles.subtitle}>{subtitle}</AppText>
    </View>
  );
}

const styles = createStyles({
  header: {
    paddingHorizontal: spacing.header,
    paddingBottom: 10.8,
    backgroundColor: colors.green,
    overflow: 'hidden',
  },
  // Anchored bottom-right so the crescent keeps its place when the inset grows.
  background: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    height: '100%',
    width: 'auto',
    minWidth: '100%',
    aspectRatio: 1512 / 416,
  },
  titleRow: { height: 39.4, flexDirection: 'row', alignItems: 'center' },
  title: {
    flex: 1,
    marginLeft: 8,
    fontSize: 23.4,
    lineHeight: 30,
    color: colors.creamText,
  },
  bell: { marginRight: 1 },
  bellBadge: { position: 'absolute', top: -4.4, right: -4.2 },
  line: { height: 1, marginTop: 3, backgroundColor: colors.headerLine },
  subtitle: {
    marginTop: 4.1,
    fontSize: 9.95,
    lineHeight: 14,
    color: colors.headerSubtitle,
  },
  pressed: { opacity: 0.6 },
});
