import { Image, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { createStyles, scale } from '../theme';

/** Mockup pixels per dp (756 px wide artboard, 390 dp wide layout). */
const PX = 756 / 390;

/** Traced from the negotiation header, where both shapes are fully visible. */
const CRESCENT =
  'M496 35 C440 37 408 76 408.5 118 C409 190 455 232 530 235 C590 236 645 215 654 174 C630 195 600 200 565 200 C500 198 448 155 448 100 C448 68 466 45 496 35 Z';
const STAR =
  'M592.6 77.4 L612.6 97 L636.4 90 L626 111 L639.8 129.6 L615.6 124.6 L603.6 144 L599.4 119.6 L575 111.4 L596.4 104.4 Z';

type Placement = { x: number; y: number; scaleX: number; scaleY: number };

export type HeaderArtProps = {
  /** Header height on the artboard, in px. */
  height: number;
  crescent: Placement;
  star: Placement;
};

const place = ({ x, y, scaleX, scaleY }: Placement) =>
  `translate(${x} ${y}) scale(${scaleX} ${scaleY})`;

/**
 * Flag artwork behind a header. The texture stretches with the status bar while
 * the crescent and star stay anchored to the header's bottom-right corner.
 */
export function HeaderArt({ height, crescent, star }: HeaderArtProps) {
  return (
    <View style={styles.fill}>
      <Image
        source={require('../../assets/worker/header-texture.jpg')}
        style={styles.texture}
        resizeMode="cover"
        accessible={false}
      />
      <View style={styles.shapes}>
        <Svg width={scale(390)} height={scale(height / PX)} viewBox={`0 0 756 ${height}`}>
          <G fill="#cfc6a6" fillOpacity={0.42}>
            <Path d={CRESCENT} transform={place(crescent)} />
            <Path d={STAR} transform={place(star)} />
          </G>
        </Svg>
      </View>
    </View>
  );
}

const styles = createStyles({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  texture: { position: 'absolute', width: '100%', height: '100%' },
  shapes: { position: 'absolute', right: 0, bottom: 0 },
});
