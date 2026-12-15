import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles } from '../theme';
import { AppText } from './AppText';
import { TickIcon } from './workerIcons';

type Props<T extends string> = {
  visible: boolean;
  title: string;
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
  onClose: () => void;
};

/** Bottom sheet that lists the choices of a select field. */
export function OptionSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: Props<T>) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel={t('Close')} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.handle} />
          <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
          <ScrollView>
            {options.map((option) => (
              <Pressable
                key={option}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: option === selected }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <AppText weight={option === selected ? 'semibold' : 'regular'} style={styles.label}>
                  {t(option)}
                </AppText>
                {option === selected ? <TickIcon size={12} /> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = createStyles({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  sheet: {
    maxHeight: '65%',
    paddingTop: 7,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.cream,
  },
  handle: {
    width: 34,
    height: 4,
    alignSelf: 'center',
    borderRadius: 2,
    backgroundColor: colors.sage,
  },
  title: {
    marginTop: 14,
    marginBottom: 6,
    marginHorizontal: 17.5,
    fontSize: 14.2,
    lineHeight: 20,
    color: colors.textGreen,
  },
  option: {
    minHeight: 46,
    paddingHorizontal: 17.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
  },
  label: { fontSize: 14, lineHeight: 20 },
  pressed: { backgroundColor: colors.parchment },
});
