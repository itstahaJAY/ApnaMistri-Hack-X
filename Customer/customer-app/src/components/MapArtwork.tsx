import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors, createStyles } from '../theme';

/** x, y, width and height of the parks and buildings. */
const BLOCKS = [
  [28, 24, 78, 46],
  [270, 16, 84, 48],
  [44, 166, 84, 50],
  [284, 162, 70, 54],
  [150, 96, 60, 30],
];
const ROADS = 'M-10 96 L400 48 M-10 150 L400 206 M108 -10 L62 250 M268 -10 L312 250';
const LANES =
  'M-10 34 L400 150 M-10 226 L400 108 M190 -10 L176 250 M228 66 L238 250 M12 -10 L24 250';

/** BACKEND(maps): drawn streets that fill the parent. Replace with a real map. */
export function MapArtwork() {
  return (
    <View style={styles.fill}>
      <Svg width="100%" height="100%" viewBox="0 0 390 240" preserveAspectRatio="xMidYMid slice">
        <Rect width={390} height={240} fill={colors.mapLand} />
        {BLOCKS.map(([x, y, width, height], index) => (
          <Rect
            key={index}
            x={x}
            y={y}
            width={width}
            height={height}
            rx={4}
            fill={index % 2 ? colors.mapBlock : colors.mint}
          />
        ))}
        <Path d={LANES} stroke={colors.hairline} strokeWidth={5} fill="none" />
        <Path d={LANES} stroke={colors.mapRoad} strokeWidth={3.6} fill="none" />
        <Path d={ROADS} stroke={colors.hairline} strokeWidth={11} fill="none" />
        <Path d={ROADS} stroke={colors.mapRoad} strokeWidth={9} fill="none" />
      </Svg>
    </View>
  );
}

const styles = createStyles({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' },
});
