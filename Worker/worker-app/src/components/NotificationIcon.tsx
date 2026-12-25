import type { ReactNode } from 'react';

import type { NotificationKind } from '../data/notifications';
import { colors } from '../theme';
import { MessageIcon } from './icons';
import {
  BoltIcon,
  CalendarOutlineIcon,
  HourglassIcon,
  LockSolidIcon,
  PkrChatIcon,
  PriceTagIcon,
  ReceiptStarIcon,
  ShieldIcon,
  StopwatchIcon,
  WrenchClockIcon,
} from './workerIcons';

const ICONS: Record<NotificationKind, ReactNode> = {
  scheduledRequest: <WrenchClockIcon size={17.6} />,
  urgentRequest: <BoltIcon size={13.2} />,
  counteroffer: <PkrChatIcon size={18.2} />,
  priceAgreed: <PriceTagIcon size={16.4} />,
  bookingConfirmed: <BoltIcon size={13.2} />,
  scheduleAccepted: <CalendarOutlineIcon size={14.4} mark="check" />,
  schedulePending: <HourglassIcon size={10.6} color={colors.textGreen} />,
  requestEnded: <LockSolidIcon size={12.4} />,
  message: <MessageIcon size={14.8} />,
  jobStarted: <StopwatchIcon size={15} />,
  jobConfirmed: <ReceiptStarIcon size={15.8} />,
  supportAccepted: <ShieldIcon size={13.6} />,
  supportMessage: <ShieldIcon size={13.6} />,
};

/** Icon of a notification, in the list and on the alert banner. */
export const NotificationIcon = ({ kind }: { kind: NotificationKind }) => ICONS[kind];
