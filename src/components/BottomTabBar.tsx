import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { CountBadge } from './CountBadge';
import { MdIcon, type IconName } from './MdIcon';

export type MainTab = 'home' | 'bookings' | 'messages' | 'profile';

type Props = {
  active: MainTab;
  /** Chats with something new, counted on the Messages tab. */
  unreadChats: number;
  onTabPress: (tab: MainTab) => void;
};

const TABS: readonly { key: MainTab; label: string; icon: IconName; activeIcon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  {
    key: 'bookings',
    label: 'Bookings',
    icon: 'calendar-month-outline',
    activeIcon: 'calendar-month',
  },
  { key: 'messages', label: 'Messages', icon: 'message-text-outline', activeIcon: 'message-text' },
  { key: 'profile', label: 'Profile', icon: 'account-outline', activeIcon: 'account' },
];

/** Clearance under the tabs when the device reports no bottom inset. */
const MIN_BOTTOM = 8;

export function BottomTabBar({ active, unreadChats, onTabPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, MIN_BOTTOM) }]}
    >
      {TABS.map(({ key, label, icon, activeIcon }) => {
        const selected = key === active;
        const count = key === 'messages' ? unreadChats : 0;
        return (
          <Pressable
            key={key}
            onPress={() => onTabPress(key)}
            accessibilityRole="tab"
            accessibilityLabel={
              count > 0 ? t('{label}, {count} unread', { label: t(label), count }) : t(label)
            }
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View>
              <MdIcon
                name={selected ? activeIcon : icon}
                size={20}
                color={selected ? colors.green : colors.iconGrey}
              />
              <CountBadge count={count} style={styles.badge} />
            </View>
            <AppText
              weight={selected ? 'bold' : 'medium'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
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
    paddingHorizontal: 5,
    flexDirection: 'row',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.cream,
    boxShadow: '0px -2px 6px rgba(120, 95, 45, 0.2)',
  },
  tab: { flex: 1, paddingTop: 8, alignItems: 'center' },
  badge: { position: 'absolute', top: -4, right: -6 },
  label: { marginTop: 1.6, fontSize: 9.2, lineHeight: 13, color: colors.textMuted },
  labelActive: { color: colors.textGreen },
  underline: { width: 38, height: 2.6, marginTop: 1.6, borderRadius: 1.3 },
  underlineActive: { backgroundColor: colors.green },
  pressed: { opacity: 0.6 },
});
