import type { ChatMessage } from '../data/job';
import { photoUrl } from '../services/api';
import { formatClock } from '../utils/format';
import type { LiveMessage } from './server';

export const toMessage = ({ id, from, text, note, image, sentAt }: LiveMessage): ChatMessage => ({
  id,
  from,
  text,
  note,
  image: image && {
    uri: photoUrl(image.path),
    width: image.width,
    height: image.height,
  },
  sentAt,
  time: formatClock(sentAt),
});
