import { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '../theme';
import { IconFrame } from './icons';

/**
 * Icons for the notification, request, profile and job chat screens, traced from
 * their mockups. `size` is the measured width, enlarged with the interface.
 */
type IconProps = { size: number; color?: string };

const round = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

const WRENCH =
  'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z';

/** The letters "PKR" as strokes, spanning x 78-149 and y 99-126. */
const PKR =
  'M78 126 V99 H87 a8 8 0 0 1 0 16 H78 M103 99 V126 M119 99 L104 113 L120 126 M131 126 V99 H141 a8 8 0 0 1 0 16 H131 M140 115 L149 126';

const SEAL =
  'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76';

export function BackIcon({ size, color = colors.white }: IconProps) {
  return (
    <IconFrame size={size} box="78 42 82 148">
      <Path d="M150 52 L88 116 L150 180" stroke={color} strokeWidth={15} {...round} />
    </IconFrame>
  );
}

export function ChevronDownIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="55 84 130 74">
      <Path d="M62 92 L120 150 L178 92" stroke={color} strokeWidth={12} {...round} />
    </IconFrame>
  );
}

export function ChevronRightIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="80 28 90 170">
      <Path d="M90 38 L160 113 L90 188" stroke={color} strokeWidth={17} {...round} />
    </IconFrame>
  );
}

export function CloseIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="48 48 140 140">
      <Path d="M55 55 L181 181 M181 55 L55 181" stroke={color} strokeWidth={12} {...round} />
    </IconFrame>
  );
}

export function PlusIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="28 28 164 164">
      <Path d="M110 35 V185 M35 110 H185" stroke={color} strokeWidth={13} {...round} />
    </IconFrame>
  );
}

export function MinusIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="0 0 24 24">
      <Path d="M3 12 H21" stroke={color} strokeWidth={2.4} {...round} />
    </IconFrame>
  );
}

/** Crossed circle: stop or refuse. */
export function BlockIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="0 0 24 24">
      <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} fill="none" />
      <Path d="M5 5 L19 19" stroke={color} strokeWidth={2} {...round} />
    </IconFrame>
  );
}

export function TickIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="38 46 164 124">
      <Path d="M47 110 L98 160 L192 57" stroke={color} strokeWidth={17} {...round} />
    </IconFrame>
  );
}

export function DoubleTickIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="24 20 196 114">
      <Path
        d="M32 86 L72 125 L155 28 M112 110 L128 125 L212 28"
        stroke={color}
        strokeWidth={14}
        {...round}
      />
    </IconFrame>
  );
}

export function WrenchIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="1.5 1 21.5 21.5">
      <Path d={WRENCH} stroke={color} strokeWidth={1.8} {...round} />
    </IconFrame>
  );
}

export function WrenchClockIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="1.5 1 26.5 26.5">
      <Path d={WRENCH} stroke={color} strokeWidth={1.6} {...round} />
      <Circle cx={21} cy={21} r={5.8} stroke={color} strokeWidth={1.6} fill="none" />
      <Path d="M21 18.2 V21.3 L22.8 22.6" stroke={color} strokeWidth={1.5} {...round} />
    </IconFrame>
  );
}

export function BoltIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="72 58 108 140">
      <Path
        d="M138 66 L80 137 H121 L112 190 L172 117 H131 Z"
        stroke={color}
        strokeWidth={8}
        {...round}
      />
    </IconFrame>
  );
}

export function PkrChatIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="54 60 146 134">
      <Path
        d="M62 163 C71 155 73 147 70 139 C56 118 57 94 75 79 C95 62 131 62 150 79 C171 98 169 129 148 146 C131 158 107 161 91 155 C82 161 72 164 62 163 Z"
        stroke={color}
        strokeWidth={7}
        {...round}
      />
      <Path
        d="M174 114 C194 125 199 146 184 164 C185 172 188 180 192 187 C181 187 171 184 163 179 C145 185 125 181 113 168"
        stroke={color}
        strokeWidth={7}
        {...round}
      />
      <Path d={PKR} stroke={color} strokeWidth={6} {...round} />
    </IconFrame>
  );
}

export function PriceTagIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="56 59 134 132">
      <Path
        d="M63 76 Q63 66 73 66 L110 67 Q117 67 122 72 L181 128 Q187 135 181 142 L139 182 Q132 188 126 182 L67 123 Q63 119 63 112 Z"
        stroke={color}
        strokeWidth={7}
        {...round}
      />
      <Circle cx={90} cy={93} r={6} stroke={color} strokeWidth={5} fill="none" />
      <G transform="translate(137 130) rotate(45) scale(0.8) translate(-113.5 -112.5)">
        <Path d={PKR} stroke={color} strokeWidth={7} {...round} />
      </G>
    </IconFrame>
  );
}

