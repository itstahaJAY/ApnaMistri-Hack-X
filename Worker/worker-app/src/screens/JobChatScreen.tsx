import { useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  View,
  type ImageSourcePropType,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t, tDay } from '../i18n';
import { ActionCard } from '../components/ActionCard';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { ChatComposer } from '../components/ChatComposer';
import { ChatHeader, chatHeaderText } from '../components/ChatHeader';
import { MessageBubble } from '../components/MessageBubble';
import { ScreenBackground } from '../components/ScreenBackground';
import { SystemPill } from '../components/SystemPill';
import { withDots } from '../components/dots';
import { ArrowRightIcon, InfoIcon, PinIcon, StarIcon } from '../components/icons';
import {
  ArrivalMapCard,
  BookingSummaryCard,
  CompletionRequestedCard,
  InProgressCard,
  JobCompletedCard,
} from '../components/job/JobStatusCards';
import { EnRouteMapCard } from '../components/job/EnRouteMapCard';
import { JobStepper } from '../components/job/JobStepper';
import {
  CalendarOutlineIcon,
  ClipboardClockIcon,
  LockSolidIcon,
  NavigateIcon,
  PhoneIcon,
  StopwatchIcon,
  TickIcon,
} from '../components/workerIcons';
import type { Booking } from '../data/bookings';
import { bookingTypeOf } from '../data/bookingType';
import {
  stageIndex,
  type ChatImage,
  type ChatMessage,
  type JobSession,
  type JobStage,
} from '../data/job';
import { colors, createStyles, spacing } from '../theme';
import { formatDuration, formatPkr } from '../utils/format';

type Props = {
  booking: Booking;
  session: JobSession;
  workerAvatar: ImageSourcePropType;
  /** The conversation up to the moment the booking was scheduled. */
  messages: ChatMessage[];
  onBack: () => void;
  onCall: () => void;
  onShowInfo: () => void;
  onSend: (text: string, image?: ChatImage) => void;
  onDepart: () => void;
  onArrive: () => void;
  onRequestStart: () => void;
  onRequestCompletion: () => void;
};

