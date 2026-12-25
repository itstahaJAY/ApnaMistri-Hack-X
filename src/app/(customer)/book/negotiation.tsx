import { Redirect, router } from 'expo-router';

import { t, useLanguage } from '../../../i18n';
import type { Category } from '../../../data/categories';
import type { Worker } from '../../../data/workers';
import { NegotiationScreen } from '../../../screens/NegotiationScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { createMessage } from '../../../state/messages';
import { useSearch } from '../../../state/SearchProvider';
import { useNegotiation } from '../../../state/useNegotiation';
import { formatPkr } from '../../../utils/format';
import { goBack } from '../../../utils/navigation';

export default function NegotiationRoute() {
  useLanguage();
  const { worker, category } = useSearch().search;
  if (!worker || !category) return <Redirect href="/book" />;
  return <Negotiation worker={worker} category={category} />;
}

function Negotiation({ worker, category }: { worker: Worker; category: Category }) {
  const { search, removeOffer } = useSearch();
  const { addBooking } = useCustomer();
  const { messages, counterPkr, agreed, send, offer } = useNegotiation(worker);
  const { location, urgentWindow: slot, description } = search;

  const confirm = async (amountPkr: number) => {
    const text = t('Agreed. I confirm the booking at {price}.', { price: formatPkr(amountPkr) });
    const id = await addBooking({
      type: 'urgent',
      status: 'confirmed',
      worker,
      category,
      location,
      slot,
      description,
      agreedPricePkr: amountPkr,
      messages: [...messages, createMessage('customer', text)],
      search,
    });
    if (!id) return;
    // Closes the whole flow, so Back does not return to the negotiation.
    router.replace(`/booking/${id}`);
  };

  return (
    <NegotiationScreen
      talk={{ worker, category, location, slot, description, messages }}
      counterPkr={counterPkr}
      agreed={agreed}
      onBack={goBack}
      onSend={send}
      onOffer={offer}
      onConfirm={confirm}
      onCannotAgree={() => {
        if (removeOffer(worker)) goBack();
        else router.dismissTo('/book/no-workers');
      }}
    />
  );
}
