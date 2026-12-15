import { ScrollView, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailLine } from '../components/DetailLine';
import { FlowHeader } from '../components/FlowHeader';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { searchWindow, type Search } from '../data/search';
import { colors, createStyles, radii, spacing } from '../theme';
import { formatSlot } from '../utils/bookingTimes';

type Props = {
  unreadChats: number;
  search: Search;
  onTryAgain: () => void;
  onEdit: () => void;
  onCancel: () => void;
  onTabPress: (tab: MainTab) => void;
};

export function NoWorkersScreen({
  unreadChats,
  search,
  onTryAgain,
  onEdit,
  onCancel,
  onTabPress,
}: Props) {
  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader title={t('No offers left')} onBack={onEdit} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.icon}>
          <MdIcon name="map-search-outline" size={30} color={colors.green} />
        </View>
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>
          {t('No workers available right now')}
        </AppText>
        <AppText style={styles.text}>
          {t(
            'We couldn’t find another {category} near {location}. Most workers are on a job or outside their working hours.',
            { category: t(search.category ?? ''), location: search.location },
          )}
        </AppText>

        <Card style={styles.details}>
          <AppText weight="semibold" style={styles.detailsTitle}>
            {t('Booking details')}
          </AppText>
          <DetailLine icon="tools" label={t('Category')} text={t(search.category ?? '')} />
          <DetailLine icon="map-marker-outline" label={t('Location')} text={search.location} />
          <DetailLine
            icon="calendar-clock"
            label={t('Time')}
            text={formatSlot(searchWindow(search))}
          />
        </Card>

        <View style={styles.row}>
          <Button
            label={t('Try again')}
            leading={<MdIcon name="refresh" size={16} color={colors.creamText} />}
            onPress={onTryAgain}
            style={styles.button}
          />
          <Button
            label={t('Edit search')}
            variant="outline"
            leading={<MdIcon name="pencil-outline" size={15} color={colors.textGreen} />}
            onPress={onEdit}
            style={styles.button}
          />
        </View>
        <Button
          label={t('Cancel request')}
          variant="sand"
          onPress={onCancel}
          style={styles.cancel}
        />
      </ScrollView>
      <BottomTabBar active="home" unreadChats={unreadChats} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 24, paddingBottom: 16, paddingHorizontal: spacing.page },
  icon: {
    width: 58,
    height: 58,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 29,
    backgroundColor: colors.mint,
  },
  title: {
    marginTop: 10,
    fontSize: 15.4,
    lineHeight: 20.6,
    textAlign: 'center',
    color: colors.textGreen,
  },
  text: {
    marginTop: 4,
    paddingHorizontal: 8,
    fontSize: 11.2,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.textMuted,
  },
  details: { marginTop: 16, padding: 12, borderRadius: radii.card },
  detailsTitle: { fontSize: 12, lineHeight: 16.4, color: colors.textGreen },
  row: { marginTop: 14, flexDirection: 'row', gap: 8 },
  button: { flex: 1, minHeight: 40, borderRadius: radii.pill },
  cancel: { minHeight: 40, marginTop: 8, borderRadius: radii.pill },
});
