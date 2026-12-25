import { useState, type ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { t } from '../i18n';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { OptionSheet } from './OptionSheet';
import { ChevronDownIcon } from './workerIcons';

type Props<T extends string> = {
  /** Names the field for screen readers and titles the list of options. */
  title: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  icon?: ReactNode;
  large?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function SelectField<T extends string>({
  title,
  value,
  options,
  onChange,
  icon,
  large = false,
  style,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={large ? 0 : { top: 3, bottom: 3 }}
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${t(value)}`}
        accessibilityHint={t('Opens a list of options')}
        style={({ pressed }) => [
          styles.field,
          large && styles.large,
          pressed && styles.pressed,
          style,
        ]}
      >
        {icon}
        <AppText numberOfLines={2} style={[styles.value, large && styles.valueLarge]}>
          {t(value)}
        </AppText>
        <ChevronDownIcon size={large ? 11.4 : 8.8} />
      </Pressable>
      <OptionSheet
        visible={open}
        title={title}
        options={options}
        selected={value}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

const styles = createStyles({
  field: {
    minHeight: 22.8,
    paddingLeft: 7,
    paddingRight: 7.6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.field,
    backgroundColor: colors.creamEdge,
  },
  large: {
    minHeight: 50.6,
    paddingLeft: 12.4,
    paddingRight: 14.6,
    gap: 8.8,
    borderColor: colors.goldLine,
    borderRadius: 7.5,
  },
  value: { flexGrow: 1, flexShrink: 1, fontSize: 11.7, lineHeight: 16 },
  valueLarge: { fontSize: 14.6, lineHeight: 20 },
  pressed: { opacity: 0.65 },
});
