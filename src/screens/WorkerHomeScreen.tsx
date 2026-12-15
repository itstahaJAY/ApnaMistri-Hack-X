import React from 'react';
import {
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text as RNText,
  TextProps,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GlyphIcon } from '../components/GlyphIcon';
import type { BookingType } from '../data/bookingType';

/* -------------------------------------------------------------------------- */
/* Assets                                                                     */
/* -------------------------------------------------------------------------- */

const art = {
  backdrop: require('../../assets/worker-home/worker_backdrop.jpg'),
  headerFlag: require('../../assets/worker-home/worker_header_flag.png'),
  profileScaffold: require('../../assets/worker-home/worker_profile_scaffold.jpg'),
  avatar: require('../../assets/worker-home/worker_ali_raza.jpg'),
};

/** Single-colour glyphs, tinted at render time. `w`/`h` are design units. */
const glyphs = {
  logo: { source: require('../../assets/worker-home/icons/logo.png'), w: 51.3, h: 38.9 },
  bellOutline: {
    source: require('../../assets/worker-home/icons/bell_outline.png'),
    w: 17.4,
    h: 19.3,
  },
  toolbox: { source: require('../../assets/worker-home/icons/toolbox.png'), w: 19.2, h: 18.1 },
  bars: { source: require('../../assets/worker-home/icons/bars.png'), w: 18.1, h: 16 },
  wrench: { source: require('../../assets/worker-home/icons/wrench.png'), w: 17.5, h: 16.9 },
  pipeElbow: { source: require('../../assets/worker-home/icons/pipe_elbow.png'), w: 21, h: 20 },
  faucet: { source: require('../../assets/worker-home/icons/faucet.png'), w: 23.5, h: 21.9 },
  drain: { source: require('../../assets/worker-home/icons/drain.png'), w: 24.4, h: 18.2 },
  pump: { source: require('../../assets/worker-home/icons/pump.png'), w: 28, h: 19.9 },
  pipeRun: { source: require('../../assets/worker-home/icons/pipe_run.png'), w: 32.8, h: 22.9 },
  bellSolid: { source: require('../../assets/worker-home/icons/bell_solid.png'), w: 11.2, h: 13.2 },
  calendarSolid: {
    source: require('../../assets/worker-home/icons/calendar_solid.png'),
    w: 12.1,
    h: 12.7,
  },
  calendar: { source: require('../../assets/worker-home/icons/calendar.png'), w: 9.7, h: 9.9 },
  coins: { source: require('../../assets/worker-home/icons/coins.png'), w: 10.6, h: 10.4 },
  personSolid: {
    source: require('../../assets/worker-home/icons/person_solid.png'),
    w: 20.1,
    h: 23.2,
  },
  target: { source: require('../../assets/worker-home/icons/target.png'), w: 17.7, h: 17.3 },
  history: { source: require('../../assets/worker-home/icons/history.png'), w: 19.1, h: 17.5 },
  wallet: { source: require('../../assets/worker-home/icons/wallet.png'), w: 18.5, h: 17.6 },
  navHome: { source: require('../../assets/worker-home/icons/nav_home.png'), w: 18.4, h: 16.8 },
  navCalendar: {
    source: require('../../assets/worker-home/icons/nav_calendar.png'),
    w: 16,
    h: 16.5,
  },
  navChat: { source: require('../../assets/worker-home/icons/nav_chat.png'), w: 16.3, h: 16.2 },
  navPerson: { source: require('../../assets/worker-home/icons/nav_person.png'), w: 15.3, h: 16.1 },
  headset: { source: require('../../assets/worker-home/icons/headset.png'), w: 18.4, h: 17.9 },
} satisfies Record<string, { source: ImageSourcePropType; w: number; h: number }>;

export type GlyphName = keyof typeof glyphs;

/* -------------------------------------------------------------------------- */
/* Tokens (sampled from the design)                                           */
/* -------------------------------------------------------------------------- */

const colors = {
  pine: '#234519',
  pineDeep: '#1C3D14',
  pineTab: '#2C4D20',
  ink: '#0E120B',
  white: '#FFFFFF',
  ivory: '#F8E9C8',
  card: '#F8E6C3',
  tile: '#F8E2B5',
  stats: '#EEDFB2',
  sage: '#D5D6A0',
  sageDisc: '#DADAA7',
  mint: '#B7D997',
  leaf: '#64C558',
  check: '#12953F',
  offline: '#1E8A34',
  gold: '#F9BD21',
  coin: '#F3AE26',
  alert: '#EF4D34',
  badge: '#E13327',
  navIdle: '#67675A',
  hairline: '#DAC89A',
  divider: '#4F6239',
  track: '#E9E1B6',
  edge: 'rgba(255,252,236,0.78)',
};

const shadow = {
  card: '0px 3px 7px rgba(92,78,38,0.24)',
  button: '0px 3px 6px rgba(70,62,30,0.30)',
  nav: '0px -1px 8px rgba(70,66,30,0.18)',
};

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

export type WorkerTab = 'home' | 'bookings' | 'requests' | 'chats' | 'profile';

