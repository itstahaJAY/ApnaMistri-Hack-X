import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconCircle } from '../components/IconCircle';
import { ScreenBackground } from '../components/ScreenBackground';
import { TabBar, type AppTab } from '../components/TabBar';
import { HeaderPill, TitleHeader } from '../components/TitleHeader';
import { withDots } from '../components/dots';
import { InfoIcon } from '../components/icons';
import {
  CalendarClockIcon,
  PinOutlineIcon,
  PriceTagIcon,
  WrenchIcon,
} from '../components/workerIcons';
import { BOOKING_TYPES, bookingTypeOf } from '../data/bookingType';
import { requestedTime, type BookingRequest } from '../data/requests';
import { colors, createStyles, spacing } from '../theme';
import { formatPkr } from '../utils/format';

type Props = {
  /** Null once the worker has answered it. */
  request: BookingRequest | null;
  /** Shown instead of the request when there is none. */
  emptyText: string;
  requestCount: number;
  onBack: () => void;
  onInterested: () => void;
  onNotInterested: () => void;
  onTabPress: (tab: AppTab) => void;
};

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <IconCircle>{icon}</IconCircle>
      <View style={styles.factText}>
        <AppText style={styles.factLabel}>{label}</AppText>
        <AppText weight="semibold" style={styles.factValue}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export function BookingRequestScreen({
  request,
  emptyText,
  requestCount,
  onBack,
  onInterested,
  onNotInterested,
  onTabPress,
}: Props) {
  return (
    <View style={styles.screen}>
      <TitleHeader
        title={t('Booking Request')}
        onBack={onBack}
        right={request ? <HeaderPill label={t('New request')} /> : null}
      />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          {request ? (
            <>
              <Card style={styles.summary}>
                <View style={styles.chips}>
                  <View style={styles.chip}>
                    <View style={styles.chipDot} />
                    <AppText weight="semibold" style={styles.chipLabel}>
                      {t('New request')}
                    </AppText>
                  </View>
                  <BookingTypeTag
                    type={bookingTypeOf(request.slot !== null)}
                    style={styles.typeTag}
                  />
                </View>
                <AppText weight="semibold" style={styles.summaryTitle}>
                  {withDots(
                    t('Received {received} ▪ {name}', {
                      received: t(request.received),
                      name: t(BOOKING_TYPES[bookingTypeOf(request.slot !== null)].name),
                    }),
                  )}
                </AppText>
                <AppText style={styles.summaryNote}>
                  {request.slot
                    ? t('Customer requested time slot')
                    : t('Customer needs help right away')}
                </AppText>
              </Card>

              <Card style={styles.facts}>
                <Fact
                  icon={<WrenchIcon size={15} />}
                  label={t('Category')}
                  value={t(request.category)}
                />
                <Fact
                  icon={<CalendarClockIcon size={16} />}
                  label={t('Requested time')}
                  value={requestedTime(request.slot)}
                />
                <Fact
                  icon={<PinOutlineIcon size={13} />}
                  label={t('Location')}
                  value={request.location}
                />
              </Card>

              <Card style={styles.price}>
                <IconCircle>
                  <PriceTagIcon size={16.4} />
                </IconCircle>
                <View style={styles.factText}>
                  <AppText style={styles.priceNote}>{t('ML estimated starting price')}</AppText>
                  <AppText weight="semibold" style={styles.priceValue}>
                    {request.estimateMaxPkr
                      ? `${formatPkr(request.estimatePkr)} – ${formatPkr(request.estimateMaxPkr).replace('PKR ', '')}`
                      : formatPkr(request.estimatePkr)}
                  </AppText>
                  <AppText style={styles.priceNote}>
                    {t('Default opening offer for negotiation')}
                  </AppText>
                </View>
              </Card>

              <Card style={styles.description}>
                <AppText weight="semibold" style={styles.descriptionTitle}>
                  {t('Job Description')}
                </AppText>
                <View style={styles.descriptionBox}>
                  <AppText style={styles.descriptionText}>{t(request.description)}</AppText>
                </View>
              </Card>

              <View style={styles.note}>
                <InfoIcon size={14.8} color={colors.confirmedIcon} />
                <AppText style={styles.noteText}>
                  {t('Showing interest starts price negotiation; it does not confirm the booking.')}
                </AppText>
              </View>

              <Button label={t('Interested')} onPress={onInterested} style={styles.primary} />
              <Button label={t('Not Interested')} variant="outline" onPress={onNotInterested} />
            </>
          ) : (
            <Card style={styles.empty}>
              <AppText style={styles.emptyText}>{emptyText}</AppText>
            </Card>
          )}
        </ScrollView>
      </View>
      <TabBar active="requests" requestCount={requestCount} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    paddingTop: 17.2,
    paddingHorizontal: spacing.page,
    paddingBottom: 11.4,
    gap: 7.6,
  },

  summary: { paddingTop: 7.8, paddingHorizontal: 9.8, paddingBottom: 7.4 },
  typeTag: { alignSelf: 'center' },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: {
    minHeight: 17.6,
    paddingHorizontal: 6.8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.4,
    borderRadius: 4,
    backgroundColor: colors.mint,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.confirmedIcon },
  chipLabel: { fontSize: 10.4, lineHeight: 14, color: colors.textGreen },
  summaryTitle: { marginTop: 4.6, fontSize: 12.4, lineHeight: 15.6 },
  summaryNote: { fontSize: 11.3, lineHeight: 15.6, color: colors.textMuted },

  facts: { paddingVertical: 7.8, paddingHorizontal: 10.6, gap: 6.9 },
  fact: { flexDirection: 'row', alignItems: 'center' },
  factText: { flex: 1, marginLeft: 7.2 },
  factLabel: { fontSize: 10.5, lineHeight: 15.5, color: colors.textMuted },
  factValue: { fontSize: 12.1, lineHeight: 15.5 },

  price: {
    paddingVertical: 5,
    paddingHorizontal: 10.6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceNote: { fontSize: 10.8, lineHeight: 15.5, color: colors.textMuted },
  priceValue: { fontSize: 12.1, lineHeight: 15.5, color: colors.textGreen },

  description: { paddingTop: 7.2, paddingHorizontal: 10.8, paddingBottom: 9.4 },
  descriptionTitle: { fontSize: 12.3, lineHeight: 16 },
  descriptionBox: {
    minHeight: 29,
    marginTop: 4.4,
    paddingVertical: 5,
    paddingHorizontal: 8.6,
    justifyContent: 'center',
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 6.5,
    backgroundColor: colors.creamEdge,
  },
  descriptionText: { fontSize: 12.6, lineHeight: 17 },

  note: {
    paddingTop: 6.6,
    paddingBottom: 6.4,
    paddingLeft: 11.6,
    paddingRight: 10,
    flexDirection: 'row',
    gap: 8.2,
    borderRadius: 6,
    backgroundColor: colors.mint,
  },
  noteText: { flex: 1, fontSize: 11.55, lineHeight: 14.7, color: colors.textGreen },

  primary: { marginTop: 2.8 },

  empty: { paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center' },
  emptyText: { fontSize: 11.5, lineHeight: 16, color: colors.textMuted, textAlign: 'center' },
});
