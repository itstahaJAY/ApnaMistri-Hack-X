import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, scale } from '../theme';
import { AppText } from './AppText';

type Props = {
  visible: boolean;
  title?: string;
  /** Also called by a tap outside the sheet and the phone's back button. */
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ visible, title, onClose, children }: Props) {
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
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, scale(14)) }]}>
          <View style={styles.handle} />
          {title ? (
            <AppText weight="bold" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
          ) : null}
          <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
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
    maxHeight: '85%',
    paddingTop: 7,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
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
    marginTop: 12,
    marginHorizontal: 16,
    fontSize: 15.4,
    lineHeight: 21,
    color: colors.textGreen,
  },
  content: { paddingTop: 8, paddingHorizontal: 16 },
});
