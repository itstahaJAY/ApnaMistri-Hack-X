import { Pressable, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { ChatLayout } from '../components/ChatLayout';
import {
  CompletionCard,
  RatingCard,
  StartRequestCard,
  TimerCard,
} from '../components/job/JobCards';
import { JobMapCard } from '../components/job/JobMapCard';
import { JobStepper } from '../components/JobStepper';
import { MdIcon } from '../components/MdIcon';
import { SystemPill } from '../components/SystemPill';
import { PhoneIcon } from '../components/workerIcons';
import type { Booking } from '../data/bookings';
import type { ChatImage } from '../data/job';
import { firstName } from '../data/workers';
import { colors, createStyles, radii } from '../theme';
import { formatPkr } from '../utils/format';

type Props = {
  /** A confirmed booking. */
  booking: Booking;
  onBack: () => void;
  onCall: () => void;
  onSend: (text: string, image?: ChatImage) => void;
  onConfirmStart: () => void;
  onNotYet: () => void;
  onConfirmCompletion: () => void;
  onRate: (rating: number) => void;
};

/**
 * Chat of a confirmed booking. The price and the progress of the job stay on top; the stage decides
 * which cards come first.
 */
export function BookingChatScreen({
  booking,
  onBack,
  onCall,
  onSend,
  onConfirmStart,
  onNotYet,
  onConfirmCompletion,
  onRate,
}: Props) {
  const { worker, slot, agreedPricePkr, job, location } = booking;
  const { stage } = job;
  const name = firstName(worker);
  const completed = stage === 'completed';

  const stageCard = () => {
    switch (stage) {
      case 'arrived':
        return job.startRequested ? (
          <StartRequestCard workerName={name} onNotYet={onNotYet} onConfirm={onConfirmStart} />
        ) : (
          <SystemPill
            icon={<MdIcon name="clock-outline" size={12} color={colors.green} />}
            text={t('{name} will ask you to start the job', { name })}
          />
        );
      case 'inProgress':
        return <TimerCard job={job} />;
      case 'completionRequested':
        return <CompletionCard job={job} workerName={name} onConfirm={onConfirmCompletion} />;
      case 'completed':
        return <RatingCard job={job} workerName={name} onRate={onRate} />;
      default:
        return null;
    }
  };

  return (
    <ChatLayout
      booking={booking}
      closed={completed}
      onBack={onBack}
      onSend={onSend}
      // A completed job is closed: no messages and no calls.
      headerRight={
        completed ? null : (
          <Pressable
            onPress={onCall}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('Call {name}', { name: worker.name })}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <PhoneIcon size={18.4} />
          </Pressable>
        )
      }
      top={
        <>
          {agreedPricePkr === null ? null : (
            <View style={styles.price}>
              <AppText weight="semibold" style={styles.priceText}>
                {t('Agreed price: {price}', { price: formatPkr(agreedPricePkr) })} ·{' '}
                {completed ? t('Completed') : t('Confirmed')}
              </AppText>
              <MdIcon name="check-decagram" size={17} color={colors.confirmedIcon} />
            </View>
          )}
          <JobStepper stage={stage} day={slot.day} />
        </>
      }
      status={
        stage === 'confirmed'
          ? null
          : {
              key: `${stage}-${job.startRequested}`,
              content: (
                <>
                  <JobMapCard job={job} worker={worker} location={location} />
                  {stageCard()}
                </>
              ),
            }
      }
    >
      {completed ? (
        <SystemPill
          icon={<MdIcon name="lock-outline" size={12} color={colors.green} />}
          text={t('This chat is closed because the job is completed.')}
        />
      ) : null}
    </ChatLayout>
  );
}

const styles = createStyles({
  pressed: { opacity: 0.6 },
  price: {
    minHeight: 34,
    paddingVertical: 5,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radii.panel,
    backgroundColor: colors.confirmed,
  },
  priceText: { flexShrink: 1, fontSize: 12.2, lineHeight: 16.6, color: colors.textGreen },
});