export type WorkerHomeData = {
  worker: {
    name: string;
    avatar: ImageSourcePropType;
    verified: boolean;
    rating: string;
    jobs: number;
    location: string;
    completionRate: number;
  };
  hasUnreadNotifications: boolean;
  specialties: { id: string; label: string; icon: GlyphName }[];
  request: {
    type: BookingType;
    title: string;
    icon: GlyphName;
    time: string;
    location: string;
    startingPrice: number;
  } | null;
  booking: { type: BookingType; customer: string; time: string; note: string } | null;
  earnings: { today: number; monthlyGoal: number; goalProgress: number };
  pendingRequests: number;
};

/** Sample content from the design. Pass `data` to replace it. */
export const sampleWorkerHome: WorkerHomeData = {
  worker: {
    name: 'Ali Raza',
    avatar: art.avatar,
    verified: true,
    rating: '4.8',
    jobs: 248,
    location: 'Lahore, Pakistan',
    completionRate: 98,
  },
  hasUnreadNotifications: true,
  specialties: [
    { id: 'pipe-repair', label: 'Pipe Repair', icon: 'pipeElbow' },
    { id: 'tap-fitting', label: 'Tap Fitting', icon: 'faucet' },
    { id: 'drainage', label: 'Drainage', icon: 'drain' },
    { id: 'water-pumps', label: 'Water Pumps', icon: 'pump' },
  ],
  request: {
    type: 'scheduled',
    title: 'Plumbing Repair',
    icon: 'pipeRun',
    time: 'Tuesday, 10:00 AM – 12:00 PM',
    location: 'DHA Phase 5, Lahore',
    startingPrice: 2500,
  },
  booking: {
    type: 'scheduled',
    customer: 'Usman Ahmed',
    time: 'Tue, 16 Dec • 2:00 PM – 4:00 PM',
    note: 'Auto-blocked in My Schedule.',
  },
  earnings: { today: 5200, monthlyGoal: 40000, goalProgress: 0.62 },
  pendingRequests: 1,
};

const tabs: { id: WorkerTab; label: string; icon: GlyphName }[] = [
  { id: 'home', label: 'Home', icon: 'navHome' },
  { id: 'bookings', label: 'Bookings', icon: 'navCalendar' },
  { id: 'requests', label: 'Requests', icon: 'bellOutline' },
  { id: 'chats', label: 'Chats', icon: 'navChat' },
  { id: 'profile', label: 'Profile', icon: 'navPerson' },
];

const formatNumber = (value: number) =>
  String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* -------------------------------------------------------------------------- */
/* Responsive metrics                                                         */
/* -------------------------------------------------------------------------- */

const DESIGN_WIDTH = 372;
const MAX_CONTENT_WIDTH = 480;
const HEADER_ART = { width: 941, height: 430, visibleHeight: 249 };

type Insets = { top: number; bottom: number };

/**
 * `u` follows the width (gutters, radii), `v` sizes vertical spacing and `f`
 * sizes type and icons. The page scrolls, so nothing is squeezed to fit.
 */
function useMetrics(insetsProp?: Insets) {
  const { width } = useWindowDimensions();
  const safeArea = useSafeAreaInsets();
  const top = insetsProp?.top ?? safeArea.top;
  const bottom = insetsProp?.bottom ?? safeArea.bottom;
  return React.useMemo(() => {
    const u = Math.max(Math.min(width, MAX_CONTENT_WIDTH) / DESIGN_WIDTH, 0.86);
    const v = u * 1.24;
    const f = u * 1.06;
    return { width, u, v, f, styles: createStyles(u, v, f, { top, bottom }) };
  }, [width, top, bottom]);
}

type Metrics = ReturnType<typeof useMetrics>;
const MetricsContext = React.createContext<Metrics | null>(null);

function useScreen(): Metrics {
  const value = React.useContext(MetricsContext);
  if (!value) throw new Error('Worker home components must render inside WorkerHomeScreen');
  return value;
}

/* -------------------------------------------------------------------------- */
/* Screen                                                                     */
/* -------------------------------------------------------------------------- */

export type WorkerHomeScreenProps = {
  data?: WorkerHomeData;
  /** Overrides the device safe area. Needs a `SafeAreaProvider` above the screen either way. */
  insets?: Insets;
  initiallyOnline?: boolean;
  onToggleOnline?: (online: boolean) => void;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  onManageSkills?: () => void;
  onOpenSpecialty?: (id: string) => void;
  onReviewRequest?: () => void;
  onOpenBooking?: () => void;
  onViewHistory?: () => void;
  onOpenEarnings?: () => void;
  onSelectTab?: (tab: WorkerTab) => void;
  onOpenSupport?: () => void;
};

