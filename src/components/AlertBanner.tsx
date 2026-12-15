import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppNotification, NotificationLine } from '../data/notifications';
import { colors, createStyles, scale, spacing } from '../theme';
import { AppText } from './AppText';
import { BookingTypeTag } from './BookingTypeTag';
import { Card } from './Card';
import { IconCircle } from './IconCircle';
import { NotificationIcon } from './NotificationIcon';
import { AdminSupportTag } from './SupportBadges';
import { withDots } from './dots';
import { ChevronRightIcon } from './workerIcons';

const VISIBLE_MS = 5000;
const SLIDE_MS = 220;
/** Far enough up to be off the screen, below any status bar. */
const HIDDEN_Y = -scale(150);
/** An upward swipe this long, or this fast, dismisses the banner. */
const SWIPE_DISTANCE = 24;
const SWIPE_SPEED = 0.4;

const plain = ({ text }: NotificationLine) =>
  typeof text === 'string' ? text : text.map((part) => part.text).join('');

type Props = {
  alert: AppNotification;
  onOpen: (alert: AppNotification) => void;
  onDismiss: () => void;
};

/**
 * Slides down over any screen when something happens, and leaves by itself. Give it
 * the alert's id as `key`, so that a newer alert starts over.
 */
export function AlertBanner({ alert, onOpen, onDismiss }: Props) {
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(HIDDEN_Y));
  /** The banner stays while a finger is on it. */
  const [held, setHeld] = useState(false);

  const slideTo = useCallback(
    (toValue: number, onEnd?: () => void) =>
      Animated.timing(y, { toValue, duration: SLIDE_MS, useNativeDriver: true }).start(
        ({ finished }) => {
          if (finished) onEnd?.();
        },
      ),
    [y],
  );

  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dx, dy }) => dy < -4 && Math.abs(dy) > Math.abs(dx),
      onPanResponderGrant: () => setHeld(true),
      onPanResponderMove: (_, { dy }) => y.setValue(Math.min(dy, 0)),
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy < -SWIPE_DISTANCE || vy < -SWIPE_SPEED) {
          slideTo(HIDDEN_Y, onDismiss);
          return;
        }
        slideTo(0);
        setHeld(false);
      },
      onPanResponderTerminate: () => {
        slideTo(0);
        setHeld(false);
      },
    }),
  );

  const [first, ...others] = alert.lines;
  const last = others.at(-1);
  const spoken = `${alert.title}. ${plain(first)}`;

  useEffect(() => {
    slideTo(0);
    AccessibilityInfo.announceForAccessibility(spoken);
  }, [slideTo, spoken]);

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => slideTo(HIDDEN_Y, onDismiss), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [held, onDismiss, slideTo]);

  return (
    <Animated.View
      {...swipe.panHandlers}
      style={[styles.banner, { top: insets.top + scale(4), transform: [{ translateY: y }] }]}
    >
      <Pressable
        onPress={() => onOpen(alert)}
        accessibilityRole="button"
        accessibilityLabel={`${spoken} ${alert.action}`}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card highlighted style={styles.card}>
          <IconCircle>
            <NotificationIcon kind={alert.kind} />
          </IconCircle>
          <View style={styles.body}>
            <AppText weight="semibold" numberOfLines={2} style={styles.title}>
              {alert.title}
            </AppText>
            <AppText numberOfLines={2} style={styles.text}>
              {withDots(plain(first))}
            </AppText>
            <View style={styles.about}>
              {alert.bookingType ? (
                <BookingTypeTag type={alert.bookingType} style={styles.tag} />
              ) : (
                <AdminSupportTag style={styles.tag} />
              )}
              {last ? (
                <AppText numberOfLines={1} style={[styles.text, styles.muted]}>
                  {withDots(plain(last))}
                </AppText>
              ) : null}
            </View>
          </View>
          <ChevronRightIcon size={6} />
        </Card>
      </Pressable>
    </Animated.View>
  );
}

const styles = createStyles({
  banner: { position: 'absolute', left: spacing.gutter, right: spacing.gutter },
  pressed: { opacity: 0.85 },
  card: {
    paddingVertical: 8.4,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8.8,
    backgroundColor: colors.creamEdge,
    boxShadow: '0px 4px 14px rgba(20, 26, 18, 0.34)',
  },
  body: { flex: 1 },
  title: { fontSize: 11.4, lineHeight: 15 },
  text: { flexShrink: 1, fontSize: 9.8, lineHeight: 14 },
  about: { marginTop: 2.4, flexDirection: 'row', alignItems: 'center', gap: 5.4 },
  tag: { alignSelf: 'center' },
  muted: { color: colors.textMuted },
});