/** Chat of a confirmed job. The stage decides which card, steps and notes are shown. */
export function JobChatScreen({
  booking,
  session,
  workerAvatar,
  messages,
  onBack,
  onCall,
  onShowInfo,
  onSend,
  onDepart,
  onArrive,
  onRequestStart,
  onRequestCompletion,
}: Props) {
  const { stage } = session;
  const avatar = booking.chatAvatar ?? booking.avatar;
  const day = tDay(booking.date.split(',')[0]);
  const scroll = useRef<ScrollViewInstance>(null);
  const shown = useRef({ stage, sent: session.sent.length });

  // Each stage puts its card at the top; a new message goes to the bottom.
  useEffect(() => {
    if (shown.current.stage === stage) return;
    shown.current = { stage, sent: session.sent.length };
    scroll.current?.scrollTo({ y: 0, animated: true });
  }, [stage, session.sent.length]);

  const keepNewMessageVisible = () => {
    if (shown.current.stage !== stage || shown.current.sent === session.sent.length) return;
    shown.current.sent = session.sent.length;
    scroll.current?.scrollToEnd({ animated: true });
  };

  const sentDuring = (...stages: JobStage[]) =>
    session.sent
      .filter((message) => message.stage && stages.includes(message.stage))
      .map(renderMessage);

  const renderMessage = (message: ChatMessage) => (
    <MessageBubble
      key={message.id}
      message={message}
      senderName={booking.customerName}
      avatar={avatar}
    />
  );
  const at = stageIndex(stage);

  return (
    <View style={styles.screen}>
      <ChatHeader
        avatar={avatar}
        onBack={onBack}
        right={
          <View style={styles.headerActions}>
            {/* A completed job is closed: no messages and no calls. */}
            {stage === 'completed' ? null : (
              <Pressable
                onPress={onCall}
                hitSlop={9}
                accessibilityRole="button"
                accessibilityLabel={t('Call {customerName}', {
                  customerName: booking.customerName,
                })}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <PhoneIcon size={18.4} />
              </Pressable>
            )}
            <Pressable
              onPress={onShowInfo}
              hitSlop={9}
              accessibilityRole="button"
              accessibilityLabel={t('Booking details')}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <InfoIcon size={20.2} color={colors.creamText} />
            </Pressable>
          </View>
        }
      >
        <AppText accessibilityRole="header" numberOfLines={1} style={chatHeaderText.name}>
          {booking.customerName}
        </AppText>
        <View style={styles.rating}>
          <AppText numberOfLines={1} style={chatHeaderText.detail}>
            {withDots(
              booking.rating
                ? t('Customer ▪ {rating}', { rating: booking.rating.toFixed(1) })
                : t('Customer'),
            )}
          </AppText>
          {booking.rating ? <StarIcon size={10.4} /> : null}
        </View>
        <BookingTypeTag type={bookingTypeOf(!booking.urgent)} style={styles.typeTag} />
      </ChatHeader>

      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView
          ref={scroll}
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={keepNewMessageVisible}
        >
          <BookingSummaryCard booking={booking} completed={stage === 'completed'} />
          <View style={styles.stepper}>
            <JobStepper stage={stage} day={day} />
          </View>

          {stage === 'departed' ? (
            <View style={styles.status}>
              <EnRouteMapCard
                departedAt={session.departedAt}
                workerAvatar={workerAvatar}
                customerName={booking.customerName}
                location={booking.location}
              />
            </View>
          ) : null}
          {stage === 'arrived' ? (
            <View style={styles.status}>
              <ArrivalMapCard location={booking.location} />
            </View>
          ) : null}
          {stage === 'inProgress' ? (
            <View style={styles.status}>
              <InProgressCard session={session} onRequestCompletion={onRequestCompletion} />
            </View>
          ) : null}
          {stage === 'completionRequested' ? (
            <View style={styles.status}>
              <CompletionRequestedCard session={session} customerName={booking.customerName} />
            </View>
          ) : null}
          {stage === 'completed' ? (
            <View style={styles.status}>
              <JobCompletedCard session={session} agreedPricePkr={booking.agreedPricePkr} />
            </View>
          ) : null}

          <View style={[styles.messages, at >= stageIndex('inProgress') && styles.messagesLoose]}>
            {messages.map((message, index) => (
              <View
                key={message.id}
                style={messages[index - 1]?.from === message.from && styles.sameSender}
              >
                {renderMessage(message)}
              </View>
            ))}

            {at <= stageIndex('inProgress') ? (
              <SystemPill
                strong
                icon={<CalendarOutlineIcon solidTop size={10.4} mark="dots" />}
                text={`${booking.urgent ? t('Urgent booking confirmed') : t('Booking Scheduled')}: ${day}, ${t(booking.time)} ▪ ${formatPkr(booking.agreedPricePkr)}`}
              />
            ) : null}

            {sentDuring('confirmed', 'departed', 'arrived')}

            {stage === 'inProgress' || stage === 'completionRequested' ? (
              <SystemPill
                icon={<TickIcon size={9.6} />}
                text={t('Job started at {startedAt} ▪ Customer accepted request to start', {
                  startedAt: session.startedAt,
                })}
              />
            ) : null}
            {sentDuring('inProgress')}

            {stage === 'completionRequested' ? (
              <SystemPill
                icon={<StopwatchIcon size={9.6} />}
                text={t('Completion requested ▪ Waiting for customer confirmation')}
              />
            ) : null}
            {sentDuring('completionRequested')}

            {stage === 'completed' ? (
              <>
                <SystemPill
                  icon={<TickIcon size={9.6} color={colors.avatarRing} />}
                  text={t(
                    'Job completed ▪ {duration} ▪ Customer confirmed completion at {completedAt}',
                    { duration: formatDuration(session.elapsed), completedAt: session.completedAt },
                  )}
                />
                <SystemPill
                  icon={<LockSolidIcon size={8.4} />}
                  text={t('This chat is closed because the job is completed.')}
                />
              </>
            ) : null}
          </View>
        </ScrollView>

        {stage === 'confirmed' ? (
          <View style={styles.pinned}>
            <ActionCard
              icon={<PinIcon size={15.4} />}
              title={t('Ready to depart?')}
              text={t('Notifies the customer that you are on your way.')}
              action={t('Ready to Depart')}
              fontSize={9.3}
              leading={<NavigateIcon size={11.4} />}
              trailing={<ArrowRightIcon size={8.8} />}
              onPress={onDepart}
            />
          </View>
        ) : null}
        {stage === 'departed' ? (
          <View style={styles.pinned}>
            <ActionCard
              icon={<PinIcon size={15.4} />}
              title={t('On your way')}
              text={t('{customerName} can see your live location.', {
                customerName: booking.customerName,
              })}
              action={t('I’ve Arrived')}
              fontSize={9.3}
              trailing={<ArrowRightIcon size={8.8} />}
              onPress={onArrive}
            />
          </View>
        ) : null}
        {stage === 'arrived' ? (
          <View style={styles.pinned}>
            <ActionCard
              icon={<ClipboardClockIcon size={19.4} />}
              title={t('Ready to begin the job?')}
              text={
                session.startRequested
                  ? t('Waiting for {customerName} to confirm.', {
                      customerName: booking.customerName,
                    })
                  : t('The job timer starts after the customer confirms.')
              }
              action={session.startRequested ? t('Request sent') : t('Request to start job')}
              fontSize={9.6}
              trailing={session.startRequested ? null : <ArrowRightIcon size={8.8} />}
              disabled={session.startRequested}
              onPress={onRequestStart}
            />
          </View>
        ) : null}
        {stage === 'completed' ? (
          <SafeAreaView edges={['bottom']} />
        ) : (
          <ChatComposer onSend={onSend} />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 9.6, paddingHorizontal: spacing.chat, paddingBottom: 8 },
  pressed: { opacity: 0.6 },

  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 19 },
  typeTag: { marginTop: 1.6 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3.4 },

  stepper: { marginTop: 5.6 },
  status: { marginTop: 9.6, marginHorizontal: -0.8, gap: 9.4 },
  messages: { marginTop: 7.4, gap: 7 },
  messagesLoose: { marginTop: 13.6, gap: 9.8 },
  /** Messages in a row from the same person sit closer together. */
  sameSender: { marginTop: -3.8 },
  pinned: { paddingHorizontal: 10.6, paddingBottom: 9.4 },
});
