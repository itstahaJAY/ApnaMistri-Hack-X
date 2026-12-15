import { Modal, Pressable, View } from 'react-native';

import { t } from '../i18n';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** Also called when the customer taps outside the pop-up or presses the phone's back button. */
  onCancel: () => void;
};

/** Pop-up in the middle of the screen that asks before something changes. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.root}>
        <Pressable style={styles.scrim} onPress={onCancel} accessibilityLabel={t('Close')} />
        <View style={styles.dialog}>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
          <AppText style={styles.message}>{message}</AppText>
          <View style={styles.buttons}>
            <Button
              label={t('Cancel')}
              variant="outline"
              onPress={onCancel}
              style={styles.button}
            />
            <Button label={confirmLabel} onPress={onConfirm} style={styles.button} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = createStyles({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  dialog: {
    width: '100%',
    maxWidth: 320,
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: '0px 6px 20px rgba(0, 0, 0, 0.3)',
  },
  title: { fontSize: 15.6, lineHeight: 22, textAlign: 'center', color: colors.textGreen },
  message: {
    marginTop: 5,
    fontSize: 11.8,
    lineHeight: 17,
    textAlign: 'center',
    color: colors.textMuted,
  },
  buttons: { marginTop: 16, flexDirection: 'row', gap: 8 },
  button: { flex: 1 },
});
