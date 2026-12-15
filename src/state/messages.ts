import type { ChatImage, ChatMessage } from '../data/job';
import { formatClock } from '../utils/format';

let count = 0;
export const nextId = (prefix: string) => `${prefix}-${Date.now()}-${(count += 1)}`;

export const createMessage = (
  from: ChatMessage['from'],
  text: string,
  image?: ChatImage,
): ChatMessage => {
  const sentAt = Date.now();
  return { id: nextId('message'), from, text, image, sentAt, time: formatClock(sentAt) };
};
