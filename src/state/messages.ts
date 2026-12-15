import type { ChatMessage } from '../data/job';
import { formatClock } from '../utils/format';

let count = 0;
export const nextId = (prefix: string) => `${prefix}-${Date.now()}-${(count += 1)}`;

export const createMessage = (
  from: ChatMessage['from'],
  text: string,
  extra?: Pick<ChatMessage, 'note' | 'stage' | 'image'>,
): ChatMessage => {
  const now = Date.now();
  return { id: nextId('sent'), from, text, time: formatClock(now), sentAt: now, ...extra };
};
