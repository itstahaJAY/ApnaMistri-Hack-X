import type { ReactNode } from 'react';
import { View } from 'react-native';

import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  icon: ReactNode;
  title: string;
  text: string;
  action: string;
  onPress: () => void;
  disabled?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  fontSize?: number;
};

/** Gold-outlined card that asks the worker for the next step. */
export function ActionCard({
  icon,
  title,
  text,
  action,
  onPress,
  disabled,
  leading,
  trailing,
  fontSize,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.icon}>{icon}</View>
      <View style={styles.body}>
        <AppText weight="semibold" style={styles.title}>
          {title}
        </AppText>
        <AppText style={styles.text}>{text}</AppText>
      </View>
      <Button
        label={action}
        size="pill"
        fontSize={fontSize}
        onPress={onPress}
        disabled={disabled}
        leading={leading}
        trailing={trailing}
      />
    </View>
  );
}

const styles = createStyles({
  card: {
    minHeight: 42,
    paddingVertical: 3,
    paddingLeft: 11,
    paddingRight: 8.6,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  icon: { width: 21, marginRight: 10.4, alignItems: 'center' },
  body: { flex: 1, marginRight: 8 },
  title: { fontSize: 10.9, lineHeight: 13.6 },
  text: { fontSize: 8.95, lineHeight: 11, color: colors.textMuted },
});
