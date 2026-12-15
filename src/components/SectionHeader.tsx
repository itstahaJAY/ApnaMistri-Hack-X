import { View } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';

/** Section title with a line after it, and an optional note at the end. */
export function SectionHeader({ title, note }: { title: string; note?: string }) {
  return (
    <View style={styles.header}>
      <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      <View style={[styles.line, !note && styles.lineFull]} />
      {note ? <AppText style={styles.note}>{note}</AppText> : null}
    </View>
  );
}

const styles = createStyles({
  header: { minHeight: 16, marginBottom: 8.4, flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 12, lineHeight: 16, color: colors.textGreen },
  line: { flex: 1, height: 0.8, marginHorizontal: 9.8, backgroundColor: colors.hairline },
  lineFull: { marginRight: 0 },
  note: { fontSize: 10.6, lineHeight: 15, color: colors.iconGrey },
});
