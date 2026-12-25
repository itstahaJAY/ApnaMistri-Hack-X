import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Card } from '../components/Card';
import { NotificationSection } from '../components/NotificationSection';
import { ScreenBackground } from '../components/ScreenBackground';
import { TabBar, type AppTab } from '../components/TabBar';
import { TitleHeader } from '../components/TitleHeader';
import { bookingTypeOf } from '../data/bookingType';
import type { AppNotification } from '../data/notifications';
import { requestedTime, type BookingRequest, type RequestSession } from '../data/requests';
import { colors, createStyles, spacing } from '../theme';
import { formatPkr } from '../utils/format';

export type RequestItem = { request: BookingRequest; session: RequestSession };

type Props = {
  /** Requests that are neither confirmed nor closed. */
  items: RequestItem[];
  onBack: () => void;
  onOpen: (requestId: string) => void;
  onTabPress: (tab: AppTab) => void;
};

/** What has to happen next in a negotiation. */
function progress({ offer, agreedPricePkr, proposal, hold }: RequestSession) {
  if (hold?.status === 'waiting') return t('Customer said “Not yet” ▪ Waiting for their new time');
  if (hold?.status === 'proposed') return t('Customer proposed a new time');
  if (hold?.status === 'expired') return t('No new time from the customer');
  if (proposal) return t('Time sent ▪ Waiting for customer approval');
  if (agreedPricePkr !== null)
    return t('Price agreed: {price} ▪ Schedule pending', { price: formatPkr(agreedPricePkr) });
  if (!offer) return t('Send your opening offer');
  return offer.from === 'customer'
    ? t('Customer offered {price}', { price: formatPkr(offer.amountPkr) })
    : t('You offered {price} ▪ Waiting for customer', { price: formatPkr(offer.amountPkr) });
}

function toCard({ request, session }: RequestItem): AppNotification {
  const isNew = session.status === 'new';
  return {
    id: request.id,
    targetId: request.id,
    section: 'today',
    kind: !isNew ? 'counteroffer' : request.slot ? 'scheduledRequest' : 'urgentRequest',
    bookingType: bookingTypeOf(request.slot !== null),
    title: isNew ? t(request.description) : `${request.customerName}: ${t(request.description)}`,
    time: request.received,
    lines: [
      { text: `${t(request.category)} ▪ ${requestedTime(session.slot)}`, strong: true },
      { text: request.location, pin: true },
      {
        text: isNew
          ? t('From {price}', { price: formatPkr(request.estimatePkr) })
          : progress(session),
      },
    ],
    action: isNew ? t('View request') : t('Open chat'),
    unread: isNew,
  };
}

/** Everything the worker still has to answer or settle with a customer. */
export function RequestsScreen({ items, onBack, onOpen, onTabPress }: Props) {
  const fresh = items.filter(({ session }) => session.status === 'new');
  const open = items.filter(({ session }) => session.status !== 'new');
  return (
    <View style={styles.screen}>
      <TitleHeader title={t('Requests')} onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <NotificationSection
            title={t('New requests')}
            note={t('{count} new', { count: fresh.length })}
            items={fresh.map(toCard)}
            onOpen={({ targetId }) => onOpen(targetId)}
          />
          <NotificationSection
            title={t('In negotiation')}
            items={open.map(toCard)}
            onOpen={({ targetId }) => onOpen(targetId)}
          />
          {items.length === 0 ? (
            <Card style={styles.empty}>
              <AppText style={styles.emptyText}>{t('No requests right now.')}</AppText>
            </Card>
          ) : null}
        </ScrollView>
      </View>
      <TabBar active="requests" requestCount={fresh.length} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    paddingTop: 17.6,
    paddingHorizontal: spacing.page,
    paddingBottom: 18,
    gap: 17.2,
  },
  empty: { paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center' },
  emptyText: { fontSize: 11.5, lineHeight: 16, color: colors.textMuted, textAlign: 'center' },
});