/** Outlined calendar; `mark` picks what is drawn on the page. */
export function CalendarOutlineIcon({
  size,
  color = colors.textGreen,
  mark,
  solidTop = false,
}: IconProps & { mark?: 'check' | 'dots'; solidTop?: boolean }) {
  return (
    <IconFrame size={size} box="69 58 112 126">
      <Rect
        x={75}
        y={75}
        width={100}
        height={103}
        rx={13}
        stroke={color}
        strokeWidth={8}
        fill="none"
      />
      <Path d="M75 105 H175 M103 63 V84 M147 63 V84" stroke={color} strokeWidth={8} {...round} />
      {solidTop ? (
        <Path fill={color} d="M75 105 V88 Q75 75 88 75 H162 Q175 75 175 88 V105 Z" />
      ) : null}
      {mark === 'check' ? (
        <Path d="M106 140 L120 154 L146 126" stroke={color} strokeWidth={8} {...round} />
      ) : null}
      {mark === 'dots' ? (
        <G fill={color}>
          <Circle cx={101} cy={129} r={5.5} />
          <Circle cx={125} cy={129} r={5.5} />
          <Circle cx={149} cy={129} r={5.5} />
          <Circle cx={101} cy={153} r={5.5} />
          <Circle cx={125} cy={153} r={5.5} />
        </G>
      ) : null}
    </IconFrame>
  );
}

export function CalendarClockIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="65 55 130 136">
      <Path
        d="M178 108 V85 Q178 71 164 71 H86 Q71 71 71 85 V162 Q71 176 86 176 H116 M71 104 H178 M99 60 V80 M147 60 V80"
        stroke={color}
        strokeWidth={8}
        {...round}
      />
      <Circle cx={156} cy={153} r={32} stroke={color} strokeWidth={8} fill="none" />
      <Path d="M156 137 V155 L168 163" stroke={color} strokeWidth={8} {...round} />
    </IconFrame>
  );
}

export function PinOutlineIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="69 54 109 132">
      <Path
        d="M124 180 C98 155 75 135 75 107 C75 79 97 60 124 60 C151 60 172 79 172 107 C172 135 149 155 124 180 Z"
        stroke={color}
        strokeWidth={9}
        {...round}
      />
      <Circle cx={124} cy={107} r={18} stroke={color} strokeWidth={9} fill="none" />
    </IconFrame>
  );
}

export function ReceiptStarIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="69 57 128 132">
      <Path
        d="M166 122 V74 Q166 63 155 63 H86 Q75 63 75 74 V180 L86 169 L98 179 L110 169 L121 179 L130 171"
        stroke={color}
        strokeWidth={7}
        {...round}
      />
      <Path d="M98 109 L115 126 L143 94" stroke={color} strokeWidth={7} {...round} />
      <Path
        d="M164 131 L172 149 L191 151 L177 164 L181 183 L164 173 L147 183 L151 164 L137 151 L156 149 Z"
        stroke={color}
        strokeWidth={7}
        {...round}
      />
    </IconFrame>
  );
}

export function HomeSolidIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="32 28 182 176">
      <Path
        fill={color}
        d="M123 31 Q117 31 110 38 L38 101 Q31 111 42 113 H47 V188 Q47 203 62 203 H107 V141 Q107 136 112 136 H136 Q141 136 141 141 V203 H186 Q200 203 200 188 V113 H204 Q215 111 208 101 L136 38 Q129 31 123 31 Z"
      />
    </IconFrame>
  );
}

export function ProfileSolidIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="44 30 152 170">
      <Circle cx={120} cy={73} r={41} fill={color} />
      <Path
        fill={color}
        d="M46 188 C46 150 80 132 120 132 C160 132 194 150 194 188 Q194 198 185 198 H55 Q46 198 46 188 Z"
      />
    </IconFrame>
  );
}

export function PencilIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="42 48 152 152">
      <Path
        d="M50 193 L57 158 L150 63 Q163 50 176 61 L181 66 Q192 77 180 90 L86 184 Z M140 73 L170 100"
        stroke={color}
        strokeWidth={11}
        {...round}
      />
    </IconFrame>
  );
}

export function CameraIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="1.5 3.5 21 17">
      <Path
        fill={color}
        d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"
      />
      <Circle cx={12} cy={13} r={3.6} stroke={colors.cream} strokeWidth={1.6} fill={color} />
    </IconFrame>
  );
}

export function LockIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="37 31 148 168">
      <Rect
        x={44}
        y={104}
        width={134}
        height={88}
        rx={14}
        stroke={color}
        strokeWidth={11}
        fill="none"
      />
      <Path d="M72 104 V78 C72 26 150 26 150 78 V104" stroke={color} strokeWidth={11} {...round} />
    </IconFrame>
  );
}

