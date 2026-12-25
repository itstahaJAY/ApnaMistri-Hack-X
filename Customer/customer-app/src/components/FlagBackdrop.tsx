import { Image, View } from 'react-native';

import { colors, createStyles } from '../theme';

/** Flag artwork in the top-right corner of a light header, faded into the parchment. */
export function FlagBackdrop() {
  return (
    <View style={styles.fill}>
      <View style={styles.art}>
        <Image
          source={require('../../assets/customer/header-motif.png')}
          style={styles.image}
          resizeMode="cover"
          accessible={false}
        />
        <View style={styles.fadeLeft} />
        <View style={styles.fadeDown} />
      </View>
    </View>
  );
}

const CLEAR = 'rgba(245, 231, 201, 0)';

const styles = createStyles({
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    backgroundColor: colors.parchment,
  },
  art: { position: 'absolute', top: 0, right: 0, width: 264, aspectRatio: 340 / 146 },
  image: { width: '100%', height: '100%' },
  fadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '82%',
    backgroundImage: `linear-gradient(to right, ${colors.parchment}, ${CLEAR})`,
  },
  fadeDown: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    height: '34%',
    backgroundImage: `linear-gradient(to top, ${colors.parchment}, ${CLEAR})`,
  },
});