export default function WorkerHomeScreen({
  data = sampleWorkerHome,
  insets,
  initiallyOnline = false,
  onToggleOnline,
  onOpenNotifications,
  onOpenProfile,
  onManageSkills,
  onOpenSpecialty,
  onReviewRequest,
  onOpenBooking,
  onViewHistory,
  onOpenEarnings,
  onSelectTab,
  onOpenSupport,
}: WorkerHomeScreenProps) {
  const metrics = useMetrics(insets);
  const { styles } = metrics;
  const [online, setOnline] = React.useState(initiallyOnline);

  /** `next` is the asked status. It stays the same while the pop-up fades out. */
  const [ask, setAsk] = React.useState({ visible: false, next: true });

  const closeAsk = () => setAsk((current) => ({ ...current, visible: false }));
  const changeStatus = () => {
    closeAsk();
    setOnline(ask.next);
    onToggleOnline?.(ask.next);
  };

  return (
    <MetricsContext.Provider value={metrics}>
      <View style={styles.screen}>
        <Image source={art.backdrop} resizeMode="stretch" style={styles.backdrop} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Header unread={data.hasUnreadNotifications} onNotifications={onOpenNotifications} />

          <View style={styles.body}>
            <ProfileCard worker={data.worker} onPress={onOpenProfile} />
            <StatsStrip worker={data.worker} />

            <View>
              <View style={styles.sectionRow}>
                <Glyph name="wrench" />
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t('My Specialties')}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onManageSkills}
                  hitSlop={12}
                  style={({ pressed }) => [styles.sectionAction, pressed && styles.pressed]}
                >
                  <Text style={styles.sectionActionText}>{t('Manage skills')}</Text>
                  <GlyphIcon name="arrow-forward" size={13.5 * metrics.f} color={colors.ink} />
                </Pressable>
              </View>
              <View style={styles.tileRow}>
                {data.specialties.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => onOpenSpecialty?.(item.id)}
                    style={({ pressed }) => [styles.specialtyTile, pressed && styles.pressed]}
                  >
                    <View style={styles.specialtyIcon}>
                      <Glyph name={item.icon} />
                    </View>
                    <Text numberOfLines={1} style={styles.tileLabel}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {data.request ? (
              <RequestCard request={data.request} onReview={onReviewRequest} />
            ) : null}
            {data.booking ? <BookingCard booking={data.booking} onPress={onOpenBooking} /> : null}
            <EarningsStrip earnings={data.earnings} />

            <View style={styles.quickRow}>
              <QuickTile
                label={online ? t('Go Offline') : t('Go Online')}
                caption={online ? t('You are online') : t('You are offline')}
                selected={online}
                onPress={() => setAsk({ visible: true, next: !online })}
                icon={
                  <View style={[styles.onlineDisc, online && styles.onlineDiscActive]}>
                    <GlyphIcon name="check" size={15 * metrics.f} color={colors.white} />
                  </View>
                }
              />
              <QuickTile
                label={t('View History')}
                onPress={onViewHistory}
                icon={<Glyph name="history" />}
              />
              <QuickTile
                label={t('Earnings')}
                onPress={onOpenEarnings}
                icon={<Glyph name="wallet" />}
              />
            </View>
          </View>
        </ScrollView>

        <BottomBar
          activeTab="home"
          pendingRequests={data.pendingRequests}
          onSelect={onSelectTab}
          onSupport={onOpenSupport}
        />

        <ConfirmDialog
          visible={ask.visible}
          title={ask.next ? t('Go online?') : t('Go offline?')}
          message={
            ask.next
              ? t('You will be available for new job requests.')
              : t('You won’t get new job requests until you go online again.')
          }
          confirmLabel={ask.next ? t('Go Online') : t('Go Offline')}
          onConfirm={changeStatus}
          onCancel={closeAsk}
        />
      </View>
    </MetricsContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/* Primitives                                                                 */
/* -------------------------------------------------------------------------- */

/** The layout is dense, so system font scaling is honoured up to 1.25x. */
function Text({ style, ...props }: TextProps) {
  const { styles } = useScreen();
  return <RNText maxFontSizeMultiplier={1.25} {...props} style={[styles.text, style]} />;
}

function Glyph({
  name,
  color = colors.pine,
  scale = 1,
}: {
  name: GlyphName;
  color?: string;
  scale?: number;
}) {
  const { f } = useScreen();
  const { source, w, h } = glyphs[name];
  return (
    <Image
      source={source}
      tintColor={color}
      resizeMode="contain"
      style={{ width: w * f * scale, height: h * f * scale }}
    />
  );
}

