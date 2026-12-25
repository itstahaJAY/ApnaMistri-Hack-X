import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { MicIcon, PhoneIcon, SpeakerIcon } from '../components/workerIcons';
import type { CallStatus } from '../state/useCall';
import { colors, createStyles, scale } from '../theme';
import { formatTimer } from '../utils/format';

type Props = {
  /** The other person: a customer in the Worker app, a worker in the Customer app. */
  name: string;
  avatar: ImageSourcePropType;
  status: CallStatus;
  /** Counted from the moment the call is connected. */
  seconds: number;
  muted: boolean;
  speakerOn: boolean;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  /** Answers an incoming call. Only used while it rings. */
  onAnswer: () => void;
  /** Ends the call, or declines it while it rings. */
  onEnd: () => void;
};

const STATUS_TEXT = {
  ringing: 'Incoming call',
  calling: 'Calling…',
  connecting: 'Connecting…',
};

/** 65 -> "01:05", with hours only when they are needed. */
const formatCall = (seconds: number) => formatTimer(seconds).replace(/^00:/, '');

/** Ring that spreads out from the photo until the call is connected. */
function RingingPulse() {
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: false }),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <Animated.View
      style={[
        styles.pulse,
        {
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
        },
      ]}
    />
  );
}

type ToggleProps = {
  label: string;
  /** Read out by screen readers together with on or off. */
  name: string;
  on: boolean;
  icon: ReactNode;
  onPress: () => void;
};

function Toggle({ label, name, on, icon, onPress }: ToggleProps) {
  return (
    <View style={styles.control}>
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="switch"
        accessibilityLabel={name}
        accessibilityState={{ checked: on }}
        style={({ pressed }) => [styles.toggle, on && styles.toggleOn, pressed && styles.pressed]}
      >
        {icon}
      </Pressable>
      <AppText weight="medium" accessible={false} style={styles.controlLabel}>
        {label}
      </AppText>
    </View>
  );
}

type CallButtonProps = { label: string; name: string; answer?: boolean; onPress: () => void };

/** Green to answer, red to decline or end. */
function CallButton({ label, name, answer = false, onPress }: CallButtonProps) {
  return (
    <View style={styles.control}>
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={name}
        style={({ pressed }) => [styles.end, answer && styles.answer, pressed && styles.pressed]}
      >
        <View style={!answer && styles.hangUp}>
          <PhoneIcon size={24} color={colors.white} />
        </View>
      </Pressable>
      <AppText weight="medium" accessible={false} style={styles.controlLabel}>
        {label}
      </AppText>
    </View>
  );
}

/** Full-screen voice call, incoming or outgoing. Shared by the Worker and Customer apps. */
export function CallScreen({
  name,
  avatar,
  status,
  seconds,
  muted,
  speakerOn,
  onToggleMute,
  onToggleSpeaker,
  onAnswer,
  onEnd,
}: Props) {
  const insets = useSafeAreaInsets();
  const connected = status === 'connected';
  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, scale(16)) },
      ]}
    >
      <Image
        source={require('../../assets/worker/header-texture.jpg')}
        style={styles.texture}
        resizeMode="cover"
        accessible={false}
      />

      <View style={styles.person}>
        <View style={styles.photo}>
          {connected ? null : <RingingPulse />}
          <Image source={avatar} style={styles.avatar} accessible={false} />
        </View>
        <AppText weight="bold" accessibilityRole="header" numberOfLines={2} style={styles.name}>
          {name}
        </AppText>
        <AppText
          weight="medium"
          accessibilityLiveRegion={connected ? 'none' : 'polite'}
          style={[styles.status, connected && styles.duration]}
        >
          {status === 'connected' ? formatCall(seconds) : t(STATUS_TEXT[status])}
        </AppText>
      </View>

      {status === 'ringing' ? (
        <View style={styles.controls}>
          <CallButton
            label={t('Decline')}
            name={t('Decline call from {name}', { name })}
            onPress={onEnd}
          />
          <CallButton
            answer
            label={t('Answer')}
            name={t('Answer call from {name}', { name })}
            onPress={onAnswer}
          />
        </View>
      ) : (
        <View style={styles.controls}>
          <Toggle
            label={muted ? t('Unmute') : t('Mute')}
            name={t('Mute microphone')}
            on={muted}
            icon={<MicIcon size={20} off={muted} color={muted ? colors.green : colors.creamText} />}
            onPress={onToggleMute}
          />
          <CallButton label={t('End Call')} name={t('End call')} onPress={onEnd} />
          <Toggle
            label={t('Speaker')}
            name={t('Speaker')}
            on={speakerOn}
            icon={<SpeakerIcon size={22} color={speakerOn ? colors.green : colors.creamText} />}
            onPress={onToggleSpeaker}
          />
        </View>
      )}
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.green, overflow: 'hidden' },
  texture: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.6 },

  person: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  photo: { width: 120, height: 120 },
  avatar: {
    width: 120,
    height: 120,
    borderWidth: 2.4,
    borderColor: colors.goldLine,
    borderRadius: 60,
  },
  pulse: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderWidth: 2,
    borderColor: colors.goldSoft,
    borderRadius: 60,
  },
  name: {
    marginTop: 22,
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
    color: colors.white,
  },
  status: { marginTop: 4, fontSize: 13, lineHeight: 19, color: colors.headerSubtitle },
  duration: { fontSize: 15, color: colors.windowGold, fontVariant: ['tabular-nums'] },

  controls: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
  },
  control: { width: 84, alignItems: 'center', gap: 8 },
  controlLabel: { fontSize: 10.8, lineHeight: 15, color: colors.creamText },
  toggle: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 26,
    backgroundColor: colors.greenLine,
  },
  toggleOn: { borderColor: colors.creamEdge, backgroundColor: colors.creamEdge },
  end: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: colors.danger,
    boxShadow: '0px 3px 10px rgba(0, 0, 0, 0.35)',
  },
  answer: { backgroundColor: colors.answer },
  hangUp: { transform: [{ rotate: '135deg' }] },
  pressed: { opacity: 0.7 },
});
