import { t } from '../i18n';
import { Button } from '../components/Button';
import { ChatCard } from '../components/ChatCard';
import { ChatLayout } from '../components/ChatLayout';
import { MdIcon } from '../components/MdIcon';
import { PriceBiddingCard, suggestedCounter } from '../components/PriceBiddingCard';
import { SystemPill } from '../components/SystemPill';
import type { NewBooking } from '../data/bookings';
import type { ChatImage } from '../data/job';
import { firstName } from '../data/workers';
import { colors, createStyles, radii } from '../theme';
import { formatPkr } from '../utils/format';

type Props = {
  /** The job, and the messages so far. Nothing is booked yet. */
  talk: Pick<NewBooking, 'worker' | 'category' | 'location' | 'slot' | 'description' | 'messages'>;
  /** The customer's counteroffer, or null while they have not made one. */
  counterPkr: number | null;
  /** The worker accepted the counteroffer. */
  agreed: boolean;
  onBack: () => void;
  onSend: (text: string, image?: ChatImage) => void;
  onOffer: (amountPkr: number) => void;
  /** Accepts a price and books the worker. */
  onConfirm: (amountPkr: number) => void;
  onCannotAgree: () => void;
};

/** Price talk with the worker whose urgent offer was accepted. */
export function NegotiationScreen({
  talk,
  counterPkr,
  agreed,
  onBack,
  onSend,
  onOffer,
  onConfirm,
  onCannotAgree,
}: Props) {
  const { worker } = talk;
  const name = firstName(worker);

  return (
    <ChatLayout
      large
      booking={{ ...talk, type: 'urgent' }}
      onBack={onBack}
      onSend={onSend}
      note={
        <SystemPill
          icon={<MdIcon name="lock-outline" size={12} color={colors.green} />}
          text={t('Other offers are paused while you talk to {name}', { name })}
        />
      }
    >
      {counterPkr === null ? (
        <PriceBiddingCard
          workerOfferPkr={worker.offerPkr}
          suggestedPkr={suggestedCounter(worker.offerPkr)}
          onAccept={() => onConfirm(worker.offerPkr)}
          onSend={onOffer}
          onCannotAgree={onCannotAgree}
        />
      ) : agreed ? (
        <ChatCard
          icon="check-decagram"
          iconColor={colors.confirmedIcon}
          title={t('{name} accepted {price}', { name, price: formatPkr(counterPkr) })}
        >
          <Button
            label={t('Confirm booking')}
            onPress={() => onConfirm(counterPkr)}
            style={styles.button}
          />
          <Button
            label={t('Can’t agree, find another worker')}
            variant="sand"
            onPress={onCannotAgree}
            style={styles.button}
          />
        </ChatCard>
      ) : (
        <SystemPill
          icon={<MdIcon name="clock-outline" size={12} color={colors.green} />}
          text={t('{price} sent. Waiting for {name}…', { price: formatPkr(counterPkr), name })}
        />
      )}
    </ChatLayout>
  );
}

const styles = createStyles({
  button: { minHeight: 38, marginTop: 8, borderRadius: radii.pill },
});