function TabbedCard({
  title,
  icon,
  type,
  onPress,
  children,
  contentStyle,
}: {
  title: string;
  icon: GlyphName;
  type?: BookingType;
  onPress?: () => void;
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { styles } = useScreen();
  return (
    <View>
      <View style={styles.cardTab}>
        <Glyph name={icon} color={colors.white} />
        <Text accessibilityRole="header" style={styles.cardTabText}>
          {title}
        </Text>
        {type ? <BookingTypeTag type={type} style={styles.cardTabType} /> : null}
      </View>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [styles.card, contentStyle, pressed && styles.cardPressed]}
        >
          {children}
        </Pressable>
      ) : (
        <View style={[styles.card, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

function DetailRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  const { styles } = useScreen();
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>{icon}</View>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.detailText}>
        {children}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Sections                                                                   */
/* -------------------------------------------------------------------------- */

function Header({ unread, onNotifications }: { unread: boolean; onNotifications?: () => void }) {
  const { styles, width } = useScreen();
  const [height, setHeight] = React.useState(0);
  // Keep the flag's proportions and land its crop line on the profile card.
  const artWidth = Math.max(width, (height * HEADER_ART.width) / HEADER_ART.visibleHeight);
  const ratio = artWidth / HEADER_ART.width;

  return (
    <View style={styles.header} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      {height > 0 ? (
        <Image
          source={art.headerFlag}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            // Tall status bars zoom the art; split the overflow so the crescent clears the brand text.
            right: (width - artWidth) * 0.38,
            top: height - HEADER_ART.visibleHeight * ratio,
            width: artWidth,
            height: HEADER_ART.height * ratio,
          }}
        />
      ) : null}
      <View style={styles.headerInner}>
        <View accessible accessibilityLabel={t('Apna Mistri. Work today, grow tomorrow.')}>
          <View style={styles.brandRow}>
            <View>
              <Glyph name="logo" />
              <View style={styles.logoWindow}>
                {[0, 1, 2, 3].map((pane) => (
                  <View key={pane} style={styles.logoPane} />
                ))}
              </View>
            </View>
            <View style={styles.brandText}>
              <Text maxFontSizeMultiplier={1} style={styles.brandName}>
                {t('Apna')}
              </Text>
              <Text maxFontSizeMultiplier={1} style={styles.brandName}>
                {t('Mistri')}
              </Text>
            </View>
          </View>
          <Text maxFontSizeMultiplier={1} style={styles.tagline}>
            {t('Work Today • Grow Tomorrow')}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={unread ? t('Notifications, unread') : t('Notifications')}
          onPress={onNotifications}
          hitSlop={14}
          style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
        >
          <Glyph name="bellOutline" color={colors.white} />
          {unread ? <View style={styles.bellDot} /> : null}
        </Pressable>
      </View>
    </View>
  );
}

function ProfileCard({
  worker,
  onPress,
}: {
  worker: WorkerHomeData['worker'];
  onPress?: () => void;
}) {
  const { styles, f } = useScreen();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.profileShadow, pressed && styles.cardPressed]}
    >
      <View style={styles.profileCard}>
        <Image source={art.profileScaffold} resizeMode="cover" style={styles.profileArt} />
        <View>
          <Image source={worker.avatar} style={styles.avatar} />
          {worker.verified ? (
            <View style={styles.avatarBadge}>
              <GlyphIcon
                name="decagram"
                size={17.5 * f}
                color={colors.white}
                style={styles.badgeLayer}
              />
              <GlyphIcon
                name="check-decagram"
                size={15 * f}
                color="#1FA04C"
                style={styles.badgeLayer}
              />
            </View>
          ) : null}
        </View>
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={styles.profileName}>
              {worker.name}
            </Text>
            {worker.verified ? (
              <View style={styles.verifiedPill}>
                <View style={styles.verifiedCheck}>
                  <GlyphIcon name="check-bold" size={6.4 * f} color={colors.white} />
                </View>
                <Text numberOfLines={1} style={styles.verifiedText}>
                  {t('Verified Worker')}
                </Text>
              </View>
            ) : null}
          </View>
          <View style={styles.profileLine}>
            <GlyphIcon
              name="star"
              size={12 * f}
              color={colors.gold}
              style={styles.profileLineIcon}
            />
            <Text numberOfLines={1} style={styles.profileMeta}>
              {t('{rating} ({jobs} jobs)', { rating: worker.rating, jobs: worker.jobs })}
            </Text>
          </View>
          <View style={styles.profileLine}>
            <GlyphIcon
              name="location-sharp"
              size={12 * f}
              color={colors.white}
              style={styles.profileLineIcon}
            />
            <Text numberOfLines={1} style={styles.profileMeta}>
              {worker.location}
            </Text>
          </View>
        </View>
        <View style={styles.profileDivider} />
      </View>
    </Pressable>
  );
}

function StatsStrip({ worker }: { worker: WorkerHomeData['worker'] }) {
  const { styles, f } = useScreen();
  return (
    <View style={styles.stats}>
      <View style={[styles.statCell, styles.statCellWide]} accessible>
        <Glyph name="toolbox" />
        <View style={styles.statText}>
          <Text style={styles.statValue}>{worker.jobs}</Text>
          <Text numberOfLines={1} style={styles.statLabel}>
            {t('Total Jobs')}
          </Text>
        </View>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statCell} accessible>
        <GlyphIcon name="star" size={17 * f} color={colors.pine} style={styles.statStar} />
        <View style={styles.statText}>
          <Text style={styles.statValue}>{worker.rating}</Text>
          <Text numberOfLines={1} style={styles.statLabel}>
            {t('Rating')}
          </Text>
        </View>
      </View>
      <View style={styles.statDivider} />
      <View style={[styles.statCell, styles.statCellStacked]} accessible>
        <View style={styles.statInline}>
          <Glyph name="bars" scale={0.66} />
          <Text style={styles.statValue}>{worker.completionRate}%</Text>
        </View>
        <Text numberOfLines={1} style={styles.statLabel}>
          {t('Completion Rate')}
        </Text>
      </View>
    </View>
  );
}

