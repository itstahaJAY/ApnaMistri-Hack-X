import { useState } from 'react';
import { View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { ChatCard, chatCardText } from '../components/ChatCard';
import { ChatLayout } from '../components/ChatLayout';
import { DateTimePicker } from '../components/DateTimePicker';
import { MdIcon } from '../components/MdIcon';
import { PriceBiddingCard, suggestedCounter } from '../components/PriceBiddingCard';
import { SystemPill } from '../components/SystemPill';
import { MissedTimeCard, NewTimeCard, TimeProposalCard } from '../components/TimeCards';
import { SUPPORT_AFTER_NOT_YET, type Booking } from '../data/bookings';
import type { ChatImage } from '../data/job';
import { firstName } from '../data/workers';
import { colors, createStyles, radii } from '../theme';
import { dateOf, type TimeSlot } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';

type Props = {
  /** A scheduled request the worker is interested in, or one that ended. */
  booking: Booking;
  onBack: () => void;
  onSend: (text: string, image?: ChatImage) => void;
  onAcceptOffer: () => void;
  onSendOffer: (amountPkr: number) => void;
  onCannotAgree: () => void;
  onAcceptTime: () => void;
  onNotYet: () => void;
  onProposeTime: (slot: TimeSlot) => void;
  onChooseAnother: () => void;
  onContactSupport: () => void;
};

/** Price, then time: both have to be agreed before a scheduled booking is confirmed. */
export function RequestChatScreen({
  booking,
  onBack,
  onSend,
  onAcceptOffer,
  onSendOffer,
  onCannotAgree,
  onAcceptTime,
  onNotYet,
  onProposeTime,
  onChooseAnother,
  onContactSupport,
}: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { status, offer, proposal, hold, slot, agreedPricePkr, missedReplies } = booking;
  const name = firstName(booking.worker);
  const ended = status === 'ended';
  const offerSupport =
    status === 'timePending' && (missedReplies > 0 || booking.notYetCount >= SUPPORT_AFTER_NOT_YET);
  const canPropose = hold?.status === 'waiting';
  // The countdown can end while a time is being chosen.
  if (sheetOpen && !canPropose) setSheetOpen(false);

  const waiting = (text: string) => (
    <SystemPill icon={<MdIcon name="clock-outline" size={12} color={colors.green} />} text={text} />
  );

  const price = () =>
    offer?.from === 'worker' ? (
      <PriceBiddingCard
        key={offer.amountPkr}
        workerOfferPkr={offer.amountPkr}
        suggestedPkr={suggestedCounter(offer.amountPkr)}
        onAccept={onAcceptOffer}
        onSend={onSendOffer}
        onCannotAgree={onCannotAgree}
      />
    ) : (
      waiting(
        offer
          ? t('Waiting for {name} to answer your price', { name })
          : t('Waiting for {name} to send a price', { name }),
      )
    );

  const time = () => {
    if (proposal) {
      return (
        <TimeProposalCard
          workerName={name}
          proposal={proposal}
          requested={slot}
          onAccept={onAcceptTime}
          onNotYet={onNotYet}
        />
      );
    }
    switch (hold?.status) {
      case 'waiting':
        return (
          <NewTimeCard
            workerName={name}
            deadline={hold.deadline}
            again={hold.attempt > 1}
            missedReplies={missedReplies}
            onChoose={() => setSheetOpen(true)}
          />
        );
      case 'proposed':
        return waiting(t('Waiting for {name} to answer your new time', { name }));
      case 'expired':
        return <MissedTimeCard workerName={name} missedReplies={missedReplies} />;
      default:
        return waiting(t('Waiting for {name} to send a time', { name }));
    }
  };

  return (
    <>
      <ChatLayout
        large
        booking={booking}
        closed={ended}
        onBack={onBack}
        onSend={onSend}
        top={
          agreedPricePkr !== null && !ended ? (
            <View style={styles.agreed}>
              <View style={styles.agreedPrice}>
                <AppText weight="bold" style={styles.agreedText}>
                  {t('Price agreed: {price}', { price: formatPkr(agreedPricePkr) })}
                </AppText>
                <MdIcon name="check-decagram" size={16} color={colors.confirmedIcon} />
              </View>
              <AppText style={styles.pending}>{t('The time is still open')}</AppText>
            </View>
          ) : null
        }
      >
        {status === 'negotiating' ? price() : null}
        {status === 'timePending' ? time() : null}
        {offerSupport ? (
          <Button
            label={t('Trouble finding a time? Contact support')}
            variant="sand"
            leading={<MdIcon name="headset" size={15} color={colors.textGreen} />}
            onPress={onContactSupport}
            style={styles.button}
          />
        ) : null}
        {ended ? (
          <ChatCard
            icon="close-circle"
            iconColor={colors.dangerText}
            title={t('This request ended')}
          >
            <AppText style={chatCardText.text}>
              {agreedPricePkr === null
                ? t('You and the worker didn’t agree on a price.')
                : t('No new time was proposed {missedReplies} times.', { missedReplies })}{' '}
              {t('Your search is saved, so you can choose another worker.')}
            </AppText>
            <Button
              label={t('Choose another worker')}
              onPress={onChooseAnother}
              style={styles.button}
            />
            {agreedPricePkr === null ? null : (
              <Button
                label={t('Contact support')}
                variant="outline"
                onPress={onContactSupport}
                style={styles.button}
              />
            )}
          </ChatCard>
        ) : null}
      </ChatLayout>

      <BottomSheet
        visible={sheetOpen && canPropose}
        title={t('Propose a new time')}
        onClose={() => setSheetOpen(false)}
      >
        <DateTimePicker
          date={dateOf(slot, new Date())}
          slot={slot}
          refused={hold ? [hold.refused, ...(hold.attempt > 1 ? [slot] : [])] : []}
          action={t('Send to {name}', { name })}
          onApply={(_, next) => {
            setSheetOpen(false);
            onProposeTime(next);
          }}
        />
      </BottomSheet>
    </>
  );
}

const styles = createStyles({
  agreed: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.goldLine,
    borderRadius: radii.panel,
    backgroundColor: colors.creamEdge,
  },
  agreedPrice: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  agreedText: { flexShrink: 1, fontSize: 13, lineHeight: 17.6, color: colors.textGreen },
  pending: { fontSize: 10.4, lineHeight: 14.4, color: colors.textMuted },
  button: { minHeight: 38, marginTop: 8, borderRadius: radii.pill },
});
