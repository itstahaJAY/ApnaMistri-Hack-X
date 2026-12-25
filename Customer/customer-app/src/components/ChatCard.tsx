import type { ReactElement, ReactNode } from 'react';
import { View } from 'react-native';

import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { MdIcon, type IconName } from './MdIcon';

type Props = {
  icon: IconName | ReactElement;
  title: string;
  iconColor?: string;
  /** Right side of the title, e.g. a countdown. */
  right?: ReactNode;
  children?: ReactNode;
};

/** Gold-outlined card in a chat that tells the customer what is needed now. */
export function ChatCard({ icon, title, iconColor = colors.avatarRing, right, children }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        {typeof icon === 'string' ? <MdIcon name={icon} size={17} color={iconColor} /> : icon}
        <AppText weight="semibold" style={styles.title}>
          {title}
        </AppText>
        {right}
      </View>
      {children}
    </View>
  );
}

/** Text styles for the content of a `ChatCard`. */
export const chatCardText = createStyles({
  text: { marginTop: 4, fontSize: 10.6, lineHeight: 14.8, color: colors.textMuted },
  strong: { marginTop: 6, fontSize: 13.4, lineHeight: 18, color: colors.textGreen },
  warning: { marginTop: 4, fontSize: 10.6, lineHeight: 14.8, color: colors.dangerText },
});

const styles = createStyles({
  card: {
    padding: 11,
    borderWidth: 1,
    borderColor: colors.goldLine,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontSize: 12, lineHeight: 16.4, color: colors.textGreen },
});
