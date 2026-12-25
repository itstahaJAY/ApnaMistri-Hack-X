import { Image, View } from 'react-native';

import { t } from '../i18n';
import type { Category } from '../data/categories';
import { ratingOf, type NearbyWorker } from '../data/workers';
import { colors, createStyles, radii } from '../theme';
import { formatFree } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { MdIcon } from './MdIcon';

type Props = {
  item: NearbyWorker;
  category: Category;
  onViewProfile: () => void;
};

/** A worker in the results of "Find workers". */
export function NearbyWorkerCard({ item, category, onViewProfile }: Props) {
  const { worker, free } = item;
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Image source={worker.avatar} style={styles.photo} accessible={false} />
        <View style={styles.details}>
          <View style={styles.line}>
            <AppText weight="bold" numberOfLines={1} style={styles.name}>
              {worker.name}
            </AppText>
            <MdIcon name="check-decagram" size={14} color={colors.confirmedIcon} />
            <AppText weight="medium" style={styles.verified}>
              {t('Verified')}
            </AppText>
          </View>
          <View style={styles.line}>
            <MdIcon name="star" size={14} color={colors.gold} />
            <AppText style={styles.text}>
              <AppText weight="bold" style={styles.rating}>
                {ratingOf(worker)}
              </AppText>{' '}
              {t('({jobs} jobs)', { jobs: worker.jobs })}
            </AppText>
          </View>
          <View style={styles.line}>
            <MdIcon name="wrench" size={12} color={colors.confirmedIcon} />
            <AppText style={styles.text}>
              {t(category)}
              {'  |  '}
              {worker.area}
            </AppText>
          </View>
          <View style={styles.free}>
            <MdIcon name="clock-outline" size={13} color={colors.green} />
            <AppText style={styles.freeText}>
              <AppText weight="semibold" style={styles.freeText}>
                {t('Available:')}
              </AppText>{' '}
              {formatFree(free)}
            </AppText>
          </View>
        </View>
      </View>
      <View style={styles.foot}>
        <View style={styles.footTexts}>
          <AppText style={styles.rate}>{t('Estimated price')}</AppText>
          <AppText weight="semibold" style={styles.distance}>
            {formatPkr(worker.offerPkr)}
          </AppText>
        </View>
        <Button
          label={t('View profile')}
          accessibilityLabel={t('View the profile of {name}', {
            name: worker.name,
          })}
          trailing={<MdIcon name="arrow-right" size={14} color={colors.creamText} />}
          onPress={onViewProfile}
          style={styles.button}
        />
      </View>
    </Card>
  );
}

const styles = createStyles({
  card: { marginBottom: 9, padding: 9, borderRadius: radii.card },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  photo: { width: 64, height: 66, borderRadius: 19 },
  details: { flex: 1, marginLeft: 10, gap: 2.4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: {
    flexShrink: 1,
    marginRight: 2,
    fontSize: 13.4,
    lineHeight: 18,
    color: colors.textGreen,
  },
  verified: { fontSize: 10.2, lineHeight: 14, color: colors.confirmedIcon },
  rating: { fontSize: 11.8, lineHeight: 15.6 },
  text: { flexShrink: 1, fontSize: 10.6, lineHeight: 15, color: colors.text },
  free: {
    maxWidth: '100%',
    marginTop: 2,
    paddingVertical: 2.6,
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: radii.card,
    backgroundColor: colors.mint,
  },
  freeText: {
    flexShrink: 1,
    fontSize: 9.8,
    lineHeight: 13.6,
    color: colors.textGreen,
  },
  foot: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  footTexts: { flex: 1 },
  rate: { fontSize: 10, lineHeight: 14, color: colors.textMuted },
  distance: { fontSize: 10.6, lineHeight: 14.8, color: colors.textGreen },
  button: { minHeight: 34, paddingHorizontal: 13, borderRadius: radii.card },
});
