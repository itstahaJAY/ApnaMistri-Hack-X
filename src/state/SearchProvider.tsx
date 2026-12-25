import { createContext, use, useState, type ReactNode } from 'react';

import type { Booking } from '../data/bookings';
import type { BookingType } from '../data/bookingType';
import type { Category } from '../data/categories';
import type { Search } from '../data/search';
import type { Worker } from '../data/workers';
import { bookableDays, formatDay, formatSlot, urgentWindows } from '../utils/bookingTimes';

type SearchState = {
  search: Search;
  update: (changes: Partial<Search>) => void;
  /** Drops a worker's offer. False when no other offer is left. */
  removeOffer: (worker: Worker) => boolean;
};

const SearchContext = createContext<SearchState | null>(null);

type Props = {
  type: BookingType;
  category: Category | null;
  /** The customer's saved address. */
  address: string;
  /** Continues this search instead of starting an empty one. */
  resumed: Search | null;
  children: ReactNode;
};

/** One search. It starts with the booking flow and is gone when the flow closes. */
export function SearchProvider({ type, category, address, resumed, children }: Props) {
  const [search, setSearch] = useState<Search>(() => {
    if (resumed) return resumed;
    const now = new Date();
    const tomorrow = bookableDays(now)[1];
    return {
      type,
      category,
      location: address,
      urgentWindow: urgentWindows(now)[0],
      date: tomorrow,
      scheduledWindow: {
        day: formatDay(tomorrow),
        from: '10:00 AM',
        to: '12:00 PM',
      },
      description: '',
      offers: [],
      worker: null,
      slot: null,
      closed: [],
      replaces: null,
    };
  });

  const update = (changes: Partial<Search>) =>
    setSearch((current) => {
      const next = { ...current, ...changes };
      // A worker who declined one job or time may well take another.
      const same =
        next.category === current.category &&
        formatSlot(next.scheduledWindow) === formatSlot(current.scheduledWindow);
      return same ? next : { ...next, closed: [] };
    });

  const removeOffer = (worker: Worker) => {
    const offers = search.offers.filter((item) => item.id !== worker.id);
    update({ offers });
    return offers.length > 0;
  };

  return <SearchContext value={{ search, update, removeOffer }}>{children}</SearchContext>;
}

export function useSearch() {
  const state = use(SearchContext);
  if (!state) throw new Error('useSearch needs a SearchProvider');
  return state;
}

/** The search of a request that did not work out, without the worker it was sent to. */
export const resumeSearch = ({ id, search, worker, description, status }: Booking): Search => ({
  ...search,
  description,
  closed: [
    ...search.closed,
    {
      workerId: worker.id,
      reason: status === 'declined' ? 'declined' : 'ended',
    },
  ],
  worker: null,
  slot: null,
  replaces: id,
});
