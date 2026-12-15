import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { SectionHeader } from '../components/SectionHeader';
import { TitleHeader } from '../components/TitleHeader';
import { MessageIcon } from '../components/icons';
import { SealCheckIcon } from '../components/workerIcons';
import type { SupportQuery, SupportStatus } from '../data/support';
import { colors, createStyles, radii, scale, spacing } from '../theme';
import { formatClock } from '../utils/format';

type Props = {
  /** At least one, the latest first. */
  queries: SupportQuery[];
  onBack: () => void;
  onOpenChat: (id: string) => void;
  onRaiseAnother: () => void;
};

const STATUS: Record<SupportStatus, string> = {
  sending: 'Sending…',
  submitted: 'Waiting for admin',
  accepted: 'Accepted',
};

type CardProps = { query: SupportQuery; onOpenChat: (id: string) => void };

function QueryCard({ query, onOpenChat }: CardProps) {
  const { id, category, details, referenceId, status, submittedAt } = query;
  const accepted = status === 'accepted';
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <AppText weight="semibold" style={styles.category}>
          {t(category)}
        </AppText>
        <View style={[styles.status, accepted && styles.statusAccepted]}>
          <AppText weight="medium" numberOfLines={1} style={styles.statusText}>
            {t(STATUS[status])}
          </AppText>
        </View>
      </View>
      {details ? (
        <AppText numberOfLines={3} style={styles.details}>
          {details}
        </AppText>
      ) : null}
      <View style={[styles.row, styles.footer]}>
        <AppText style={styles.meta}>
          {referenceId ? `${referenceId} · ` : ''}
          {t('Submitted at {time}', { time: formatClock(submittedAt) })}
        </AppText>
        {accepted ? (
          <Button
            label={t('Open chat')}
            size="small"
            leading={<MessageIcon size={9.6} color={colors.creamText} />}
            accessibilityLabel={t('Open chat: {category}', { category: t(category) })}
            onPress={() => onOpenChat(id)}
          />
        ) : null}
      </View>
    </Card>
  );
}

/** What 24/7 Support shows once a query has been raised: every query and its status. */
export function SupportQueriesScreen({ queries, onBack, onOpenChat, onRaiseAnother }: Props) {
  const insets = useSafeAreaInsets();
  const waiting = queries.some(({ status }) => status !== 'accepted');
  return (
    <View style={styles.screen}>
      <TitleHeader title={t('24/7 Support')} onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.intro}>
            <SealCheckIcon size={36} />
            <AppText weight="bold" accessibilityRole="header" style={styles.title}>
              {queries.length === 1
                ? t('You have already submitted a query')
                : t('You have submitted {count} queries', { count: queries.length })}
            </AppText>
            <AppText style={styles.text}>
              {waiting
                ? t('The Apna Mistri admin team will review your request and contact you.')
                : t(
                    'The Apna Mistri admin team has accepted your request. Open the chat to continue.',
                  )}
            </AppText>
          </View>
          <View>
            <SectionHeader title={queries.length === 1 ? t('Your query') : t('Your queries')} />
            <View style={styles.list}>
              {queries.map((query) => (
                <QueryCard key={query.id} query={query} onOpenChat={onOpenChat} />
              ))}
            </View>
          </View>
        </ScrollView>
        <View style={[styles.raiseBar, { paddingBottom: Math.max(insets.bottom, scale(8.4)) }]}>
          <Button label={t('Raise Another Query')} onPress={onRaiseAnother} style={styles.button} />
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: { paddingTop: 22, paddingHorizontal: spacing.page, paddingBottom: 16, gap: 18 },
  intro: { alignItems: 'center' },
  title: {
    marginTop: 8,
    fontSize: 14.6,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.textGreen,
  },
  text: {
    marginTop: 2,
    paddingHorizontal: 22,
    fontSize: 11.2,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.textMuted,
  },

  list: { gap: 8.4 },
  card: { paddingVertical: 8.8, paddingHorizontal: 10.6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  category: { flex: 1, fontSize: 11.6, lineHeight: 16 },
  status: {
    paddingVertical: 1.6,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.note,
  },
  statusAccepted: { backgroundColor: colors.confirmed },
  statusText: { fontSize: 8.7, lineHeight: 12, color: colors.textGreen },
  details: { marginTop: 2.4, fontSize: 10.4, lineHeight: 14.8 },
  footer: { minHeight: 19.2, marginTop: 4 },
  meta: { flexShrink: 1, fontSize: 9.3, lineHeight: 13.4, color: colors.textMuted },

  raiseBar: {
    paddingTop: 8,
    paddingHorizontal: spacing.page,
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
  button: { minHeight: 39, borderRadius: radii.pill },
});