export function LockSolidIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="34 24 138 184">
      <Path
        fillRule="evenodd"
        fill={color}
        d="M50 98 H156 Q170 98 170 112 V192 Q170 206 156 206 H50 Q36 206 36 192 V112 Q36 98 50 98 Z M103 132 C88 132 86 150 95 156 V172 H111 V156 C120 150 118 132 103 132 Z"
      />
      <Path d="M64 98 V72 C64 18 142 18 142 72 V98" stroke={color} strokeWidth={14} {...round} />
    </IconFrame>
  );
}

export function ResizeHandleIcon({ size, color = colors.iconGrey }: IconProps) {
  return (
    <IconFrame size={size} box="66 64 148 148">
      <Path d="M74 204 L206 72 M146 204 L206 144" stroke={color} strokeWidth={14} {...round} />
    </IconFrame>
  );
}

export function PhoneIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="38 66 130 134">
      <Path
        fill={color}
        d="M42 84 C36 132 76 196 130 197 C150 198 161 186 165 170 Q166 160 157 156 L134 148 Q125 146 118 154 L112 162 C95 154 82 136 76 119 L84 111 Q90 104 86 94 L78 78 Q72 68 60 71 Q46 74 42 84 Z"
      />
    </IconFrame>
  );
}

/** Scalloped seal with a tick. */
export function SealCheckIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="2 2 20 20">
      <Path d={SEAL} fill={color} />
      <Path
        d="M16 9.2 L10.6 14.8 L8.2 12.4"
        stroke={colors.creamEdge}
        strokeWidth={1.7}
        {...round}
      />
    </IconFrame>
  );
}

/** Ring around a dot: the worker is on the way to the next step. */
export function MovingStepIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="0 0 200 200">
      <Circle cx={100} cy={100} r={92} stroke={color} strokeWidth={15} fill={colors.stepPending} />
      <Circle cx={100} cy={100} r={54} fill={color} />
    </IconFrame>
  );
}

export function BusIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="3 2 18 21">
      <Path d="M7.6 18.6 L5.6 22 M16.4 18.6 L18.4 22" stroke={color} strokeWidth={1.8} {...round} />
      <Path
        fillRule="evenodd"
        fill={color}
        d="M6.4 2.2 H17.6 Q21 2.2 21 5.6 V16.6 Q21 19.4 18.2 19.4 H5.8 Q3 19.4 3 16.6 V5.6 Q3 2.2 6.4 2.2 Z M8.8 4.2 V5.5 H15.2 V4.2 Z M5.2 7.3 V12.8 H18.8 V7.3 Z M7.4 14.8 A1.35 1.35 0 1 0 7.4 17.5 A1.35 1.35 0 1 0 7.4 14.8 Z M16.6 14.8 A1.35 1.35 0 1 0 16.6 17.5 A1.35 1.35 0 1 0 16.6 14.8 Z"
      />
    </IconFrame>
  );
}

export function ExpandIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="2 2 20 20">
      <Path
        d="M9 9 L3 3 M3 7.6 V3 H7.6 M15 9 L21 3 M16.4 3 H21 V7.6 M9 15 L3 21 M3 16.4 V21 H7.6 M15 15 L21 21 M16.4 21 H21 V16.4"
        stroke={color}
        strokeWidth={1.9}
        {...round}
      />
    </IconFrame>
  );
}

/** Ring around a filled tick: the step that is happening now. */
export function CurrentStepIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="0 0 200 200">
      <Circle cx={100} cy={100} r={92} stroke={color} strokeWidth={15} fill="none" />
      <Circle cx={100} cy={100} r={64} fill={color} />
      <Path d="M70 102 L92 123 L131 80" stroke={colors.creamEdge} strokeWidth={13} {...round} />
    </IconFrame>
  );
}

export function NavigateIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="28 18 190 190">
      <Path
        fill={color}
        d="M209 23 Q219 20 215 31 L145 200 Q140 210 134 200 L112 151 Q109 143 116 135 L176 66 L95 125 Q88 130 80 128 L35 107 Q27 101 37 96 Z"
      />
    </IconFrame>
  );
}

export function SendIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="72 66 108 110">
      <Path
        fill={color}
        d="M74 76 Q71 66 82 70 L173 114 Q181 121 173 128 L82 172 Q71 176 74 166 L86 128 L126 121 L86 114 Z"
      />
    </IconFrame>
  );
}

