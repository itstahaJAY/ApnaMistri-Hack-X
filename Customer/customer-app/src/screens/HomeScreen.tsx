import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { BrandHeader } from '../components/BrandHeader';
import { MdIcon, type IconName } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import type { BookingType } from '../data/bookingType';
import { CATEGORIES, type Category } from '../data/categories';
import { ratingText, type Worker } from '../data/workers';
import { colors, createStyles, radii, scale } from '../theme';

type Props = {
  workers: Worker[];
  notificationCount: number;
  unreadChats: number;
  onBook: (type: BookingType, category?: Category) => void;
  /** The search bar also opens the keyboard. */
  onFindWorkers: (typing?: boolean) => void;
  onHowItWorks: () => void;
  onSupport: () => void;
  onNotificationsPress: () => void;
  onTabPress: (tab: MainTab) => void;
};

const SLIDES: readonly { lines: [string, string]; text: string; icon?: IconName }[] = [
  { lines: ['Your Local', 'Service Partner'], text: 'Skilled  •  Trusted  •  On Time' },
  {
    lines: ['Trusted Workers', 'For Every Job'],
    text: 'Verified local pros near you',
    icon: 'shield-check',
  },
  {
    lines: ['Urgent Help or', 'Plan Ahead'],
    text: 'Get help now or pick a time that works',
    icon: 'calendar-clock',
  },
];

const QUICK_ACTIONS: readonly {
  label: string;
  icon: IconName;
  sand?: boolean;
  /** Without it the tile is only a banner and cannot be tapped. */
  opens?: 'guide' | 'workers' | 'support';
}[] = [
  { label: 'How It Works', icon: 'text-box-outline', opens: 'guide' },
  { label: 'Find Workers', icon: 'hard-hat', sand: true, opens: 'workers' },
  { label: 'Trusted Professionals', icon: 'shield-check' },
  { label: '24/7 Support', icon: 'headset', sand: true, opens: 'support' },
];

const GUTTER = 10;

