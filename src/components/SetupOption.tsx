import { Pressable, View } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { MdIcon, type IconName } from './MdIcon';

type Props = {
  icon: IconName;
  label: string;
  value: string;
  /** Text beside the arrow, e.g. "Change". */
  action?: string;
  onPress: () => void;
};

/** One choice of the booking form. It opens a sheet. */
export function SetupOption({ icon, label, value, action, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <MdIcon name={icon} size={23} color={colors.green} />
      </View>
      <View style={styles.texts}>
        <AppText style={styles.label}>{label}</AppText>
        <AppText weight="semibold" numberOfLines={2} style={styles.value}>
          {value}
        </AppText>
      </View>
      {action ? (
        <AppText weight="semibold" style={styles.action}>
          {action}
        </AppText>
      ) : null}
      <MdIcon name="chevron-down" size={20} color={colors.green} />
    </Pressable>
  );
}

const styles = createStyles({
  option: {
    minHeight: 58,
    marginBottom: 8,
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 11,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: 18,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: colors.mint,
  },
  texts: { flex: 1, marginHorizontal: 10 },
  label: { fontSize: 10.2, lineHeight: 14, color: colors.textMuted },
  value: { fontSize: 13, lineHeight: 17.4, color: colors.textGreen },
  action: { marginRight: 3, fontSize: 10.6, lineHeight: 14.6, color: colors.textGreen },
  pressed: { opacity: 0.75 },
});
