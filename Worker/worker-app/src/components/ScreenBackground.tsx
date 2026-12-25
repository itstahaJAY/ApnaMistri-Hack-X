import { Image } from 'react-native';

import { createStyles } from '../theme';

/** Parchment texture that fills its parent. */
export function ScreenBackground() {
  return (
    <Image
      source={require('../../assets/bookings/parchment-bg.jpg')}
      style={styles.image}
      resizeMode="cover"
      accessible={false}
    />
  );
}

const styles = createStyles({
  image: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
