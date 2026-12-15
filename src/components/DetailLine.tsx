import { Text, View } from 'react-native';

import { colors, createStyles, fonts } from '../theme';
import { AppText } from './AppText';
import { MdIcon, type IconName } from './MdIcon';

type Props = { icon: IconName; text: string; label?: string; light?: boolean; strong?: boolean };

/** Icon and text, e.g. the time of a booking. `light` is for a green background. */
export function DetailLine({ icon, text, label, light = false, strong = false }: Props) {
  return (
    <View style={styles.line}>
      <MdIcon
        name={icon}
        size={14}
        color={light ? colors.headerSubtitle : colors.avatarRing}
        style={styles.icon}
      />
      <AppText
        weight={strong ? 'semibold' : 'regular'}
        style={[styles.text, light && styles.light]}
      >
        {label ? <Text style={styles.label}>{label}: </Text> : null}
        {text}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  line: { marginTop: 4, flexDirection: 'row', alignItems: 'flex-start' },
  icon: { marginTop: 0.6, marginRight: 7 },
  text: { flex: 1, fontSize: 10.8, lineHeight: 15.2 },
  light: { color: colors.creamText },
  label: { fontFamily: fonts.semibold },
});
