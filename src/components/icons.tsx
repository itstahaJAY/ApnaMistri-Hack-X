import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors, scale } from '../theme';

/**
 * Icons traced from the mockup. `size` is the width measured on the mockup, enlarged
 * with the rest of the interface; the height follows from each icon's own viewBox.
 */
type IconProps = { size: number; color?: string };

/** Room around the artwork so anti-aliased strokes are not clipped at fractional sizes. */
const BLEED = 1;

export function IconFrame({
  size,
  box,
  children,
}: {
  size: number;
  box: string;
  children: ReactNode;
}) {
  const [x, y, w, h] = box.split(' ').map(Number);
  const width = scale(size);
  const bleed = (w / width) * BLEED;
  return (
    <Svg
      width={width + BLEED * 2}
      height={(width * h) / w + BLEED * 2}
      viewBox={`${x - bleed} ${y - bleed} ${w + bleed * 2} ${h + bleed * 2}`}
      style={{ margin: -BLEED }}
    >
      {children}
    </Svg>
  );
}

const round = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export function LogoIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="92 82 950 740">
      <Path d="M134 432 L564 126 L1000 432" stroke={color} strokeWidth={70} {...round} />
      <G fill={color}>
        <Path d="M414 336 C450 304 500 276 547 278 C572 284 590 300 640 322 C675 342 688 370 690 402 C692 425 702 435 722 435 C735 435 742 430 753 432 Q778 440 766 466 L668 574 Q654 568 645 555 L628 532 Q619 518 600 518 L535 518 L488 462 Q482 452 490 440 L528 375 Q520 354 490 350 Q455 345 425 350 Z" />
        <Path d="M190 606 Q190 550 245 550 Q294 550 298 608 L470 473 L530 529 L324 714 Q303 728 303 748 V774 Q300 814 262 814 H232 Q190 812 190 768 Z" />
        <Path d="M766 540 L850 606 Q846 550 882 550 Q932 556 932 612 V768 Q930 812 888 812 H862 Q818 810 818 768 V738 Q816 722 804 712 L694 612 Z" />
      </G>
      <G fill={colors.windowGold}>
        <Rect x={491} y={643} width={64} height={63} rx={4} />
        <Rect x={575} y={643} width={64} height={63} rx={4} />
        <Rect x={491} y={728} width={64} height={63} rx={4} />
        <Rect x={575} y={728} width={64} height={63} rx={4} />
      </G>
    </IconFrame>
  );
}

export function HeaderBellIcon({ size, color = colors.white }: IconProps) {
  return (
    <IconFrame size={size} box="45 41 184 212">
      <Circle cx={137} cy={56} r={12} fill={color} />
      <Path
        d="M60 189 H215 C198 172 192 158 191 128 C190 92 168 68 137 68 C106 68 85 92 84 128 C83 158 77 172 60 189 Z"
        stroke={color}
        strokeWidth={13}
        {...round}
      />
      <Path d="M118 215 Q137 247 156 215" stroke={color} strokeWidth={13} {...round} />
    </IconFrame>
  );
}

export function CalendarIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="40 35 212 224">
      <Path d="M97 46 V75 M195 46 V75" stroke={color} strokeWidth={21} {...round} />
      <Path
        fillRule="evenodd"
        fill={color}
        d="M70 60 H222 Q250 60 250 88 V227 Q250 255 222 255 H70 Q42 255 42 227 V88 Q42 60 70 60 Z M66 118 V219 Q66 232 79 232 H215 Q228 232 228 219 V118 Z"
      />
      <G fill={color}>
        <Circle cx={103} cy={157} r={11} />
        <Circle cx={146} cy={157} r={12} />
        <Circle cx={190} cy={156} r={12} />
        <Circle cx={103} cy={195} r={11} />
        <Circle cx={146} cy={195} r={11} />
      </G>
    </IconFrame>
  );
}

export function StarIcon({ size, color = colors.gold }: IconProps) {
  return (
    <IconFrame size={size} box="33 19 218 214">
      <Path
        d="M142 28 L169 93 L241 99 L187 146 L204 221 L142 183 L80 221 L97 146 L43 99 L115 93 Z"
        fill={color}
        stroke={color}
        strokeWidth={11}
        strokeLinejoin="round"
      />
    </IconFrame>
  );
}

export function ClockIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="32 24 226 226">
      <Circle cx={145} cy={137} r={104} stroke={color} strokeWidth={17} fill="none" />
      <Path d="M145 84 V141 L186 168" stroke={color} strokeWidth={17} {...round} />
    </IconFrame>
  );
}

export function PinIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="60 23 168 220">
      <Path
        fillRule="evenodd"
        fill={color}
        d="M144 25 C97 25 62 61 62 106 C62 154 105 192 144 241 C183 192 226 154 226 106 C226 61 191 25 144 25 Z M144 79 A33 33 0 1 0 144 145 A33 33 0 1 0 144 79 Z"
      />
    </IconFrame>
  );
}

