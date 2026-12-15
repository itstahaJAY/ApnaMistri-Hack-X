import { useRef } from 'react';
import { KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Card } from '../components/Card';
import { ChatComposer } from '../components/ChatComposer';
import { ChatHeader, chatHeaderText } from '../components/ChatHeader';
import { MessageBubble } from '../components/MessageBubble';
import { ScreenBackground } from '../components/ScreenBackground';
import { AdminSupportTag } from '../components/SupportBadges';
import { SystemPill } from '../components/SystemPill';
import { TickIcon } from '../components/workerIcons';
import type { ChatImage } from '../data/job';
import { ADMIN_SUPPORT_NAME, type SupportQuery } from '../data/support';
import { colors, createStyles, spacing } from '../theme';

type Props = {
  /** An accepted query. */
  query: SupportQuery;
  onBack: () => void;
  onSend: (text: string, image?: ChatImage) => void;
};

/** Official chat with Apna Mistri Admin about one query, apart from the chats with workers. */
export function SupportChatScreen({ query, onBack, onSend }: Props) {
  const { category, details, referenceId, messages } = query;
  const scroll = useRef<ScrollViewInstance>(null);
  const showNewest = () => scroll.current?.scrollToEnd({ animated: true });
  return (
    <View style={styles.screen}>
      <ChatHeader avatar={null} onBack={onBack}>
        <AppText
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[chatHeaderText.name, styles.name]}
        >
          {ADMIN_SUPPORT_NAME}
        </AppText>
        <AdminSupportTag style={styles.tag} />
      </ChatHeader>

      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView
          ref={scroll}
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onLayout={showNewest}
          onContentSizeChange={showNewest}
        >
          <Card style={styles.query}>
            <View style={styles.queryTop}>
              <AppText weight="semibold" style={styles.category}>
                {t(category)}
              </AppText>
              {referenceId ? <AppText style={styles.reference}>{referenceId}</AppText> : null}
            </View>
            {details ? <AppText style={styles.details}>{details}</AppText> : null}
          </Card>
          <SystemPill icon={<TickIcon size={9.6} />} text={t('Admin accepted your query')} />
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              senderName={ADMIN_SUPPORT_NAME}
              avatar={null}
            />
          ))}
        </ScrollView>
        <ChatComposer placeholder={t('Message Admin Support…')} onSend={onSend} />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 10.6, paddingHorizontal: spacing.chat, paddingBottom: 10, gap: 9 },
  name: { fontSize: 14 },
  tag: { marginTop: 2 },
  query: { paddingVertical: 8.8, paddingHorizontal: 10.6 },
  queryTop: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  category: { flex: 1, fontSize: 11.6, lineHeight: 16 },
  reference: { fontSize: 9.6, lineHeight: 14, color: colors.textMuted },
  details: { marginTop: 2.4, fontSize: 10.6, lineHeight: 15, color: colors.textMuted },
});
