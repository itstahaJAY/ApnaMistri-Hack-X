import { useEffect, useRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '../i18n';
import type { NewBooking } from '../data/bookings';
import type { ChatImage } from '../data/job';
import { firstName, ratingText } from '../data/workers';
import { createStyles, spacing } from '../theme';
import { AppText } from './AppText';
import { BookingSummary } from './BookingSummary';
import { BookingTypeTag } from './BookingTypeTag';
import { ChatComposer } from './ChatComposer';
import { ChatHeader, chatHeaderText } from './ChatHeader';
import { MessageBubble } from './MessageBubble';
import { ScreenBackground } from './ScreenBackground';
import { SystemPill } from './SystemPill';
import { TickIcon } from './workerIcons';

type Props = {
  booking: Pick<
    NewBooking,
    'type' | 'worker' | 'category' | 'location' | 'slot' | 'description' | 'messages'
  >;
  /** Taller header, for the talk before a booking is confirmed. */
  large?: boolean;
  headerRight?: ReactNode;
  /** Stays above the messages while they scroll. */
  top?: ReactNode;
  /**
   * What the chat is about now, above the job details. The chat scrolls to it whenever `key`
   * changes, and otherwise to each new message. Without it the chat stays on the newest message.
   */
  status?: { key: string; content: ReactNode } | null;
  /** Between the job and the messages. */
  note?: ReactNode;
  /** After the messages: what has to be answered now. */
  children?: ReactNode;
  /** No more messages can be sent. */
  closed?: boolean;
  onBack: () => void;
  onSend: (text: string, image?: ChatImage) => void;
};

/** Every chat with a worker: who, the job, the messages and the message field. */
export function ChatLayout({
  booking,
  large,
  headerRight,
  top,
  status = null,
  note,
  children,
  closed = false,
  onBack,
  onSend,
}: Props) {
  const scroll = useRef<ScrollViewInstance>(null);
  const { type, worker, category, location, slot, description, messages } = booking;

  const statusKey = status?.key;
  const shown = useRef({ statusKey, messages: messages.length });
  const showNewest = () => scroll.current?.scrollToEnd({ animated: true });
  const showNewMessage = () => {
    if (statusKey === undefined) return showNewest();
    const last = shown.current;
    if (last.statusKey !== statusKey || last.messages === messages.length) return;
    last.messages = messages.length;
    showNewest();
  };

  useEffect(() => {
    if (shown.current.statusKey === statusKey) return;
    shown.current = { statusKey, messages: messages.length };
    scroll.current?.scrollTo({ y: 0, animated: true });
  }, [statusKey, messages.length]);

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ChatHeader large={large} avatar={worker.avatar} onBack={onBack} right={headerRight}>
        <AppText accessibilityRole="header" numberOfLines={1} style={chatHeaderText.name}>
          {worker.name}
        </AppText>
        <AppText numberOfLines={1} style={chatHeaderText.detail}>
          {t(category)} · {ratingText(worker)}
        </AppText>
        <BookingTypeTag type={type} style={styles.typeTag} />
      </ChatHeader>

      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        {top ? <View style={styles.top}>{top}</View> : null}
        <ScrollView
          ref={scroll}
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onLayout={status ? undefined : showNewest}
          onContentSizeChange={showNewMessage}
        >
          {status?.content}
          <BookingSummary
            category={category}
            location={location}
            slot={slot}
            description={description}
          />
          {note}
          <View style={styles.messages}>
            {messages.map((message) =>
              message.from === 'system' ? (
                <SystemPill key={message.id} icon={<TickIcon size={9.6} />} text={message.text} />
              ) : (
                <MessageBubble
                  key={message.id}
                  message={message}
                  senderName={worker.name}
                  avatar={worker.avatar}
                />
              ),
            )}
          </View>
          {children}
        </ScrollView>
        {closed ? (
          <SafeAreaView edges={['bottom']} />
        ) : (
          <ChatComposer
            placeholder={t('Message {name}…', { name: firstName(worker) })}
            onSend={onSend}
          />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  typeTag: { marginTop: 3, alignSelf: 'flex-start' },
  top: { paddingTop: 8, paddingHorizontal: spacing.chat, gap: 7 },
  content: { flexGrow: 1, padding: spacing.chat, gap: 9 },
  messages: { gap: 6 },
});