export function CoinsIcon({ size, color = colors.gold }: IconProps) {
  return (
    <IconFrame size={size} box="23 36 236 228">
      <G fill={color}>
        <Ellipse cx={110} cy={70} rx={80} ry={33} />
        <Path d="M30 96 Q48 119 110 119 Q172 119 190 96 V116 Q170 150 110 150 Q48 150 30 124 Z" />
        <Path d="M30 148 Q50 167 128 167 V195 Q52 200 30 176 Z" />
        <Path d="M25 194 Q46 214 128 213 V241 Q48 246 25 218 Z" />
        <Ellipse cx={201} cy={158} rx={54} ry={25} />
        <Path d="M147 181 Q163 200 201 200 Q239 200 255 181 V197 Q240 221 201 221 Q160 221 147 202 Z" />
        <Path d="M145 217 Q162 237 201 237 Q239 237 255 217 V235 Q239 262 201 262 Q158 260 145 236 Z" />
      </G>
    </IconFrame>
  );
}

export function InfoIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="36 33 222 222">
      <Circle cx={147} cy={144} r={102} stroke={color} strokeWidth={16} fill="none" />
      <Circle cx={149} cy={97} r={13} fill={color} />
      <Path d="M131 131 H151 V190 M130 190 H169" stroke={color} strokeWidth={14} {...round} />
    </IconFrame>
  );
}

export function MessageIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="25 32 234 226">
      <Path
        d="M37 249 C56 238 62 216 54 193 C41 171 37 152 38 136 C42 82 89 42 146 42 C204 42 250 84 250 140 C250 197 205 238 147 238 C134 238 123 236 111 232 C88 241 64 250 37 249 Z"
        stroke={color}
        strokeWidth={18}
        {...round}
      />
    </IconFrame>
  );
}

export function CheckCircleIcon({
  size,
  color = colors.confirmedIcon,
  tick = colors.confirmedTick,
}: IconProps & { tick?: string }) {
  return (
    <IconFrame size={size} box="0 0 244 244">
      <Circle cx={122} cy={122} r={122} fill={color} />
      <Path
        d="M62 126 L105 167 L184 85"
        stroke={tick}
        strokeWidth={22}
        strokeLinejoin="round"
        fill="none"
      />
    </IconFrame>
  );
}

export function ArrowRightIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="35 65 200 180">
      <Path d="M46 155 H220 M147 78 L223 155 L147 232" stroke={color} strokeWidth={22} {...round} />
    </IconFrame>
  );
}

export function HomeIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="17 22 248 230">
      <Path d="M26 124 L141 32 L257 124" stroke={color} strokeWidth={16} {...round} />
      <Path
        d="M53 108 V226 Q53 240 67 240 H217 Q231 240 231 226 V108 M112 240 V163 Q112 156 119 156 H167 Q174 156 174 163 V240"
        stroke={color}
        strokeWidth={16}
        {...round}
      />
    </IconFrame>
  );
}

export function CalendarSolidIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="40 35 202 212">
      <Path d="M95 46 V70 M186 46 V70" stroke={color} strokeWidth={18} {...round} />
      <Rect x={42} y={54} width={198} height={191} rx={25} fill={color} />
      <Path d="M58 113 H224" stroke={colors.creamEdge} strokeWidth={13} strokeLinecap="round" />
      <G fill={colors.creamEdge}>
        <Circle cx={98} cy={157} r={12} />
        <Circle cx={142} cy={157} r={12} />
        <Circle cx={186} cy={157} r={12} />
        <Circle cx={98} cy={195} r={12} />
        <Circle cx={142} cy={195} r={12} />
      </G>
    </IconFrame>
  );
}

export function BellIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="23 45 156 172">
      <Path d="M88 72 C82 48 120 48 114 72" stroke={color} strokeWidth={13} {...round} />
      <Path
        d="M31 182 H171 C156 166 152 150 152 124 C152 92 130 75 101 75 C72 75 50 92 50 124 C50 150 46 166 31 182 Z"
        stroke={color}
        strokeWidth={13}
        {...round}
      />
      <Path d="M79 188 C80 217 122 217 123 188" stroke={color} strokeWidth={13} {...round} />
    </IconFrame>
  );
}

export function ChatsIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="32 47 220 212">
      <Path
        d="M74 57 H210 Q243 57 243 90 V181 Q243 214 210 214 H172 L150 232 L120 217 L68 249 L83 214 H74 Q41 214 41 181 V90 Q41 57 74 57 Z"
        stroke={color}
        strokeWidth={17}
        {...round}
      />
      <G fill={color}>
        <Circle cx={98} cy={137} r={13} />
        <Circle cx={142} cy={137} r={13} />
        <Circle cx={187} cy={137} r={13} />
      </G>
    </IconFrame>
  );
}

export function ProfileIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="37 45 210 224">
      <Circle cx={142} cy={100} r={47} stroke={color} strokeWidth={16} fill="none" />
      <Path
        d="M46 250 C46 205 90 179 142 179 C195 179 239 205 239 250 Q239 261 228 261 H57 Q46 261 46 250 Z"
        stroke={color}
        strokeWidth={16}
        {...round}
      />
    </IconFrame>
  );
}
