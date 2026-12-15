import { Fragment } from 'react';
import { Text } from 'react-native';

import { scale } from '../theme';

const NBSP = '\u00a0';

/** Draws each "▪" in `text` at the small size used between details in the mockups. */
export function withDots(text: string) {
  // A time and the detail after a dot are kept together when the line wraps.
  const joined = text.replace(/ (?=[AP]M\b)/g, NBSP).replace(/▪ /g, `▪${NBSP}`);
  return joined.split('▪').map((part, index) => (
    <Fragment key={index}>
      {index > 0 ? <Text style={{ fontSize: scale(7.4) }}>▪</Text> : null}
      {part}
    </Fragment>
  ));
}
