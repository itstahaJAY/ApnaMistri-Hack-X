import { Image, Text, View, type ImageSourcePropType } from 'react-native';

import { t } from '../i18n';
import type { ChatImage, ChatMessage } from '../data/job';
import { colors, createStyles, scale } from '../theme';
import { AppText } from './AppText';
import { AdminAvatar } from './SupportBadges';
import { DoubleTickIcon } from './workerIcons';

type Props = {
  message: ChatMessage;
  /** Who the worker is talking to. */
  senderName: string;
  /** Null for Apna Mistri's own logo. */
  avatar: ImageSourcePropType | null;
};

const NBSP = ' ';

/** Longest side of a photo, in mockup units. Very long or wide photos are cropped. */
const PHOTO_SIZE = 158;
const photoStyle = ({ width, height }: ChatImage) => {
  const shape = width > 0 && height > 0 ? Math.min(Math.max(width / height, 0.62), 1.8) : 1;
  const longest = scale(PHOTO_SIZE);
  return { width: shape >= 1 ? longest : longest * shape, aspectRatio: shape };
};

/**
 * One chat message. An invisible copy of the time follows the text, so the last
 * line always leaves room for the real one in the corner.
 */
export function MessageBubble({ message, senderName, avatar }: Props) {
  const { image } = message;
  const mine = message.from === 'worker';
  const reserved = `${NBSP}${NBSP}${message.time.replace(/ /g, NBSP)}${mine ? NBSP.repeat(8) : ''}`;

  return (
    <View style={[styles.row, mine && styles.rowMine]}>
      {mine ? null : avatar ? (
        <Image source={avatar} style={styles.avatar} accessible={false} />
      ) : (
        <AdminAvatar size={27.2} style={styles.adminAvatar} />
      )}
      <View
        accessible
        accessibilityLabel={`${mine ? t('You') : senderName}, ${message.time}: ${image ? t('Photo') : message.text}${message.note ? ` ${message.note}` : ''}`}
        style={[styles.bubble, mine ? styles.mine : styles.theirs, image && styles.photoBubble]}
      >
        {image ? (
          <Image
            source={{ uri: image.uri }}
            style={[styles.photo, photoStyle(image)]}
            accessible={false}
          />
        ) : (
          <AppText style={[styles.text, mine && styles.textMine]}>
            {message.text}
            {message.note ? null : (
              <Text style={[styles.reserved, mine && styles.reservedMine]}> {reserved}</Text>
            )}
          </AppText>
        )}
        {message.note ? (
          <AppText style={[styles.note, mine && styles.noteMine]}>
            {message.note}
            <Text style={[styles.reserved, mine && styles.reservedMine]}> {reserved}</Text>
          </AppText>
        ) : null}
        <View style={[styles.meta, image && styles.photoMeta]}>
          <AppText style={[styles.time, mine && styles.timeMine]}>{message.time}</AppText>
          {mine ? <DoubleTickIcon size={10.8} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: 20 },
  rowMine: { justifyContent: 'flex-end', paddingRight: 0 },
  avatar: {
    width: 27.2,
    height: 27.2,
    marginLeft: -1,
    marginRight: 7.8,
    borderRadius: 13.6,
  },
  adminAvatar: { marginLeft: -1, marginRight: 7.8 },
  bubble: {
    flexShrink: 1,
    minHeight: 27.4,
    paddingTop: 5.2,
    paddingBottom: 5.4,
    justifyContent: 'center',
    paddingLeft: 9.6,
    paddingRight: 9,
    borderRadius: 13.4,
  },
  theirs: {
    borderWidth: 0.7,
    borderColor: colors.hairline,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 2px rgba(120, 95, 45, 0.16)',
  },
  mine: { maxWidth: '74%', borderBottomRightRadius: 2.4, backgroundColor: colors.green },
  photoBubble: { paddingTop: 3, paddingBottom: 3.4, paddingLeft: 3, paddingRight: 3 },
  photo: { borderRadius: 10.6, backgroundColor: colors.track },
  photoMeta: {
    position: 'relative',
    right: 0,
    bottom: 0,
    marginTop: 2.6,
    marginRight: 5,
    alignSelf: 'flex-end',
  },
  text: { fontSize: 11.6, lineHeight: 15 },
  textMine: { color: colors.creamText },
  note: { fontSize: 9.4, lineHeight: 13, color: colors.textMuted },
  noteMine: { color: colors.headerSubtitle },
  // In the bubble's own colour: Android ignores `transparent` on nested text and shows it.
  reserved: { fontSize: 8.1, color: colors.cream },
  reservedMine: { color: colors.green },
  meta: {
    position: 'absolute',
    right: 8.4,
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.2,
  },
  time: { fontSize: 8.1, lineHeight: 11, color: colors.textMuted },
  timeMine: { color: colors.creamText },
});
