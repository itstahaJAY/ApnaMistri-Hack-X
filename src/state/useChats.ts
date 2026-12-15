import type { ImageSourcePropType } from 'react-native';

import { t } from '../i18n';
import { bySchedule } from '../data/bookings';
import { bookingTypeOf, type BookingType } from '../data/bookingType';
import { sampleConversation, type ChatMessage, type JobStage } from '../data/job';
import { requestPath, sampleRequests, type RequestStatus } from '../data/requests';
import { toMinutes } from '../data/schedule';
import { ADMIN_SUPPORT_NAME, describeQuery } from '../data/support';
import { useWorker } from './WorkerProvider';

type ChatSummary = {
  /** Id of the request, booking or support query. */
  id: string;
  name: string;
  /** The job, or what the support query is about. */
  subject: string;
  last: ChatMessage | null;
  unread: boolean;
  /** Read-only: the job is done, or the request ended. */
  closed: boolean;
};

/** With a customer, about a request or a job. */
type CustomerChat = ChatSummary & {
  kind: 'customer';
  avatar: ImageSourcePropType;
  type: BookingType;
  status: string;
  path: ReturnType<typeof requestPath>;
};

/** With Apna Mistri Admin, about one accepted support query. */
type SupportChat = ChatSummary & { kind: 'support'; path: `/support/${string}` };

export type Chat = CustomerChat | SupportChat;

const JOB_STATUS: Record<JobStage, string> = {
  confirmed: 'Confirmed',
  departed: 'On the way',
  arrived: 'Arrived',
  inProgress: 'In progress',
  completionRequested: 'Awaiting confirmation',
  completed: 'Completed',
};

/** A chat starts with "Interested"; a confirmed request continues as a booking. */
const REQUEST_STATUS: Partial<Record<RequestStatus, string>> = {
  negotiating: 'Price negotiation',
  priceAgreed: 'Schedule pending',
  ended: 'Ended',
};

const sentAt = ({ last }: Chat) => last?.sentAt ?? 0;
/** Sample messages only have a clock time. */
const clock = ({ last }: Chat) => (last ? toMinutes(last.time) : -1);

/** Every conversation, the latest first: with customers, and with Admin Support. */
export function useChats() {
  const { bookings, notifications, requestSessions, sessionFor, supportQueries } = useWorker();
  const isUnread = (id: string) =>
    notifications.some((item) => item.unread && item.targetId === id);

  const chats: Chat[] = [];
  for (const request of sampleRequests) {
    const session = requestSessions[request.id];
    const status = REQUEST_STATUS[session.status];
    if (!status) continue;
    chats.push({
      kind: 'customer',
      id: request.id,
      name: request.customerName,
      avatar: request.avatar,
      subject: t(request.description),
      type: bookingTypeOf(request.slot !== null),
      status,
      last: session.messages.at(-1) ?? null,
      unread: isUnread(request.id),
      closed: session.status === 'ended',
      path: requestPath(request.id, session.status),
    });
  }
  for (const query of supportQueries) {
    // There is no chat before Admin accepts the query.
    if (query.status !== 'accepted') continue;
    chats.push({
      kind: 'support',
      id: query.id,
      name: ADMIN_SUPPORT_NAME,
      subject: describeQuery(query),
      last: query.messages.at(-1) ?? null,
      unread: isUnread(query.id),
      closed: false,
      path: `/support/${query.id}`,
    });
  }
  for (const booking of [...bookings].sort(bySchedule)) {
    const { stage, sent } = sessionFor(booking.id);
    const earlier = requestSessions[booking.id]?.messages ?? sampleConversation(booking.id);
    chats.push({
      kind: 'customer',
      id: booking.id,
      name: booking.customerName,
      avatar: booking.avatar,
      subject: t(booking.job),
      type: bookingTypeOf(!booking.urgent),
      status: JOB_STATUS[stage],
      last: sent.at(-1) ?? earlier.at(-1) ?? null,
      unread: isUnread(booking.id),
      closed: stage === 'completed',
      path: requestPath(booking.id, 'confirmed'),
    });
  }
  return chats.sort((a, b) => sentAt(b) - sentAt(a) || clock(b) - clock(a));
}