export function ClipboardClockIcon({
  size,
  color = colors.green,
  solidClock = true,
}: IconProps & { solidClock?: boolean }) {
  return (
    <IconFrame size={size} box="26 22 170 202">
      <Path
        d="M166 124 V64 Q166 50 152 50 H46 Q32 50 32 64 V194 Q32 208 46 208 H100"
        stroke={color}
        strokeWidth={10}
        {...round}
      />
      <Circle cx={98} cy={42} r={14} stroke={color} strokeWidth={9} fill="none" />
      <Rect x={62} y={46} width={72} height={30} rx={8} fill={color} />
      <Path d="M68 128 L88 146 L130 102" stroke={color} strokeWidth={10} {...round} />
      <Circle
        cx={153}
        cy={180}
        r={38}
        stroke={color}
        strokeWidth={8}
        fill={solidClock ? color : 'none'}
      />
      <Path
        d="M153 160 V182 L168 191"
        stroke={solidClock ? colors.creamEdge : color}
        strokeWidth={9}
        {...round}
      />
    </IconFrame>
  );
}

export function TimerActiveIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="12 20 216 178">
      <Circle cx={119} cy={123} r={67} stroke={color} strokeWidth={15} fill="none" />
      <Path d="M102 34 H138 M174 66 L180 60" stroke={color} strokeWidth={14} {...round} />
      <Path
        fill={color}
        d="M119 76 V127 L155 162 C174 142 173 110 155 91 C146 81 132 76 119 76 Z"
      />
      <Path
        d="M38 68 C15 100 15 142 38 174 M202 68 C225 100 225 142 202 174"
        stroke={colors.sage}
        strokeWidth={10}
        {...round}
      />
    </IconFrame>
  );
}

export function StopwatchIcon({ size, color = colors.green }: IconProps) {
  return (
    <IconFrame size={size} box="24 14 176 208">
      <Circle cx={111} cy={134} r={79} stroke={color} strokeWidth={16} fill="none" />
      <Path
        d="M92 25 H131 M172 70 L185 57 M111 92 V138"
        stroke={color}
        strokeWidth={16}
        {...round}
      />
    </IconFrame>
  );
}

export function HourglassIcon({ size, color = colors.brown }: IconProps) {
  return (
    <IconFrame size={size} box="54 37 132 172">
      <Path
        d="M62 45 H178 M62 201 H178 M74 46 C74 90 107 98 111 121 C107 146 76 156 74 200 M166 46 C166 90 133 98 129 121 C133 146 164 156 166 200"
        stroke={color}
        strokeWidth={12}
        {...round}
      />
      <Path
        fill={color}
        d="M82 198 C90 178 105 170 120 170 C135 170 150 178 158 198 Z M96 82 H144 L120 104 Z"
      />
    </IconFrame>
  );
}

export function ShieldIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="3 1 18 22">
      <Path
        d="M12 2.4 L19.6 5.2 V11.4 C19.6 16.2 16.6 19.9 12 21.6 C7.4 19.9 4.4 16.2 4.4 11.4 V5.2 Z"
        stroke={color}
        strokeWidth={1.7}
        {...round}
      />
      <Path d="M8.6 11.8 L11.2 14.4 L15.6 9.6" stroke={color} strokeWidth={1.7} {...round} />
    </IconFrame>
  );
}

export function DeviceIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="5 1 14 22">
      <Rect
        x={6}
        y={2}
        width={12}
        height={20}
        rx={2.6}
        stroke={color}
        strokeWidth={1.7}
        fill="none"
      />
      <Path d="M10.8 18.6 H13.2" stroke={color} strokeWidth={1.7} {...round} />
    </IconFrame>
  );
}

export function MoreIcon({ size, color = colors.textGreen }: IconProps) {
  return (
    <IconFrame size={size} box="2 9 20 6">
      <G fill={color}>
        <Circle cx={4.8} cy={12} r={2} />
        <Circle cx={12} cy={12} r={2} />
        <Circle cx={19.2} cy={12} r={2} />
      </G>
    </IconFrame>
  );
}

/** Microphone, crossed out when it is `off`. */
export function MicIcon({
  size,
  color = colors.creamText,
  off = false,
}: IconProps & { off?: boolean }) {
  return (
    <IconFrame size={size} box="1.5 1 21 22">
      <Path
        d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3"
        stroke={color}
        strokeWidth={1.8}
        {...round}
      />
      {off ? <Path d="M3 3 L21 21" stroke={color} strokeWidth={1.8} {...round} /> : null}
    </IconFrame>
  );
}

export function SpeakerIcon({ size, color = colors.creamText }: IconProps) {
  return (
    <IconFrame size={size} box="1 3 22 18">
      <Path
        d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z M16 9a5 5 0 0 1 0 6 M19.364 18.364a9 9 0 0 0 0-12.728"
        stroke={color}
        strokeWidth={1.8}
        {...round}
      />
    </IconFrame>
  );
}
