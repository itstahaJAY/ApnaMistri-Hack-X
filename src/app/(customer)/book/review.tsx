import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import { useLanguage } from '../../../i18n';
import { ReviewRequestScreen } from '../../../screens/ReviewRequestScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { useSearch } from '../../../state/SearchProvider';
import { goBack } from '../../../utils/navigation';

export default function ReviewRequestRoute() {
  useLanguage();
  const { search, update } = useSearch();
  const { addBooking } = useCustomer();
  const [sending, setSending] = useState(false);
  const { worker, category, location, slot, description } = search;
  if (!worker || !category || !slot) return <Redirect href="/book" />;

  const send = async () => {
    if (sending) return;
    setSending(true);
    const id = await addBooking({
      type: 'scheduled',
      status: 'waiting',
      worker,
      category,
      location,
      slot,
      description: description.trim(),
      agreedPricePkr: null,
      messages: [],
      search,
    });
    setSending(false);
    if (!id) return;
    // Closes the whole flow, so the request cannot be sent twice.
    router.replace(`/request-sent/${id}`);
  };

  return (
    <ReviewRequestScreen
      worker={worker}
      category={category}
      location={location}
      slot={slot}
      description={description}
      onChangeDescription={(text) => update({ description: text })}
      onBack={goBack}
      onSend={send}
    />
  );
}
