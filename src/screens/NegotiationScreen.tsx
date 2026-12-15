import { useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { ActionCard } from '../components/ActionCard';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { Card } from '../components/Card';
import { ChatComposer } from '../components/ChatComposer';
import { ChatHeader, chatHeaderText } from '../components/ChatHeader';
import { MessageBubble } from '../components/MessageBubble';
import { NewTimeCard } from '../components/NewTimeCard';
import { PriceBiddingCard } from '../components/PriceBiddingCard';
import { ProposeTimeSheet } from '../components/ProposeTimeSheet';
import { SchedulePendingCard, TimeProposalCard } from '../components/ScheduleCards';
import { ScreenBackground } from '../components/ScreenBackground';
import { SystemPill } from '../components/SystemPill';
import { ArrowRightIcon } from '../components/icons';
import {
  CalendarClockIcon,
  CalendarOutlineIcon,
  HourglassIcon,
  LockSolidIcon,
  PinOutlineIcon,
  PriceTagIcon,
  TickIcon,
} from '../components/workerIcons';
import { bookingTypeOf } from '../data/bookingType';
import type { ChatImage } from '../data/job';
import { requestedTime, type BookingRequest, type RequestSession } from '../data/requests';
import { formatSlot, type Availability, type TimeSlot } from '../data/schedule';
import { colors, createStyles, fonts, radii, spacing } from '../theme';
import { formatPkr } from '../utils/format';

type Props = {
  request: BookingRequest;
  session: RequestSession;
  availability: Availability;
  /** Why the worker is not free at a time, or null. */
  findConflict: (slot: TimeSlot) => string | null;
  onBack: () => void;
  onSend: (text: string, image?: ChatImage) => void;
  onAcceptOffer: () => void;
  onSendOffer: (amountPkr: number) => void;
  onCannotAgree: () => void;
  onProposeTime: (slot: TimeSlot) => void;
  onAcceptNewTime: () => void;
  onAskForAnotherTime: () => void;
  onContactSupport: () => void;
};

function statusText({ status, agreedPricePkr }: RequestSession, estimatePkr: number) {
  if (status === 'ended') {
    return agreedPricePkr === null
      ? t('Negotiation ended · No price agreed')
      : t('Request ended · No time agreed');
  }
  if (agreedPricePkr === null)
    return t('Starting price: {price} · Not agreed yet', { price: formatPkr(estimatePkr) });
  return t('Price agreed: {price} · Schedule pending', { price: formatPkr(agreedPricePkr) });
}

/** Price, then time: both have to be agreed before the booking is confirmed. */
export function NegotiationScreen({
  request,
  session,
  availability,
  findConflict,
  onBack,
  onSend,
  onAcceptOffer,
  onSendOffer,
  onCannotAgree,
  onProposeTime,
  onAcceptNewTime,
  onAskForAnotherTime,
  onContactSupport,
}: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const { status, offer, slot, proposal, hold, messages, agreedPricePkr } = session;
  const showNewest = () => scroll.current?.scrollToEnd({ animated: true });
  const avatar = request.chatAvatar ?? request.avatar;
  const negotiating = status === 'negotiating';
  const timedOut = status === 'ended' && agreedPricePkr !== null;
  // After "Not yet" it is the customer's turn, so an open time picker closes.
  const canPropose = status === 'priceAgreed' && (!hold || hold.status === 'expired');
  if (sheetOpen && !canPropose) setSheetOpen(false);

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ChatHeader large avatar={avatar} onBack={onBack}>
        <View style={styles.nameRow}>
          <AppText
            accessibilityRole="header"
            numberOfLines={1}
            style={[chatHeaderText.name, styles.name]}
          >
            {request.customerName}
          </AppText>
          <View style={styles.online} accessible accessibilityLabel={t('Online')} />
        </View>
        <AppText numberOfLines={1} style={chatHeaderText.detail}>
          {t('Customer · {category} (Job #{jobNumber})', {
            category: t(request.category),
            jobNumber: request.jobNumber,
          })}
        </AppText>
        <View style={styles.tags}>
          <View style={styles.statusPill}>
            <AppText weight="semibold" style={styles.statusLabel}>
              {t('Price Negotiation')}
            </AppText>
          </View>
          <BookingTypeTag type={bookingTypeOf(request.slot !== null)} style={styles.typeTag} />
        </View>
      </ChatHeader>

      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScrollView
          ref={scroll}
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          // The card below can grow too, so the newest message stays above it.
          onLayout={showNewest}
          onContentSizeChange={showNewest}
        >
          <Card style={styles.details}>
            <View style={styles.detailRow}>
              <PinOutlineIcon size={11.8} />
              <AppText weight="semibold" style={styles.detailText}>
                {request.location} · {requestedTime(slot)}
              </AppText>
            </View>
            <View style={styles.detailRow}>
              <CalendarOutlineIcon size={12} mark="dots" />
              <AppText style={styles.detailText}>
                {t(request.service)} · {t(request.description)}
              </AppText>
            </View>
          </Card>

          <View style={styles.agreed}>
            {timedOut ? (
              <LockSolidIcon size={9.4} />
            ) : agreedPricePkr === null ? (
              <PriceTagIcon size={11.4} />
            ) : (
              <TickIcon size={9.6} />
            )}
            <AppText weight="medium" style={styles.agreedText}>
              {statusText(session, request.estimatePkr)}
            </AppText>
          </View>

          <View style={styles.messages}>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                senderName={request.customerName}
                avatar={avatar}
              />
            ))}
            {negotiating && offer?.from === 'worker' ? (
              <SystemPill
                icon={<HourglassIcon size={8.6} color={colors.textGreen} />}
                text={t('Offer sent: {price} ▪ Waiting for customer', {
                  price: formatPkr(offer.amountPkr),
                })}
              />
            ) : null}
            {negotiating && offer?.from !== 'worker' ? (
              <PriceBiddingCard
                key={offer?.amountPkr}
                customerOffer={offer}
                suggestedPkr={request.estimatePkr}
                onAccept={onAcceptOffer}
                onSend={onSendOffer}
                onCannotAgree={onCannotAgree}
              />
            ) : null}
            {proposal ? <TimeProposalCard slot={proposal} service={request.service} /> : null}
            {status === 'ended' ? (
              <SystemPill
                icon={<LockSolidIcon size={8.4} />}
                text={
                  timedOut
                    ? t('This chat is closed because no time was proposed.')
                    : t('This chat is closed because no price was agreed.')
                }
              />
            ) : null}
          </View>
        </ScrollView>

        {status === 'priceAgreed' && slot ? (
          <View style={styles.pinned}>
            {hold ? (
              <NewTimeCard
                hold={hold}
                slot={slot}
                customerName={request.customerName}
                notYetCount={session.notYetCount}
                missedReplies={session.missedReplies}
                findConflict={findConflict}
                onAccept={onAcceptNewTime}
                onAskForAnother={onAskForAnotherTime}
                onRequestAgain={onProposeTime}
                onPropose={() => setSheetOpen(true)}
                onContactSupport={onContactSupport}
              />
            ) : proposal ? (
              <ActionCard
                icon={<CalendarClockIcon size={18} color={colors.green} />}
                title={t('Waiting for the customer')}
                text={t('They have to approve {slot}.', { slot: formatSlot(proposal) })}
                action={t('Change time')}
                fontSize={9.6}
                trailing={<ArrowRightIcon size={8.8} />}
                onPress={() => setSheetOpen(true)}
              />
            ) : (
              <SchedulePendingCard
                slot={slot}
                conflict={findConflict(slot)}
                onSend={() => onProposeTime(slot)}
                onPropose={() => setSheetOpen(true)}
              />
            )}
          </View>
        ) : null}
        {timedOut ? (
          <View style={styles.pinned}>
            <ActionCard
              icon={<LockSolidIcon size={13} />}
              title={t('Request ended')}
              text={t(
                '{customerName} missed {missedReplies} replies. This doesn’t count against you.',
                { customerName: request.customerName, missedReplies: session.missedReplies },
              )}
              action={t('Contact support')}
              fontSize={9.6}
              onPress={onContactSupport}
            />
          </View>
        ) : null}
        {status === 'ended' ? (
          <SafeAreaView edges={['bottom']} />
        ) : (
          <ChatComposer onSend={onSend} />
        )}
      </KeyboardAvoidingView>

      {slot ? (
        <ProposeTimeSheet
          visible={sheetOpen && canPropose}
          currentSlot={slot}
          availability={availability}
          findConflict={findConflict}
          onClose={() => setSheetOpen(false)}
          onSend={(next) => {
            onProposeTime(next);
            setSheetOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },

  name: { fontFamily: fonts.semibold },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5.6 },
  online: { width: 7.8, height: 7.8, borderRadius: 3.9, backgroundColor: colors.online },
  tags: { marginTop: 3.8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  typeTag: { alignSelf: 'center' },
  statusPill: {
    minHeight: 18,
    paddingHorizontal: 7.8,
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.creamText,
  },
  statusLabel: { fontSize: 10.3, lineHeight: 14, color: colors.textGreen },

  content: { paddingTop: 17.2, paddingBottom: 10 },
  details: {
    marginHorizontal: spacing.page,
    paddingVertical: 10.8,
    paddingHorizontal: 11,
    gap: 3.8,
  },
  detailRow: { minHeight: 16, flexDirection: 'row', alignItems: 'center', gap: 8.4 },
  detailText: { flexShrink: 1, fontSize: 11.1, lineHeight: 16 },
  agreed: {
    minHeight: 23.4,
    maxWidth: '92%',
    marginTop: 15.4,
    paddingHorizontal: 9,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6.4,
    borderWidth: 0.8,
    borderColor: colors.sage,
    borderRadius: 5.4,
    backgroundColor: colors.mint,
  },
  agreedText: { flexShrink: 1, fontSize: 10, lineHeight: 14, color: colors.textGreen },
  messages: { marginTop: 13, marginHorizontal: spacing.chat, gap: 8 },
  pinned: { paddingHorizontal: 10.6, paddingBottom: 9.4 },
});
