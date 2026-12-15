import { ScrollView, View } from 'react-native';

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
  if (hold?.status === 'waiting') return 'Customer said “Not yet” ▪ Waiting for their new time';
  if (hold?.status === 'proposed') return 'Customer proposed a new time';
  if (hold?.status === 'expired') return 'No new time from the customer';
  if (proposal) return 'Time sent ▪ Waiting for customer approval';
  if (agreedPricePkr !== null) return `Price agreed: ${formatPkr(agreedPricePkr)} ▪ Schedule pending`;
  if (!offer) return 'Send your opening offer';
  return offer.from === 'customer'
    ? `Customer offered ${formatPkr(offer.amountPkr)}`
    : `You offered ${formatPkr(offer.amountPkr)} ▪ Waiting for customer`;
}

function toCard({ request, session }: RequestItem): AppNotification {
  const isNew = session.status === 'new';
  return {
    id: request.id,
    targetId: request.id,
    section: 'today',
    kind: !isNew ? 'counteroffer' : request.slot ? 'scheduledRequest' : 'urgentRequest',
    bookingType: bookingTypeOf(request.slot !== null),
    title: isNew ? request.description : `${request.customerName}: ${request.description}`,
    time: request.received,
    lines: [
      { text: `${request.category} ▪ ${requestedTime(session.slot)}`, strong: true },
      { text: request.location, pin: true },
      {
        text: isNew ? `From ${formatPkr(request.estimatePkr)}` : progress(session),
      },
    ],
    action: isNew ? 'View request' : 'Open chat',
    unread: isNew,
  };
}

/** Everything the worker still has to answer or settle with a customer. */
export function RequestsScreen({ items, onBack, onOpen, onTabPress }: Props) {
  const fresh = items.filter(({ session }) => session.status === 'new');
  const open = items.filter(({ session }) => session.status !== 'new');
  return (
    <View style={styles.screen}>
      <TitleHeader title="Requests" onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <NotificationSection
            title="New requests"
            note={`${fresh.length} new`}
            items={fresh.map(toCard)}
            onOpen={({ targetId }) => onOpen(targetId)}
          />
          <NotificationSection
            title="In negotiation"
            items={open.map(toCard)}
            onOpen={({ targetId }) => onOpen(targetId)}
          />
          {items.length === 0 ? (
            <Card style={styles.empty}>
              <AppText style={styles.emptyText}>No requests right now.</AppText>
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
