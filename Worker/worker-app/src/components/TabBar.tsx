import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles } from '../theme';
import type { MainTab } from './BottomTabBar';
import { AppText } from './AppText';
import { CalendarSolidIcon, HomeIcon, ProfileIcon } from './icons';
import { HomeSolidIcon, ProfileSolidIcon } from './workerIcons';

export type AppTab = MainTab;

type Tab = { key: AppTab; label: string; icon: (selected: boolean) => ReactNode };

const home: Tab = {
  key: 'home',
  label: 'Home',
  icon: (selected) => (selected ? <HomeSolidIcon size={18.4} /> : <HomeIcon size={18.4} />),
};
const profile: Tab = {
  key: 'profile',
  label: 'Profile',
  icon: (selected) => (selected ? <ProfileSolidIcon size={15.4} /> : <ProfileIcon size={15.2} />),
};
const tint = (selected: boolean) => (selected ? colors.green : colors.iconGrey);

const TABS: readonly Tab[] = [
  home,
  {
    key: 'requests',
    label: 'Requests',
    icon: (on) => <CalendarSolidIcon size={17.2} color={tint(on)} />,
  },
  profile,
];

type Props = {
  active: AppTab;
  requestCount?: number;
  onTabPress: (tab: AppTab) => void;
};

/** Clearance under the tabs when the device reports no bottom inset. */
const MIN_BOTTOM = 8;

/** Short bar of the request and notification screens; the main tabs use `BottomTabBar`. */
export function TabBar({ active, requestCount = 0, onTabPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, MIN_BOTTOM) }]}
    >
      {TABS.map(({ key, label, icon }) => {
        const selected = key === active;
        const count = key === 'requests' ? requestCount : 0;
        // Requests stays lit while one is waiting for an answer.
        const lit = selected || count > 0;
        return (
          <Pressable
            key={key}
            onPress={() => onTabPress(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={
              count > 0 ? t('{label}, {count} new', { label: t(label), count }) : t(label)
            }
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View style={styles.icon}>
              {icon(lit)}
              {count > 0 ? (
                <View style={[styles.badge, selected && styles.badgeSelected]}>
                  <AppText weight="medium" maxFontSizeMultiplier={1} style={styles.badgeLabel}>
                    {count}
                  </AppText>
                </View>
              ) : null}
            </View>
            <AppText
              weight={lit ? 'medium' : 'regular'}
              numberOfLines={1}
              style={[styles.label, lit && styles.labelLit]}
            >
              {t(label)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = createStyles({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
  tab: { flex: 1, alignItems: 'center', paddingTop: 9.2 },
  icon: { height: 20, justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -3.6,
    right: -8,
    minWidth: 14.4,
    height: 14.4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.cream,
    borderRadius: 7.2,
    backgroundColor: colors.gold,
  },
  badgeSelected: { backgroundColor: colors.green },
  badgeLabel: { fontSize: 9, lineHeight: 12, color: colors.white },
  label: { marginTop: 2.8, fontSize: 10.4, lineHeight: 13.2, color: colors.textMuted },
  labelLit: { color: colors.textGreen },
  pressed: { opacity: 0.6 },
});
