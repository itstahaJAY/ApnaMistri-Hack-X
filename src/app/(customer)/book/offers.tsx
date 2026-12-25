import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import type { Worker } from '../../../data/workers';
import { useLanguage } from '../../../i18n';
import { OffersScreen } from '../../../screens/OffersScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { useSearch } from '../../../state/SearchProvider';
import { goBack, openTab } from '../../../utils/navigation';

export default function OffersRoute() {
  useLanguage();
  const { search, removeOffer } = useSearch();
  const { addBooking } = useCustomer();
  const [sending, setSending] = useState(false);
  const { category } = search;
  if (!category) return <Redirect href="/book" />;

  const request = async (worker: Worker) => {
    if (sending) return;
    setSending(true);
    const { location, description, urgentWindow: slot } = search;
    const id = await addBooking({
      type: 'urgent',
      worker,
      category,
      location,
      slot,
      description: description.trim() || category,
      search: { ...search, worker },
    });
    setSending(false);
    if (id) router.replace(`/request-sent/${id}`);
  };

  return (
    <OffersScreen
      search={search}
      onBack={goBack}
      sending={sending}
      onRequest={request}
      onReject={(worker) => {
        if (!removeOffer(worker)) router.replace('/book/no-workers');
      }}
      onCancel={() => openTab('home')}
    />
  );
}
