import { Pressable, View } from 'react-native';

import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';

type Props<K extends string> = {
  tabs: readonly { key: K; label: string }[];
  selected: K;
  onSelect: (key: K) => void;
};

export function SegmentedTabs<K extends string>({ tabs, selected, onSelect }: Props<K>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {tabs.map(({ key, label }) => {
        const active = key === selected;
        return (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            hitSlop={{ top: 9, bottom: 9 }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.tab,
              active && styles.tabActive,
              pressed && !active && styles.pressed,
            ]}
          >
            <AppText
              weight={active ? 'medium' : 'regular'}
              numberOfLines={1}
              style={[styles.label, active && styles.labelActive]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = createStyles({
  track: {
    flexDirection: 'row',
    minHeight: 31,
    padding: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.track,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  tabActive: {
    backgroundColor: colors.green,
    boxShadow: '0px 1.5px 3px rgba(70, 60, 25, 0.35)',
  },
  label: { fontSize: 12.1, lineHeight: 17, color: colors.textMuted },
  labelActive: { color: colors.creamText },
  pressed: { opacity: 0.6 },
});
