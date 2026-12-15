import { Pressable, View } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { MdIcon, type IconName } from './MdIcon';

type Props = {
  icon: IconName;
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress: () => void;
};

/** One choice in a list or sheet. The selected one is green. */
export function ChoiceRow({ icon, title, subtitle, selected = false, onPress }: Props) {
  const tint = selected ? colors.creamText : colors.green;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
    >
      <MdIcon name={icon} size={20} color={tint} />
      <View style={styles.texts}>
        <AppText weight="semibold" style={[styles.title, selected && styles.titleSelected]}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText style={[styles.subtitle, selected && styles.subtitleSelected]}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <MdIcon name={selected ? 'check' : 'chevron-right'} size={17} color={tint} />
    </Pressable>
  );
}

const styles = createStyles({
  row: {
    minHeight: 43,
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 11,
    backgroundColor: colors.creamEdge,
  },
  selected: { borderColor: colors.green, backgroundColor: colors.green },
  texts: { flex: 1 },
  title: { fontSize: 12, lineHeight: 16.4, color: colors.textGreen },
  titleSelected: { color: colors.creamText },
  subtitle: { fontSize: 9.8, lineHeight: 13.6, color: colors.textMuted },
  subtitleSelected: { color: colors.headerSubtitle },
  pressed: { opacity: 0.7 },
});