function RequestCard({
  request,
  onReview,
}: {
  request: NonNullable<WorkerHomeData['request']>;
  onReview?: () => void;
}) {
  const { styles, f } = useScreen();
  return (
    <TabbedCard
      title={t('New Job Request')}
      icon="bellSolid"
      type={request.type}
      contentStyle={styles.requestCard}
    >
      <View style={styles.requestDisc}>
        <Glyph name={request.icon} />
      </View>
      <View style={styles.requestInfo}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          {request.title}
        </Text>
        <DetailRow icon={<GlyphIcon name="time-outline" size={12 * f} color={colors.pine} />}>
          {request.time}
        </DetailRow>
        <DetailRow icon={<GlyphIcon name="location-sharp" size={11.5 * f} color={colors.pine} />}>
          {request.location}
        </DetailRow>
        <View style={styles.requestRule} />
        <DetailRow icon={<Glyph name="coins" color={colors.coin} />}>
          {t('ML starting price:')}{' '}
          <Text style={styles.price}>PKR {formatNumber(request.startingPrice)}</Text>
        </DetailRow>
      </View>
      <View style={styles.requestDivider} />
      <Pressable
        accessibilityRole="button"
        onPress={onReview}
        hitSlop={8}
        style={({ pressed }) => [styles.reviewButton, pressed && styles.reviewButtonPressed]}
      >
        <Text numberOfLines={1} style={styles.reviewText}>
          {t('Review Request')}
        </Text>
        <GlyphIcon name="arrow-forward" size={13.5 * f} color={colors.white} />
      </Pressable>
    </TabbedCard>
  );
}

function BookingCard({
  booking,
  onPress,
}: {
  booking: NonNullable<WorkerHomeData['booking']>;
  onPress?: () => void;
}) {
  const { styles, f } = useScreen();
  return (
    <TabbedCard
      title={t('Next Confirmed Booking')}
      icon="calendarSolid"
      type={booking.type}
      onPress={onPress}
      contentStyle={styles.bookingCard}
    >
      <View style={styles.bookingTop}>
        <View style={styles.bookingAvatar}>
          <Glyph name="personSolid" />
        </View>
        <View style={styles.bookingInfo}>
          <Text numberOfLines={1} style={styles.cardTitle}>
            {booking.customer}
          </Text>
          <DetailRow icon={<Glyph name="calendar" />}>{booking.time}</DetailRow>
        </View>
        <View style={styles.confirmedPill}>
          <View style={styles.confirmedCheck}>
            <GlyphIcon name="check-bold" size={8 * f} color={colors.white} />
          </View>
          <Text style={styles.confirmedText}>{t('Confirmed')}</Text>
        </View>
      </View>
      <View style={styles.bookingNote}>
        <View style={styles.detailIcon}>
          <GlyphIcon name="information-circle-outline" size={12.5 * f} color={colors.pine} />
        </View>
        <Text numberOfLines={1} style={styles.bookingNoteText}>
          {booking.note}
        </Text>
      </View>
    </TabbedCard>
  );
}

function EarningsStrip({ earnings }: { earnings: WorkerHomeData['earnings'] }) {
  const { styles } = useScreen();
  const percent = Math.round(Math.min(Math.max(earnings.goalProgress, 0), 1) * 100);
  return (
    <View style={styles.earnings}>
      <View style={styles.earnToday} accessible>
        <Glyph name="bars" />
        <View style={styles.earnText}>
          <Text numberOfLines={1} style={styles.earnLabel}>
            {t('Today’s Earnings')}
          </Text>
          <Text numberOfLines={1} style={styles.earnCurrency}>
            PKR <Text style={styles.earnAmount}>{formatNumber(earnings.today)}</Text>
          </Text>
        </View>
      </View>
      <View style={styles.earnDivider} />
      <View style={styles.earnGoal} accessible>
        <Glyph name="target" />
        <View style={styles.goalText}>
          <Text numberOfLines={1} style={styles.goalLabel}>
            {t('Monthly Goal')}
          </Text>
          <Text numberOfLines={1} style={styles.goalAmount}>
            PKR {formatNumber(earnings.monthlyGoal)}
          </Text>
          <View style={styles.goalTrack}>
            <View style={[styles.goalFill, { width: `${percent}%` }]} />
          </View>
        </View>
        <Text style={styles.goalPercent}>{percent}%</Text>
      </View>
    </View>
  );
}

function QuickTile({
  label,
  caption,
  icon,
  selected,
  onPress,
}: {
  label: string;
  caption?: string;
  icon: React.ReactNode;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { styles } = useScreen();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.quickTile, pressed && styles.pressed]}
    >
      {icon}
      <Text
        numberOfLines={1}
        style={[styles.tileLabel, styles.quickLabel, caption ? styles.quickLabelTight : null]}
      >
        {label}
      </Text>
      {caption ? (
        <Text numberOfLines={1} style={styles.quickCaption}>
          {caption}
        </Text>
      ) : null}
    </Pressable>
  );
}

function BottomBar({
  activeTab,
  pendingRequests,
  onSelect,
  onSupport,
}: {
  activeTab: WorkerTab;
  pendingRequests: number;
  onSelect?: (tab: WorkerTab) => void;
  onSupport?: () => void;
}) {
  const { styles } = useScreen();
  return (
    <View style={styles.nav}>
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        const badge = tab.id === 'requests' ? pendingRequests : 0;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={
              badge > 0 ? t('{label}, {badge} new', { label: t(tab.label), badge }) : t(tab.label)
            }
            onPress={() => onSelect?.(tab.id)}
            style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
          >
            <View style={styles.navIcon}>
              <Glyph
                name={tab.icon}
                color={active ? colors.pine : colors.navIdle}
                scale={tab.icon === 'bellOutline' ? 0.86 : 1}
              />
              {badge > 0 ? (
                <View style={styles.navBadge}>
                  <Text maxFontSizeMultiplier={1} style={styles.navBadgeText}>
                    {badge > 9 ? '9+' : badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.navLabel, active && styles.navLabelActive]}
            >
              {t(tab.label)}
            </Text>
            {active ? <View style={styles.navUnderline} /> : null}
          </Pressable>
        );
      })}
      <View style={styles.navDivider} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('24/7 Support')}
        onPress={onSupport}
        style={({ pressed }) => [styles.navItem, styles.navSupport, pressed && styles.pressed]}
      >
        <Glyph name="headset" />
        <Text maxFontSizeMultiplier={1.1} style={[styles.navLabel, styles.navSupportLabel]}>
          {t('24/7\nSupport')}
        </Text>
      </Pressable>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

