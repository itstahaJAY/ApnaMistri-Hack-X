import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t, tDay } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailLine } from '../components/DetailLine';
import { FlowHeader } from '../components/FlowHeader';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { SearchDetails } from '../components/SearchDetails';
import { WorkerSummary } from '../components/WorkerSummary';
import type { Category } from '../data/categories';
import type { Worker } from '../data/workers';
import type { WorkersResult } from '../state/useWorkers';
import type { Search } from '../data/search';
import { createStyles, colors, radii, scale, spacing } from '../theme';
import { freeSlots } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';

type Props = {
  search: Search;
  category: Category;
  /** The workers are only known once they are `found`. */
  status: WorkersResult['status'];
  workers: Worker[];
  /** The worker who just declined. A sheet tells the customer first. */
  declinedBy: Worker | null;
  onDismissDeclined: () => void;
  onBack: () => void;
  onEdit: () => void;
  onViewProfile: (worker: Worker) => void;
};

/** Scheduled search: verified workers who are free in the chosen window. */
export function WorkersScreen({
  search,
  category,
  status,
  workers,
  declinedBy,
  onDismissDeclined,
  onBack,
  onEdit,
  onViewProfile,
}: Props) {
  const insets = useSafeAreaInsets();
  const closedReason = (worker: Worker) =>
    search.closed.find(({ workerId }) => workerId === worker.id)?.reason;
  const left = workers.filter((worker) => !closedReason(worker)).length;

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader
        title={t('Available workers')}
        subtitle={t('{category} · Free during your selected time', {
          category: t(category),
        })}
        onBack={onBack}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, scale(14)) },
        ]}
      >
        <SearchDetails search={search} onEdit={onEdit} />
        <AppText weight="semibold" style={styles.count}>
          {status === 'loading'
            ? t('Searching…')
            : status === 'failed'
              ? t('The server could not be reached. Check the Wi-Fi and try again.')
              : left === 0
                ? t('No other worker is free then. Edit the search to try another time.')
                : t(
                    left < workers.length
                      ? left === 1
                        ? '1 worker left for your schedule'
                        : '{left} workers left for your schedule'
                      : left === 1
                        ? '1 worker available for your schedule'
                        : '{left} workers available for your schedule',
                    { left },
                  )}
        </AppText>
        {workers.map((worker) => {
          const reason = closedReason(worker);
          const [firstSlot] = freeSlots(worker, search.scheduledWindow);
          return (
            <Card key={worker.id} style={[styles.card, reason && styles.cardClosed]}>
              <WorkerSummary
                tags
                worker={worker}
                category={category}
                closed={reason && (reason === 'declined' ? t('Declined') : t('Request ended'))}
              />
              {reason || !firstSlot ? (
                <AppText style={styles.closedText}>{t('Not available for this request')}</AppText>
              ) : (
                <>
                  <View style={styles.slot}>
                    <DetailLine
                      icon="clock-outline"
                      text={t('First free time: {day} · {from}', {
                        day: tDay(firstSlot.day),
                        from: firstSlot.from,
                      })}
                    />
                  </View>
                  <View style={styles.foot}>
                    <AppText style={styles.price}>
                      {t('Estimated price')}
                      {'\n'}
                      <AppText weight="bold" style={styles.amount}>
                        {formatPkr(worker.offerPkr)}
                      </AppText>
                    </AppText>
                    <Button
                      label={t('View profile')}
                      accessibilityLabel={t('View the profile of {name}', {
                        name: worker.name,
                      })}
                      trailing={<MdIcon name="arrow-right" size={14} color={colors.creamText} />}
                      onPress={() => onViewProfile(worker)}
                      style={styles.button}
                    />
                  </View>
                </>
              )}
            </Card>
          );
        })}
      </ScrollView>

      <BottomSheet visible={declinedBy !== null} onClose={onDismissDeclined}>
        <View style={styles.declinedIcon}>
          <MdIcon name="close-circle" size={25} color={colors.dangerText} />
        </View>
        <AppText weight="bold" accessibilityRole="header" style={styles.declinedTitle}>
          {t('Worker declined')}
        </AppText>
        <AppText style={styles.declinedText}>
          {t('{name} declined this request. Your search details are saved.', {
            name: declinedBy?.name ?? '',
          })}
        </AppText>
        <Button
          label={t('Choose another worker')}
          onPress={onDismissDeclined}
          style={styles.declinedButton}
        />
        <Button
          label={t('Edit search')}
          variant="outline"
          onPress={() => {
            onDismissDeclined();
            onEdit();
          }}
          style={styles.declinedButton}
        />
      </BottomSheet>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 10, paddingHorizontal: spacing.page },
  count: {
    marginVertical: 9,
    fontSize: 11.4,
    lineHeight: 15.6,
    color: colors.textGreen,
  },
  card: { marginBottom: 9, padding: 10, borderRadius: radii.card },
  cardClosed: { opacity: 0.75 },
  closedText: {
    marginTop: 8,
    fontSize: 10.6,
    lineHeight: 14.8,
    color: colors.textMuted,
  },
  slot: {
    marginTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 8,
    borderRadius: radii.field,
    backgroundColor: colors.mint,
  },
  foot: { marginTop: 8, flexDirection: 'row', alignItems: 'center' },
  price: { flex: 1, fontSize: 9.8, lineHeight: 15, color: colors.textMuted },
  amount: { fontSize: 13, lineHeight: 17, color: colors.textGreen },
  button: { minHeight: 34, paddingHorizontal: 15, borderRadius: radii.pill },

  declinedIcon: {
    width: 42,
    height: 42,
    marginTop: 4,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: colors.dangerTint,
  },
  declinedTitle: {
    marginTop: 8,
    fontSize: 16.4,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.textGreen,
  },
  declinedText: {
    marginTop: 3,
    marginBottom: 6,
    paddingHorizontal: 14,
    fontSize: 11.4,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.textMuted,
  },
  declinedButton: { minHeight: 41, marginTop: 7, borderRadius: radii.pill },
});
