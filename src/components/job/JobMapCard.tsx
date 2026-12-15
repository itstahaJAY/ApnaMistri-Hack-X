import { memo, useState } from 'react';
import { Image, Modal, Pressable, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Path } from 'react-native-svg';

import { t } from '../../i18n';
import { DEMO_TRIP_MS, stageIndex, type Job } from '../../data/job';
import { firstName, type Worker } from '../../data/workers';
import { useNow } from '../../state/hooks';
import { colors, createStyles, radii, scale } from '../../theme';
import { AppText } from '../AppText';
import { MdIcon } from '../MdIcon';
import { BusIcon, CloseIcon, ExpandIcon, HomeSolidIcon } from '../workerIcons';
import { BLOCKS, CARD_VIEW, PARKS, ROADS } from './streets';

const DEMO_UPDATE_MS = 500;
/** The worker's marker stops just short of the door, so both stay visible. */
const DEMO_STOP_AT = 0.9;
/** Low strip around the door, for when the trip is over. */
const STRIP_VIEW = { x: 10, y: 150, width: 1948, height: 420 } as const;

type Point = { x: number; y: number };

/** The way to the customer, in map units. The last point is the customer's door. */
const ROUTE: readonly Point[] = [
  { x: 420, y: 467 },
  { x: 900, y: 347 },
  { x: 1194, y: 264 },
  { x: 1222, y: 280 },
  { x: 1298, y: 508 },
  { x: 1324, y: 524 },
  { x: 1440, y: 490 },
  { x: 1547, y: 460 },
];
const HOME = ROUTE[ROUTE.length - 1];
/** The drawn line ends in an arrow this far before the door. */
const LINE_END_GAP = 90;
const ROUTE_WIDTH = 14;

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const ROUTE_LENGTH = ROUTE.slice(1).reduce((sum, point, i) => sum + distance(ROUTE[i], point), 0);
/** Direction arrows, as distances along the route. */
const ARROWS = [550, 975, ROUTE_LENGTH - LINE_END_GAP];

/** The spot `travelled` units along the route, with the leg it is on. */
function locate(travelled: number) {
  let left = travelled;
  for (let leg = 1; leg < ROUTE.length; leg++) {
    const from = ROUTE[leg - 1];
    const to = ROUTE[leg];
    const length = distance(from, to);
    if (left <= length || leg === ROUTE.length - 1) {
      const t = Math.min(left / length, 1);
      return {
        x: from.x + (to.x - from.x) * t,
        y: from.y + (to.y - from.y) * t,
        leg,
        angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
      };
    }
    left -= length;
  }
  return { ...HOME, leg: ROUTE.length - 1, angle: 0 };
}

