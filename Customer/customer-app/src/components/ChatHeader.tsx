import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, fonts } from '../theme';
import { HeaderArt } from './HeaderArt';
import { AdminAvatar } from './SupportBadges';
import { BackIcon } from './workerIcons';

type Props = {
  /** Null for Apna Mistri Admin. */
  avatar: ImageSourcePropType | null;
  onBack: () => void;
  /** Taller header with a bigger photo and rounded bottom corners. */
  large?: boolean;
  right?: ReactNode;
  children: ReactNode;
};

/** Green header of a conversation: back button, photo, details and optional actions. */
export function ChatHeader({ avatar, onBack, large = false, right, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, large && styles.headerLarge, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      {large ? (
        <HeaderArt
          height={228}
          crescent={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
          star={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
        />
      ) : (
        <HeaderArt
          height={144}
          crescent={{ x: 112.7, y: -15.7, scaleX: 0.74, scaleY: 0.82 }}
          star={{ x: 123.1, y: -4.2, scaleX: 0.83, scaleY: 0.83 }}
        />
      )}
      <View style={large ? styles.rowLarge : styles.row}>
        <Pressable
          onPress={onBack}
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel={t('Go back')}
          style={({ pressed }) => [
            large ? styles.backLarge : styles.back,
            pressed && styles.pressed,
          ]}
        >
          <BackIcon size={large ? 8.4 : 10} />
        </Pressable>
        {avatar ? (
          <Image
            source={avatar}
            style={large ? styles.avatarLarge : styles.avatar}
            accessible={false}
          />
        ) : (
          <AdminAvatar size={38.4} />
        )}
        <View style={[styles.details, large && styles.detailsLarge]}>{children}</View>
        {right}
      </View>
    </View>
  );
}

/** Text styles shared by the conversation headers. */
export const chatHeaderText = createStyles({
  name: { fontFamily: fonts.bold, fontSize: 15.3, lineHeight: 18, color: colors.white },
  detail: { flexShrink: 1, fontSize: 10.8, lineHeight: 15, color: colors.headerSubtitle },
});

const styles = createStyles({
  header: { backgroundColor: colors.green, overflow: 'hidden' },
  headerLarge: { borderBottomLeftRadius: 13.5, borderBottomRightRadius: 13.5 },
  row: {
    minHeight: 38.4,
    marginTop: 3,
    marginBottom: 4.4,
    paddingRight: 17.2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLarge: {
    minHeight: 55.6,
    marginTop: 9.1,
    marginBottom: 8.8,
    paddingRight: 17.5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  back: { width: 54.7, paddingLeft: 19.8 },
  backLarge: { width: 41.8, paddingLeft: 19.6 },
  avatar: {
    width: 38.4,
    height: 38.4,
    borderWidth: 0.8,
    borderColor: colors.sage,
    borderRadius: 19.2,
  },
  avatarLarge: { width: 55.6, height: 55.6, borderRadius: 27.8 },
  details: { flex: 1, marginLeft: 12.2, marginRight: 8 },
  detailsLarge: { marginLeft: 8.8, marginRight: 0 },
  pressed: { opacity: 0.6 },
});
