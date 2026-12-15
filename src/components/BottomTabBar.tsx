import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { CountBadge } from './CountBadge';
import { BellIcon, CalendarSolidIcon, ChatsIcon, HomeIcon, ProfileIcon } from './icons';

export type MainTab = 'home' | 'bookings' | 'requests' | 'chats' | 'profile';

type Props = {
  active: MainTab;
  requestCount: number;
  onTabPress?: (tab: MainTab) => void;
};

const TABS: readonly { key: MainTab; label: string; icon: (color: string) => ReactNode }[] = [
  { key: 'home', label: 'Home', icon: (color) => <HomeIcon size={20.3} color={color} /> },
  {
    key: 'bookings',
    label: 'Bookings',
    icon: (color) => <CalendarSolidIcon size={16.6} color={color} />,
  },
  { key: 'requests', label: 'Requests', icon: (color) => <BellIcon size={16.1} color={color} /> },
  { key: 'chats', label: 'Chats', icon: (color) => <ChatsIcon size={17.2} color={color} /> },
  { key: 'profile', label: 'Profile', icon: (color) => <ProfileIcon size={15.9} color={color} /> },
];

/** Clearance under the tabs when the device reports no bottom inset. */
const MIN_BOTTOM = 8;

export function BottomTabBar({ active, requestCount, onTabPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, MIN_BOTTOM) }]}
    >
      {TABS.map(({ key, label, icon }) => {
        const selected = key === active;
        const badge = key === 'requests' ? requestCount : 0;
        return (
          <Pressable
            key={key}
            onPress={() => onTabPress?.(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={
              badge > 0 ? t('{label}, {badge} new', { label: t(label), badge }) : t(label)
            }
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View style={styles.icon}>
              {icon(selected ? colors.green : colors.iconGrey)}
              <CountBadge count={badge} style={styles.badge} />
            </View>
            <AppText
              weight={selected ? 'bold' : 'medium'}
              numberOfLines={1}
              style={[styles.label, selected && styles.labelActive]}
            >
              {t(label)}
            </AppText>
            <View style={[styles.underline, selected && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = createStyles({
  bar: {
    flexDirection: 'row',
    paddingHorizontal: 8.3,
    borderTopWidth: 0.5,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
    boxShadow: '0px -1px 3px rgba(120, 95, 45, 0.14)',
  },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8.8 },
  icon: { height: 20, justifyContent: 'center' },
  badge: { position: 'absolute', top: -3, right: -10.3 },
  label: { marginTop: 2.6, fontSize: 9.05, lineHeight: 13 },
  labelActive: { color: colors.textGreen },
  underline: { width: 45.6, height: 2.8, marginTop: 1.4, borderRadius: 1.4 },
  underlineActive: { backgroundColor: colors.green },
  pressed: { opacity: 0.6 },
});