export function HomeScreen({
  workers,
  notificationCount,
  unreadChats,
  onBook,
  onFindWorkers,
  onHowItWorks,
  onSupport,
  onNotificationsPress,
  onTabPress,
}: Props) {
  const open = { guide: onHowItWorks, workers: () => onFindWorkers(), support: onSupport };
  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ScrollView contentContainerStyle={styles.content}>
        <BrandHeader
          notificationCount={notificationCount}
          onNotificationsPress={onNotificationsPress}
        />
        <View style={styles.body}>
          <Hero />

          <Pressable
            onPress={() => onFindWorkers(true)}
            accessibilityRole="button"
            accessibilityLabel={t('Search services')}
            style={({ pressed }) => [styles.search, pressed && styles.pressed]}
          >
            <MdIcon name="magnify" size={20} color={colors.iconGrey} />
            <AppText numberOfLines={1} style={styles.searchText}>
              {t('Search services (e.g. plumber, carpenter…)')}
            </AppText>
          </Pressable>

          <View style={styles.row}>
            {QUICK_ACTIONS.map(({ label, icon, sand, opens }) => {
              const tile = [styles.quick, sand && styles.quickSand];
              const content = (
                <>
                  <MdIcon name={icon} size={23} color={colors.green} />
                  <AppText
                    weight="semibold"
                    numberOfLines={2}
                    maxFontSizeMultiplier={1.1}
                    style={styles.quickText}
                  >
                    {t(label)}
                  </AppText>
                </>
              );
              return opens ? (
                <Pressable
                  key={label}
                  onPress={open[opens]}
                  accessibilityRole="button"
                  style={({ pressed }) => [tile, pressed && styles.pressed]}
                >
                  {content}
                </Pressable>
              ) : (
                <View key={label} style={tile}>
                  {content}
                </View>
              );
            })}
          </View>

          <View style={[styles.row, styles.bookRow]}>
            <BookButton
              icon="lightning-bolt"
              title={t('Urgent Booking')}
              text={t('Get help right away')}
              onPress={() => onBook('urgent')}
            />
            <BookButton
              icon="calendar-month"
              title={t('Schedule Booking')}
              text={t('Choose date & time')}
              onPress={() => onBook('scheduled')}
            />
          </View>

          <Heading title={t('Our Services')} />
          <View style={styles.services}>
            {[...CATEGORIES, { name: 'More', icon: 'view-grid' } as const].map(({ name, icon }) => (
              <Pressable
                key={name}
                onPress={() => onBook('urgent', name === 'More' ? undefined : name)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.service, pressed && styles.pressed]}
              >
                <MdIcon name={icon} size={22} color={colors.green} />
                <AppText
                  weight="semibold"
                  numberOfLines={2}
                  maxFontSizeMultiplier={1.1}
                  style={styles.serviceText}
                >
                  {t(name)}
                </AppText>
              </Pressable>
            ))}
          </View>

          <View style={styles.trust}>
            <TrustItem
              icon="shield-check"
              title={t('Safe & Secure')}
              text={t('Your trust comes first')}
            />
            <View style={styles.trustLine} />
            <TrustItem
              icon="account-group"
              title={t('Verified Workers')}
              text={t('Background checked')}
            />
          </View>

          <Heading title={t('Nearby Workers')} icon="map-marker" />
          {workers.map((worker) => (
            <View key={worker.id} style={styles.worker}>
              <Image source={worker.avatar} style={styles.workerPhoto} accessible={false} />
              <View style={styles.workerTexts}>
                <AppText weight="bold" numberOfLines={1} style={styles.workerName}>
                  {worker.name}
                </AppText>
                <View style={styles.workerRating}>
                  <MdIcon name="star" size={12} color={colors.gold} />
                  <AppText numberOfLines={1} style={styles.workerJobs}>
                    {ratingText(worker)}
                  </AppText>
                </View>
              </View>
              <View style={styles.available}>
                <AppText weight="medium" maxFontSizeMultiplier={1.1} style={styles.availableText}>
                  {t('Available')}
                </AppText>
              </View>
              <Pressable
                onPress={() => onBook('urgent')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('Book {name}', { name: worker.name })}
                style={({ pressed }) => [styles.workerBook, pressed && styles.pressed]}
              >
                <AppText weight="semibold" style={styles.workerBookText}>
                  {t('Book')}
                </AppText>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomTabBar active="home" unreadChats={unreadChats} onTabPress={onTabPress} />
    </View>
  );
}

/** Three banners that swipe sideways. */
function Hero() {
  const width = useWindowDimensions().width - 2 * scale(GUTTER);
  const [index, setIndex] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);

  return (
    <View style={styles.hero}>
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={({ nativeEvent }) => setIndex(Math.round(nativeEvent.contentOffset.x / width))}
      >
        {SLIDES.map(({ lines, text, icon }) => (
          <View key={lines[0]} style={[styles.slide, { width }]}>
            <Image
              source={
                icon
                  ? require('../../assets/customer/header-motif.png')
                  : require('../../assets/customer/hero-worker.png')
              }
              style={icon ? styles.slideFlag : styles.slidePhoto}
              resizeMode="cover"
              accessible={false}
            />
            <View style={icon ? styles.shadeFlag : styles.shadePhoto} />
            <AppText weight="bold" style={styles.slideTitle}>
              {t(lines[0])}
              {'\n'}
              {t(lines[1])}
            </AppText>
            <AppText weight="medium" style={styles.slideText}>
              {t(text)}
            </AppText>
            {icon ? (
              <View style={styles.slideIcon}>
                <MdIcon name={icon} size={27} color={colors.windowGold} />
              </View>
            ) : null}
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {SLIDES.map(({ lines }, dot) => (
          <Pressable
            key={lines[0]}
            onPress={() => scroll.current?.scrollTo({ x: dot * width, animated: true })}
            hitSlop={7}
            accessibilityRole="button"
            accessibilityLabel={t('Show banner {value}', { value: dot + 1 })}
            accessibilityState={{ selected: dot === index }}
            style={[styles.dot, dot === index && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

type BookButtonProps = { icon: IconName; title: string; text: string; onPress: () => void };

function BookButton({ icon, title, text, onPress }: BookButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.book, pressed && styles.pressed]}
    >
      <MdIcon name={icon} size={22} color={colors.gold} />
      <View style={styles.bookTexts}>
        <AppText weight="semibold" maxFontSizeMultiplier={1.1} style={styles.bookTitle}>
          {title}
        </AppText>
        <AppText maxFontSizeMultiplier={1.1} style={styles.bookText}>
          {text}
        </AppText>
      </View>
    </Pressable>
  );
}

function Heading({ title, icon }: { title: string; icon?: IconName }) {
  return (
    <View style={styles.heading}>
      {icon ? <MdIcon name={icon} size={19} color={colors.green} /> : null}
      <AppText weight="bold" accessibilityRole="header" style={styles.headingText}>
        {title}
      </AppText>
    </View>
  );
}

function TrustItem({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View style={styles.trustItem}>
      <MdIcon name={icon} size={27} color={colors.green} />
      <View style={styles.trustTexts}>
        <AppText weight="semibold" maxFontSizeMultiplier={1.1} style={styles.trustTitle}>
          {title}
        </AppText>
        <AppText maxFontSizeMultiplier={1.1} style={styles.trustText}>
          {text}
        </AppText>
      </View>
    </View>
  );
}

const raised = '0px 1px 3px rgba(120, 95, 45, 0.24)';

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  content: { paddingBottom: 16 },
  body: { paddingHorizontal: GUTTER },
  pressed: { opacity: 0.75 },

  hero: { height: 118, borderRadius: 17, overflow: 'hidden', backgroundColor: colors.green },
  slide: { height: 118, paddingTop: 20, paddingLeft: 18 },
  slidePhoto: { position: 'absolute', top: 0, right: 0, width: '46%', height: '100%' },
  slideFlag: { position: 'absolute', top: 0, right: 0, width: '78%', height: '100%', opacity: 0.6 },
  shadePhoto: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundImage: `linear-gradient(to right, ${colors.green} 54%, rgba(25, 64, 39, 0) 80%)`,
  },
  shadeFlag: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundImage: `linear-gradient(to right, ${colors.green} 30%, rgba(25, 64, 39, 0.35))`,
  },
  slideTitle: { fontSize: 16.6, lineHeight: 20, color: colors.creamText },
  slideText: {
    marginTop: 5,
    maxWidth: '62%',
    fontSize: 10,
    lineHeight: 14,
    color: colors.creamText,
  },
  slideIcon: {
    position: 'absolute',
    top: 34,
    right: 20,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLine,
    borderRadius: 24,
    backgroundColor: 'rgba(25, 64, 39, 0.6)',
  },
  dots: {
    position: 'absolute',
    bottom: 9,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: { width: 7, height: 7, borderWidth: 1, borderColor: colors.creamText, borderRadius: 3.5 },
  dotActive: { backgroundColor: colors.creamText },

  search: {
    minHeight: 37,
    marginVertical: 9,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
    boxShadow: raised,
  },
  searchText: { flex: 1, fontSize: 11, lineHeight: 15.4, color: colors.textMuted },

  row: { flexDirection: 'row', gap: 6 },
  quick: {
    flex: 1,
    minHeight: 66,
    paddingVertical: 7,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: 14,
    backgroundColor: colors.mint,
    boxShadow: raised,
  },
  quickSand: { backgroundColor: colors.cream },
  quickText: { marginTop: 3, fontSize: 9, lineHeight: 11.6, textAlign: 'center' },

  bookRow: { marginTop: 9, gap: 8 },
  book: {
    flex: 1,
    minHeight: 47,
    paddingVertical: 6,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.2,
    borderColor: colors.goldLine,
    borderRadius: 12,
    backgroundColor: colors.green,
    boxShadow: raised,
  },
  bookTexts: { flex: 1 },
  bookTitle: { fontSize: 11.2, lineHeight: 15, color: colors.creamText },
  bookText: { fontSize: 9, lineHeight: 12.4, color: colors.headerSubtitle },

  heading: { marginTop: 14, marginBottom: 7, flexDirection: 'row', alignItems: 'center', gap: 3 },
  headingText: { fontSize: 14.8, lineHeight: 20 },

  services: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6 },
  service: {
    width: '23.6%',
    minHeight: 58,
    paddingVertical: 6,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: 13,
    backgroundColor: colors.cream,
    boxShadow: raised,
  },
  serviceText: { marginTop: 3, fontSize: 9, lineHeight: 11.6, textAlign: 'center' },

  trust: {
    minHeight: 47,
    marginTop: 11,
    paddingVertical: 6,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: 14,
    backgroundColor: colors.confirmed,
    boxShadow: raised,
  },
  trustItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  trustTexts: { flexShrink: 1, marginLeft: 5 },
  trustTitle: { fontSize: 10.6, lineHeight: 14.2, color: colors.textGreen },
  trustText: { fontSize: 8.6, lineHeight: 11.8, color: colors.textMuted },
  trustLine: { width: 1, height: 28, marginHorizontal: 6, backgroundColor: colors.sage },

  worker: {
    minHeight: 55,
    marginBottom: 8,
    paddingVertical: 5,
    paddingLeft: 6,
    paddingRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamEdge,
    borderRadius: 27,
    backgroundColor: colors.cream,
    boxShadow: raised,
  },
  workerPhoto: { width: 44, height: 44, borderRadius: 22 },
  workerTexts: { flex: 1, marginLeft: 8, marginRight: 5 },
  workerName: { fontSize: 12.2, lineHeight: 16.4 },
  workerRating: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  workerJobs: { flexShrink: 1, fontSize: 9.8, lineHeight: 13.6 },
  available: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  availableText: { fontSize: 9.2, lineHeight: 12.8, color: colors.textGreen },
  workerBook: {
    minHeight: 32,
    marginLeft: 7,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.green,
  },
  workerBookText: { fontSize: 11, lineHeight: 15, color: colors.creamText },
});
