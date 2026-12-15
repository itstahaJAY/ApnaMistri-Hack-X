import { View } from 'react-native';

import { t } from '../i18n';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { MdIcon, type IconName } from './MdIcon';

type Props = { icon: IconName; title: string; text: string; onBook: () => void };

/** For a list with nothing in it yet. Leads to booking a worker. */
export function EmptyState({ icon, title, text, onBook }: Props) {
  return (
    <View style={styles.empty}>
      <View style={styles.icon}>
        <MdIcon name={icon} size={30} color={colors.green} />
      </View>
      <AppText weight="bold" style={styles.title}>
        {title}
      </AppText>
      <AppText style={styles.text}>{text}</AppText>
      <Button label={t('Book a worker')} onPress={onBook} style={styles.button} />
    </View>
  );
}

const styles = createStyles({
  empty: { marginTop: 46, paddingHorizontal: 26, alignItems: 'center' },
  icon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 29,
    backgroundColor: colors.mint,
  },
  title: { marginTop: 10, fontSize: 14.4, lineHeight: 19.6, color: colors.textGreen },
  text: {
    marginTop: 3,
    fontSize: 11.2,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.textMuted,
  },
  button: { minHeight: 39, marginTop: 14, paddingHorizontal: 26, borderRadius: radii.pill },
});
