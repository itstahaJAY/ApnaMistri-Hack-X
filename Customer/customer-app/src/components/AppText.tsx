import { Text, type TextProps } from 'react-native';

import { colors, fonts } from '../theme';

type Props = TextProps & { weight?: keyof typeof fonts };

/** Text in the app typeface. Large system font sizes are honoured up to 1.3x. */
export function AppText({ weight = 'regular', style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[{ fontFamily: fonts[weight], color: colors.text }, style]}
    />
  );
}
