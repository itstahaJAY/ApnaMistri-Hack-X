import { hasChat, isClosed, type Booking } from '../data/bookings';
import type { ChatMessage } from '../data/job';
import type { SupportQuery } from '../data/support';
import { useCustomer } from './CustomerProvider';

type ChatSummary = {
  last: ChatMessage | null;
  unread: boolean;
  /** Read-only: the job is completed, or the request ended. */
  closed: boolean;
};

/** With a worker about a booking, or with Admin about an accepted support query. */
export type Chat = ChatSummary &
  ({ kind: 'worker'; booking: Booking } | { kind: 'support'; query: SupportQuery });

/** ID of the booking or the support query. */
export const chatId = (chat: Chat) => (chat.kind === 'worker' ? chat.booking.id : chat.query.id);

/** Every conversation, the latest message first. */
export function useChats(): Chat[] {
  const { bookings, supportQueries, notifications } = useCustomer();
  const about = ({ id, messages }: Booking | SupportQuery) => ({
    last: messages.at(-1) ?? null,
    unread: notifications.some((item) => item.unread && item.targetId === id),
  });

  const chats: Chat[] = [
    ...bookings.filter(hasChat).map((booking) => ({
      kind: 'worker' as const,
      booking,
      ...about(booking),
      closed: isClosed(booking) || booking.job.stage === 'completed',
    })),
    // There is no chat before Admin accepts the query.
    ...supportQueries
      .filter(({ status }) => status === 'accepted')
      .map((query) => ({ kind: 'support' as const, query, ...about(query), closed: false })),
  ];
  return chats.sort((a, b) => (b.last?.sentAt ?? 0) - (a.last?.sentAt ?? 0));
}

/** For the counter on the Messages tab. */
export const useUnreadChatCount = () => useChats().filter(({ unread }) => unread).length;