function createStyles(u: number, v: number, f: number, insets: Insets) {
  /** Type size; small captions never drop below a readable floor. */
  const t = (size: number) => Math.max(size * f, 8.4);
  const disc = (size: number): ViewStyle => ({
    width: size,
    height: size,
    borderRadius: size / 2,
    alignItems: 'center',
    justifyContent: 'center',
  });

  const navHeight = 53.6 * v;
  // Android reports its navigation buttons here, so the bar sits fully above them.
  const navGap =
    Platform.OS === 'ios' ? Math.max(7 * v, insets.bottom * 0.7) : insets.bottom + 7 * v;

  return StyleSheet.create({
    text: { color: colors.ink },
    pressed: { opacity: 0.7 },
    cardPressed: { opacity: 0.92 },

    screen: { flex: 1, backgroundColor: '#E9DDB5', overflow: 'hidden' },
    backdrop: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
    // Runs to the middle of the bottom bar, so content slides behind it instead of being cut above it.
    scroll: { flex: 1, marginBottom: -navHeight / 2 },
    scrollContent: { flexGrow: 1 },
    body: {
      flexGrow: 1,
      justifyContent: 'space-between',
      gap: 17 * v,
      width: '100%',
      maxWidth: MAX_CONTENT_WIDTH,
      alignSelf: 'center',
      paddingHorizontal: 9.8 * u,
      paddingBottom: navHeight / 2 + 17 * v,
    },

    /* header */
    header: { paddingTop: insets.top + 7 * v, paddingBottom: 6.4 * v },
    headerInner: {
      width: '100%',
      maxWidth: MAX_CONTENT_WIDTH,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingLeft: 24.6 * u,
      paddingRight: 18.4 * u,
    },
    brandRow: { flexDirection: 'row', alignItems: 'center' },
    logoWindow: {
      position: 'absolute',
      left: 21.6 * f,
      bottom: 0.4 * f,
      width: 8.8 * f,
      height: 9 * f,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignContent: 'space-between',
    },
    logoPane: {
      width: 4 * f,
      height: 4.1 * f,
      borderRadius: 0.7 * f,
      backgroundColor: colors.gold,
    },
    brandText: { marginLeft: 10.6 * f, paddingTop: 2 * f },
    brandName: {
      color: colors.pine,
      fontSize: 20.6 * f,
      lineHeight: 19.2 * f,
      fontWeight: '700',
      letterSpacing: 0.1,
    },
    tagline: { fontSize: t(9.2), lineHeight: t(9.2) * 1.3, marginTop: 3 * v },
    bell: { marginTop: 5.6 * v },
    bellDot: {
      position: 'absolute',
      top: -2.4 * f,
      right: -4 * f,
      width: 8.6 * f,
      height: 8.6 * f,
      borderRadius: 5 * f,
      backgroundColor: colors.alert,
    },

    /* profile */
    profileShadow: { borderRadius: 15 * u, boxShadow: shadow.card },
    profileCard: {
      minHeight: 72.4 * v,
      borderRadius: 15 * u,
      borderWidth: 1,
      borderColor: 'rgba(176,196,120,0.55)',
      backgroundColor: colors.pineDeep,
      overflow: 'hidden',
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 11.5 * u,
    },
    profileArt: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
    avatar: {
      width: 61.4 * f,
      height: 61.4 * f,
      borderRadius: 31 * f,
      borderWidth: 1.7 * f,
      borderColor: '#F3E6C2',
      backgroundColor: '#A79F8C',
    },
    avatarBadge: {
      position: 'absolute',
      right: 0,
      bottom: 0.5 * f,
      width: 17.5 * f,
      height: 17.5 * f,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeLayer: { position: 'absolute' },
    // Above the divider, which a long name pushes the badge onto.
    profileInfo: {
      zIndex: 1,
      flex: 1,
      marginLeft: 15.5 * u,
      marginRight: 6 * u,
      marginTop: 4 * v,
      gap: 3 * v,
    },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 * u, marginRight: -126 * u },
    profileName: {
      color: colors.white,
      fontSize: t(14),
      lineHeight: t(14) * 1.25,
      fontWeight: '600',
      flexShrink: 1,
    },
    verifiedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2.6 * u,
      height: 14.4 * f,
      borderRadius: 7.2 * f,
      paddingLeft: 2.4 * u,
      paddingRight: 5.4 * u,
      backgroundColor: colors.leaf,
    },
    verifiedCheck: { ...disc(9.4 * f), backgroundColor: colors.check },
    verifiedText: { fontSize: Math.max(6.8 * f, 7.4), lineHeight: 10 * f },
    profileLine: { flexDirection: 'row', alignItems: 'center' },
    profileLineIcon: { width: 15 * f, marginLeft: -0.6 * f },
    profileMeta: { color: colors.white, fontSize: t(9.4), lineHeight: t(9.4) * 1.3, flexShrink: 1 },
    profileDivider: {
      width: 1,
      height: 35 * v,
      marginRight: 123 * u,
      backgroundColor: 'rgba(246,240,208,0.85)',
    },

    /* stats */
    stats: {
      minHeight: 37.4 * v,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 18 * u,
      borderWidth: 1,
      borderColor: colors.edge,
      backgroundColor: colors.stats,
      boxShadow: shadow.card,
      paddingVertical: 3 * v,
    },
    statCell: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8 * u,
    },
    statCellWide: { flex: 1.17 },
    statCellStacked: { flex: 1.15, flexDirection: 'column', gap: 0 },
    statStar: { alignSelf: 'flex-start', marginTop: 2 * f },
    statText: { alignItems: 'flex-start' },
    statInline: { flexDirection: 'row', alignItems: 'center', gap: 7 * u },
    statValue: { fontSize: t(13.2), lineHeight: t(13.2) * 1.14, fontWeight: '600' },
    statLabel: { fontSize: t(7.9), lineHeight: t(7.9) * 1.3 },
    statDivider: { width: 1, height: 23.5 * v, backgroundColor: colors.divider },

    /* specialties */
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 2.4 * u,
      paddingRight: 4.6 * u,
      marginBottom: 8.4 * v,
    },
    sectionTitle: {
      flex: 1,
      marginLeft: 6 * u,
      fontSize: t(11.7),
      lineHeight: t(11.7) * 1.3,
      fontWeight: '600',
    },
    sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 3.4 * u },
    sectionActionText: { fontSize: t(9.4), lineHeight: t(9.4) * 1.3 },
    tileRow: { flexDirection: 'row', gap: 6.6 * u, paddingHorizontal: 2 * u },
    specialtyTile: {
      flex: 1,
      minHeight: 49 * v,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12 * u,
      borderWidth: 1,
      borderColor: colors.edge,
      backgroundColor: colors.tile,
      boxShadow: shadow.card,
    },
    specialtyIcon: { height: 23 * f, justifyContent: 'center' },
    tileLabel: { fontSize: t(8.9), lineHeight: t(8.9) * 1.3, marginTop: 3 * v },

    /* tabbed cards */
    cardTab: {
      zIndex: 1,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 19.2 * v,
      marginLeft: 1 * u,
      paddingLeft: 12.4 * u,
      paddingRight: 17 * u,
      gap: 7.2 * u,
      borderTopLeftRadius: 11 * u,
      borderTopRightRadius: 10 * v,
      borderBottomRightRadius: 10 * v,
      backgroundColor: colors.pineTab,
    },
    cardTabType: { alignSelf: 'center' },
    cardTabText: {
      color: colors.white,
      fontSize: t(10),
      lineHeight: t(10) * 1.3,
      fontWeight: '500',
    },
    card: {
      marginTop: -11.4 * v,
      marginLeft: 1 * u,
      borderRadius: 14 * u,
      borderWidth: 1,
      borderColor: colors.edge,
      backgroundColor: colors.card,
      boxShadow: shadow.card,
    },
    cardTitle: { fontSize: t(12), lineHeight: t(12) * 1.28, fontWeight: '600' },
    detailRow: { flexDirection: 'row', alignItems: 'center' },
    detailIcon: { width: 16.2 * f, alignItems: 'flex-start', justifyContent: 'center' },
    detailText: { flexShrink: 1, fontSize: t(9.2), lineHeight: t(9.2) * 1.3 },

    /* request */
    requestCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingTop: 16.4 * v,
      paddingBottom: 7.4 * v,
      paddingLeft: 11 * u,
      paddingRight: 6.6 * u,
    },
    requestDisc: { ...disc(44 * f), backgroundColor: colors.sageDisc, marginTop: 1.6 * v },
    requestInfo: { flex: 1, marginLeft: 9.6 * u, gap: 3.4 * v },
    requestRule: {
      height: 1,
      backgroundColor: colors.hairline,
      marginTop: 1.6 * v,
      marginBottom: 1 * v,
    },
    price: { color: '#183D0F', fontWeight: '700' },
    requestDivider: {
      width: 1,
      height: 54 * v,
      marginTop: 1.6 * v,
      marginLeft: 8 * u,
      marginRight: 9 * u,
      backgroundColor: colors.divider,
    },
    reviewButton: {
      minHeight: 32 * v,
      marginTop: 6.6 * v,
      paddingHorizontal: 9 * u,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3.4 * u,
      borderRadius: 18 * v,
      backgroundColor: colors.pineTab,
      boxShadow: shadow.button,
    },
    reviewButtonPressed: { backgroundColor: colors.pineDeep },
    reviewText: {
      color: colors.white,
      fontSize: t(9.2),
      lineHeight: t(9.2) * 1.3,
      fontWeight: '500',
    },

    /* booking */
    bookingCard: {
      paddingTop: 15.4 * v,
      paddingBottom: 8 * v,
      paddingLeft: 13 * u,
      paddingRight: 10 * u,
    },
    bookingTop: { zIndex: 1, flexDirection: 'row', alignItems: 'flex-start' },
    bookingAvatar: {
      ...disc(46 * f),
      borderWidth: 1.8 * f,
      borderColor: colors.card,
      backgroundColor: colors.sageDisc,
      marginTop: 1.4 * v,
    },
    bookingInfo: { flex: 1, marginLeft: 8 * u, marginTop: 2.4 * v, gap: 3.4 * v },
    confirmedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3.6 * u,
      height: 18.6 * f,
      borderRadius: 9.3 * f,
      paddingLeft: 7.4 * u,
      paddingRight: 7.2 * u,
      backgroundColor: colors.mint,
    },
    confirmedCheck: { ...disc(12 * f), backgroundColor: colors.check },
    confirmedText: { fontSize: t(8.8), lineHeight: t(8.8) * 1.3 },
    bookingNote: {
      minHeight: 16.2 * v,
      marginTop: -7.8 * f,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 9 * v,
      paddingLeft: 54 * f,
      paddingRight: 8 * u,
      backgroundColor: colors.sageDisc,
    },
    bookingNoteText: { flexShrink: 1, fontSize: t(8.6), lineHeight: t(8.6) * 1.3 },

    /* earnings */
    earnings: {
      minHeight: 38 * v,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 17 * u,
      borderWidth: 1,
      borderColor: 'rgba(240,240,200,0.8)',
      backgroundColor: colors.sage,
      boxShadow: shadow.card,
      paddingVertical: 3.4 * v,
    },
    earnToday: {
      width: '48.2%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 13 * u,
    },
    earnText: { flexShrink: 1 },
    earnLabel: { fontSize: t(8.4), lineHeight: t(8.4) * 1.3 },
    earnCurrency: { fontSize: t(10.6), lineHeight: t(13.6) * 1.2, fontWeight: '600' },
    earnAmount: { fontSize: t(13.6), fontWeight: '600' },
    earnDivider: { width: 1, height: 24.5 * v, backgroundColor: colors.divider },
    earnGoal: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 25 * u,
      paddingRight: 16 * u,
    },
    goalText: { flex: 1, marginLeft: 11.6 * u },
    goalLabel: { fontSize: t(7.2), lineHeight: t(7.2) * 1.25 },
    goalAmount: { fontSize: t(8.9), lineHeight: t(8.9) * 1.25, fontWeight: '600' },
    goalTrack: {
      height: 4.7 * f,
      marginTop: 1.4 * v,
      borderRadius: 2.4 * f,
      overflow: 'hidden',
      backgroundColor: colors.track,
    },
    goalFill: { height: '100%', borderRadius: 2.4 * f, backgroundColor: colors.pine },
    goalPercent: {
      alignSelf: 'flex-end',
      marginLeft: 10 * u,
      fontSize: t(7.8),
      lineHeight: t(7.8) * 1.2,
    },

    /* quick actions */
    quickRow: { flexDirection: 'row', gap: 8 * u },
    quickTile: {
      flex: 1,
      minHeight: 49.4 * v,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14 * u,
      borderWidth: 1,
      borderColor: colors.edge,
      backgroundColor: '#F9E5BC',
      boxShadow: shadow.card,
    },
    quickLabel: { marginTop: 4.4 * v },
    quickLabelTight: { marginTop: 2 * v },
    quickCaption: { color: colors.offline, fontSize: Math.max(6.9 * f, 7.6), lineHeight: 9 * f },
    onlineDisc: { ...disc(19.4 * f), backgroundColor: colors.pine },
    onlineDiscActive: { backgroundColor: colors.check },

    /* bottom bar */
    nav: {
      width: '99.2%',
      maxWidth: MAX_CONTENT_WIDTH,
      alignSelf: 'center',
      minHeight: navHeight,
      marginBottom: navGap,
      flexDirection: 'row',
      alignItems: 'stretch',
      borderRadius: 27 * v,
      borderWidth: 1,
      borderColor: colors.edge,
      backgroundColor: colors.ivory,
      boxShadow: shadow.nav,
      paddingLeft: 3 * u,
    },
    navItem: { flex: 1, alignItems: 'center', paddingTop: 9.4 * v },
    navIcon: { height: 18 * f, justifyContent: 'center' },
    navBadge: {
      position: 'absolute',
      top: -4.8 * f,
      right: -8.6 * f,
      minWidth: 11.4 * f,
      height: 11.4 * f,
      borderRadius: 5.7 * f,
      paddingHorizontal: 2 * f,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.badge,
    },
    navBadgeText: {
      color: colors.white,
      fontSize: 7.8 * f,
      lineHeight: 10 * f,
      textAlign: 'center',
    },
    navLabel: { fontSize: t(8.5), lineHeight: t(8.5) * 1.3, marginTop: 2.8 * v },
    navLabelActive: { fontWeight: '600' },
    navUnderline: {
      width: 37 * u,
      height: 2.8 * f,
      borderRadius: 1.4 * f,
      marginTop: 1.8 * v,
      backgroundColor: colors.pine,
    },
    navDivider: { width: 1, height: 33 * v, alignSelf: 'center', backgroundColor: colors.divider },
    navSupport: { paddingTop: 6.4 * v, paddingRight: 3 * u },
    navSupportLabel: { textAlign: 'center', marginTop: 1 * v, lineHeight: t(8.5) * 1.15 },
  });
}
