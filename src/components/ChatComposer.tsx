import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import type { ChatImage } from '../data/job';
import { colors, createStyles, fonts, radii } from '../theme';
import { chooseImage } from '../utils/chooseImage';
import { CameraIcon, SendIcon } from './workerIcons';

type Props = {
  placeholder?: string;
  /** The text is empty when a photo is sent. */
  onSend: (text: string, image?: ChatImage) => void;
};

/** Camera button and message field, pinned to the bottom of a conversation. */
export function ChatComposer({ placeholder = t('Message Customer...'), onSend }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');

  // BACKEND(photos): upload the photo; for now the message keeps its address on this phone.
  const sendPhoto = () => chooseImage((image) => onSend('', image));

  const send = () => {
    const message = text.trim();
    if (!message) return;
    onSend(message);
    setText('');
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 9.8) }]}>
      <Pressable
        onPress={sendPhoto}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('Send a photo')}
        style={({ pressed }) => [styles.camera, pressed && styles.pressed]}
      >
        <CameraIcon size={19} color={colors.iconGrey} />
      </Pressable>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={send}
        submitBehavior="submit"
        placeholder={placeholder}
        placeholderTextColor={colors.iconGrey}
        accessibilityLabel={t('Message')}
        returnKeyType="send"
        maxFontSizeMultiplier={1.3}
        style={styles.input}
      />
      <Pressable
        onPress={send}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('Send message')}
        style={({ pressed }) => [styles.send, pressed && styles.pressed]}
      >
        <SendIcon size={15.2} />
      </Pressable>
    </View>
  );
}

const styles = createStyles({
  bar: {
    paddingTop: 6.4,
    paddingLeft: 17.6,
    paddingRight: 13.2,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 0.7,
    borderColor: colors.hairline,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: colors.cream,
    boxShadow: '0px -1px 4px rgba(120, 95, 45, 0.16)',
  },
  camera: { width: 27.4 },
  input: {
    flex: 1,
    height: 31.6,
    paddingVertical: 0,
    paddingHorizontal: 12.8,
    borderWidth: 0.8,
    borderColor: colors.sage,
    borderRadius: radii.pill,
    backgroundColor: colors.creamEdge,
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.text,
  },
  send: {
    width: 31.6,
    height: 31.6,
    marginLeft: 9,
    paddingLeft: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15.8,
    backgroundColor: colors.green,
  },
  pressed: { opacity: 0.6 },
});
