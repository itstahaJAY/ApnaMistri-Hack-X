import { Pressable, View } from 'react-native';

import { t } from '../i18n';
import { searchWindow, type Search } from '../data/search';
import { colors, createStyles } from '../theme';
import { formatSlot } from '../utils/bookingTimes';
import { AppText } from './AppText';
import { DetailLine } from './DetailLine';
import { MdIcon } from './MdIcon';

/** Green card with everything the customer asked for. */
export function SearchDetails({ search, onEdit }: { search: Search; onEdit: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
          {t('Booking details')}
        </AppText>
        <Pressable
          onPress={onEdit}
          hitSlop={10}
          accessibilityRole="button"
          style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
        >
          <MdIcon name="pencil-outline" size={13} color={colors.creamText} />
          <AppText weight="semibold" style={styles.editText}>
            {t('Edit')}
          </AppText>
        </Pressable>
      </View>
      <DetailLine light icon="tools" label={t('Category')} text={t(search.category ?? '')} />
      <DetailLine light icon="map-marker-outline" label={t('Location')} text={search.location} />
      <DetailLine
        light
        icon="calendar-clock"
        label={t('Time')}
        text={formatSlot(searchWindow(search))}
      />
      <DetailLine light icon="text-box-outline" label={t('Work')} text={search.description} />
    </View>
  );
}

const styles = createStyles({
  card: { padding: 12, borderRadius: 14, backgroundColor: colors.green },
  head: { marginBottom: 2, flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, fontSize: 12.4, lineHeight: 17, color: colors.creamText },
  edit: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  editText: { fontSize: 10.8, lineHeight: 15, color: colors.creamText },
  pressed: { opacity: 0.6 },
});
