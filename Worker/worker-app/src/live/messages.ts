import type { ChatMessage } from '../data/job';
import { photoUrl } from '../services/api';
import { formatClock } from '../utils/format';
import type { LiveMessage } from './server';

export const toMessage = ({ from, stage, image, ...message }: LiveMessage): ChatMessage => ({
  id: message.id,
  text: message.text,
  note: message.note,
  sentAt: message.sentAt,
  // This app writes its own notes about the job, so `system` is left out before.
  from: from === 'system' ? 'customer' : from,
  stage: stage ?? undefined,
  image: image && { ...image, uri: photoUrl(image.path) },
  time: formatClock(message.sentAt),
});