/** What is left of the route, as an SVG path. */
function remainingRoute(travelled: number) {
  const end = ROUTE_LENGTH - LINE_END_GAP;
  if (travelled >= end) return '';
  const start = locate(travelled);
  const stop = locate(end);
  const points = [start, ...ROUTE.slice(start.leg, stop.leg), stop];
  return `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
}

/**
 * Part of the trip done so far. BACKEND(live-location): the trip is played back over
 * `DEMO_TRIP_MS`. Replace this with the position the worker's phone shares.
 */
function useTripProgress({ stage, departedAt }: Job) {
  const moving = stage === 'departed' && departedAt !== null;
  const now = useNow(moving ? DEMO_UPDATE_MS : null);
  if (!moving) return DEMO_STOP_AT;
  return Math.min(Math.max(now - departedAt, 0) / DEMO_TRIP_MS, 1) * DEMO_STOP_AT;
}

type View2D = { x: number; y: number; width: number; height: number };

/** The streets never change, so they are drawn once and not on every position update. */
const Streets = memo(function Streets({ x, y, width, height }: View2D) {
  return (
    <Svg width="100%" height="100%" viewBox={`${x} ${y} ${width} ${height}`}>
      <Path d={PARKS} fill={colors.mint} />
      <Path d={BLOCKS} fill={colors.mapBlock} />
      <G fill="none" strokeLinejoin="round">
        {ROADS.map((road) => (
          <Path
            key={`edge-${road.width}`}
            d={road.d}
            stroke={colors.hairline}
            strokeWidth={road.width + 6}
          />
        ))}
        {ROADS.map((road) => (
          <Path key={road.width} d={road.d} stroke={colors.mapRoad} strokeWidth={road.width} />
        ))}
      </G>
    </Svg>
  );
});

type TripMapProps = {
  shape: 'card' | 'strip' | 'full';
  /** Part of the trip done so far, from 0 to 1. */
  progress: number;
  /** Shows the way that is left. */
  moving: boolean;
  workerAvatar: ImageSourcePropType;
  location: string;
};

/** Map filling its parent: the streets, the way ahead, the worker and the customer's door. */
function TripMap({ shape, progress, moving, workerAvatar, location }: TripMapProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const full = shape === 'full';
  const viewWidth = full ? 1480 : CARD_VIEW.width;
  const unit = size.width / viewWidth;
  // The full-screen map keeps the trip in the middle and shows more streets around it.
  const view: View2D = full
    ? {
        x: 310,
        y: 420 - size.height / unit / 2,
        width: viewWidth,
        height: size.height / unit,
      }
    : shape === 'strip'
      ? STRIP_VIEW
      : CARD_VIEW;

  const travelled = progress * ROUTE_LENGTH;
  const worker = locate(travelled);
  const place = ({ x, y }: Point) => ({ left: (x - view.x) * unit, top: (y - view.y) * unit });

  return (
    <View
      style={styles.fill}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }
    >
      {size.width > 0 ? (
        <>
          <View style={styles.fill}>
            <Streets {...view} />
          </View>
          {moving ? (
            <View style={styles.fill}>
              <Svg
                width="100%"
                height="100%"
                viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
              >
                <Path
                  d={remainingRoute(travelled)}
                  stroke={colors.avatarRing}
                  strokeWidth={ROUTE_WIDTH}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="none"
                />
                {ARROWS.filter((at) => at > travelled + 60).map((at) => {
                  const { x, y, angle } = locate(at);
                  return (
                    <Path
                      key={at}
                      d="M-28 -27 L32 0 L-28 27 Z"
                      fill={colors.avatarRing}
                      transform={`translate(${x} ${y}) rotate(${angle})`}
                    />
                  );
                })}
              </Svg>
            </View>
          ) : null}

          <View style={[styles.marker, place(HOME)]}>
            <View style={styles.dot} />
            <View style={styles.homePin}>
              <Svg width="100%" height="100%" viewBox="0 0 180 226">
                <Path
                  fill={colors.avatarRing}
                  d="M90 0 C40 0 0 40 0 90 C0 138 52 176 90 226 C128 176 180 138 180 90 C180 40 140 0 90 0 Z"
                />
              </Svg>
              <View style={styles.homeIcon}>
                <HomeSolidIcon size={14.4} color={colors.white} />
              </View>
            </View>
            {shape === 'strip' ? null : (
              <View style={styles.place}>
                <AppText
                  weight="semibold"
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                  style={styles.placeName}
                >
                  {t('You')}
                </AppText>
                <AppText numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.placeText}>
                  {location}
                </AppText>
              </View>
            )}
          </View>

          <View style={[styles.marker, place(worker)]}>
            <View style={styles.dot} />
            <View style={styles.workerPin}>
              <View style={styles.workerTail}>
                <Svg width="100%" height="100%" viewBox="0 0 60 44">
                  <Path d="M0 0 H60 L30 44 Z" fill={colors.green} />
                </Svg>
              </View>
              <Image source={workerAvatar} style={styles.workerPhoto} accessible={false} />
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

type Props = { job: Job; worker: Worker; location: string };

/**
 * Where the worker is: live on the way, then at the door, and a low strip once the work has
 * started. Opens full screen when tapped.
 */
export function JobMapCard({ job, worker, location }: Props) {
  const insets = useSafeAreaInsets();
  const [expanded, setExpanded] = useState(false);
  const progress = useTripProgress(job);
  const close = () => setExpanded(false);

  const name = firstName(worker);
  const moving = job.stage === 'departed';
  const started = stageIndex(job.stage) >= stageIndex('inProgress');
  const title = moving
    ? t('{name} is on the way', { name })
    : started
      ? t('Job site · {location}', { location })
      : t('{name} has arrived', { name });
  const icon = moving ? (
    <BusIcon size={14.4} />
  ) : (
    <MdIcon name="map-marker" size={16} color={colors.green} />
  );
  const map = { progress, moving, workerAvatar: worker.avatar, location };

  return (
    <>
      <Pressable
        onPress={() => setExpanded(true)}
        accessibilityRole="button"
        accessibilityLabel={t('{title}. Open the map', { title })}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View style={styles.titleRow}>
          {icon}
          <AppText weight="semibold" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          <AppText numberOfLines={1} style={styles.expand}>
            {started ? t('View map') : t('Tap to expand')}
          </AppText>
          <ExpandIcon size={13.6} />
        </View>
        <View style={[styles.map, started && styles.strip]}>
          <TripMap shape={started ? 'strip' : 'card'} {...map} />
        </View>
      </Pressable>

      <Modal
        visible={expanded}
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}
      >
        <View style={styles.fullScreen}>
          <TripMap shape="full" {...map} />
          <View style={[styles.bar, { marginTop: insets.top + scale(8) }]}>
            {icon}
            <View style={styles.barText}>
              <AppText
                weight="semibold"
                accessibilityRole="header"
                numberOfLines={1}
                style={styles.barTitle}
              >
                {title}
              </AppText>
              <AppText numberOfLines={1} style={styles.barNote}>
                {moving
                  ? t('You see the live location until they arrive')
                  : t('Location sharing has ended')}
              </AppText>
            </View>
            <Pressable
              onPress={close}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('Close the map')}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <CloseIcon size={9.6} color={colors.textGreen} />
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = createStyles({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  pressed: { opacity: 0.8 },

  card: {
    padding: 8.6,
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.2)',
  },
  titleRow: {
    marginBottom: 7.8,
    paddingHorizontal: 3.4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { flex: 1, marginLeft: 8, fontSize: 12.6, lineHeight: 17, color: colors.textGreen },
  expand: { marginRight: 6.4, fontSize: 10.4, lineHeight: 15, color: colors.textGreen },
  map: {
    aspectRatio: CARD_VIEW.width / CARD_VIEW.height,
    borderRadius: 7.6,
    overflow: 'hidden',
    backgroundColor: colors.mapLand,
  },
  strip: { aspectRatio: STRIP_VIEW.width / STRIP_VIEW.height },

  // Zero-sized, so everything in it is placed around the exact spot on the map.
  marker: { position: 'absolute', width: 0, height: 0 },
  dot: {
    position: 'absolute',
    top: -6,
    left: -6,
    width: 12,
    height: 12,
    borderWidth: 2.2,
    borderColor: colors.white,
    borderRadius: 6,
    backgroundColor: colors.avatarRing,
    boxShadow: '0px 1px 3px rgba(60, 50, 25, 0.4)',
  },
  homePin: { position: 'absolute', left: -13.5, bottom: 7, width: 27, height: 33.9 },
  homeIcon: { position: 'absolute', top: 6, left: 0, right: 0, alignItems: 'center' },
  place: { position: 'absolute', top: 8, left: -65, width: 130, alignItems: 'center' },
  placeName: {
    fontSize: 11.6,
    lineHeight: 14.4,
    color: colors.textGreen,
    textShadowColor: colors.mapLand,
    textShadowRadius: 4,
  },
  placeText: {
    fontSize: 9.6,
    lineHeight: 12.4,
    textShadowColor: colors.mapLand,
    textShadowRadius: 4,
  },
  workerPin: {
    position: 'absolute',
    left: -16,
    bottom: 7,
    width: 32,
    height: 37,
    alignItems: 'center',
  },
  workerTail: { position: 'absolute', bottom: 0, width: 11, height: 8 },
  workerPhoto: {
    width: 32,
    height: 32,
    borderWidth: 1.8,
    borderColor: colors.green,
    borderRadius: 16,
    backgroundColor: colors.hairline,
  },

  fullScreen: { flex: 1, backgroundColor: colors.mapLand },
  bar: {
    minHeight: 44,
    marginHorizontal: 10,
    paddingVertical: 7,
    paddingLeft: 12,
    paddingRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 2px 6px rgba(120, 95, 45, 0.35)',
  },
  barText: { flex: 1, marginHorizontal: 9 },
  barTitle: { fontSize: 12.6, lineHeight: 17, color: colors.textGreen },
  barNote: { fontSize: 9.6, lineHeight: 13.4, color: colors.textMuted },
  close: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.parchment,
  },
});
