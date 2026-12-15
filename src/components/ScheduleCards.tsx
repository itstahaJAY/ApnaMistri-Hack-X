import { View } from 'react-native';

import { t, tDay } from '../i18n';
import { formatSlot, type TimeSlot } from '../data/schedule';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { ClockIcon } from './icons';
import { CalendarClockIcon } from './workerIcons';

type PendingProps = {
  /** The time the customer wants. */
  slot: TimeSlot;
  /** Why the worker is not free then, or null. */
  conflict: string | null;
  onSend: () => void;
  onPropose: () => void;
};

/** The price is settled: the worker sends the requested time, or another one, to the customer. */
export function SchedulePendingCard({ slot, conflict, onSend, onPropose }: PendingProps) {
  return (
    <View style={[styles.card, styles.pending]}>
      <View style={styles.pendingTop}>
        <CalendarClockIcon size={18} color={colors.green} />
        <View style={styles.pendingText}>
          <AppText weight="semibold" style={styles.title}>
            {t('Schedule pending')}
          </AppText>
          <AppText style={styles.text}>
            {t('Customer requested {slot}', { slot: formatSlot(slot) })}
          </AppText>
        </View>
      </View>
      <AppText style={styles.text}>
        {conflict ?? t('The booking is confirmed after the customer approves the time.')}
      </AppText>
      <View style={styles.actions}>
        {conflict ? null : (
          <Button
            label={t('Send this time')}
            size="pill"
            fontSize={9.8}
            onPress={onSend}
            style={styles.action}
          />
        )}
        <Button
          label={t('Propose another time')}
          size="pill"
          variant={conflict ? 'solid' : 'outline'}
          fontSize={9.8}
          onPress={onPropose}
          style={styles.action}
        />
      </View>
    </View>
  );
}

/** The time that waits for the customer's answer. */
export function TimeProposalCard({ slot, service }: { slot: TimeSlot; service: string }) {
  return (
    <View style={styles.card}>
      <View style={styles.proposalTop}>
        <ClockIcon size={12.4} color={colors.avatarRing} />
        <AppText weight="semibold" style={styles.proposalTitle}>
          {t('Time proposal — awaiting customer')}
        </AppText>
        <View style={styles.badge}>
          <AppText weight="semibold" numberOfLines={1} style={styles.badgeText}>
            {t('Pending')}
          </AppText>
        </View>
      </View>
      <View style={styles.proposalBody}>
        <AppText weight="semibold" style={styles.slot}>
          {tDay(slot.day)}, {slot.from} – {slot.to}
        </AppText>
        <AppText style={styles.text}>
          {t('Proposed by you for the {service} service. Not confirmed yet.', {
            service: t(service),
          })}
        </AppText>
      </View>
    </View>
  );
}

const styles = createStyles({
  card: {
    borderWidth: 0.8,
    borderColor: colors.goldLine,
    borderRadius: 10.5,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
    overflow: 'hidden',
  },
  title: { fontSize: 10.9, lineHeight: 14 },
  text: { fontSize: 9.2, lineHeight: 12.6, color: colors.textMuted },

  pending: { paddingTop: 7, paddingHorizontal: 10, paddingBottom: 8.4, gap: 5 },
  pendingTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  pendingText: { flex: 1 },
  actions: { marginTop: 2, flexDirection: 'row', gap: 7 },
  action: { flexGrow: 1, flexShrink: 1 },

  proposalTop: {
    minHeight: 28,
    paddingVertical: 5,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderBottomWidth: 0.8,
    borderBottomColor: colors.hairline,
    backgroundColor: colors.parchment,
  },
  proposalTitle: { flex: 1, fontSize: 10, lineHeight: 13.6, color: colors.textGreen },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.goldTint,
  },
  badgeText: { fontSize: 8.9, lineHeight: 12.6, color: colors.brown },
  proposalBody: { paddingTop: 7, paddingHorizontal: 10, paddingBottom: 8.6, gap: 1.4 },
  slot: { fontSize: 12.8, lineHeight: 17.4, color: colors.textGreen },
});
