import { Image, View } from 'react-native';

import { t } from '../i18n';
import { findCategory, type Category } from '../data/categories';
import { ratingText, type Worker } from '../data/workers';
import { colors, createStyles, radii } from '../theme';
import { AppText } from './AppText';
import { MdIcon } from './MdIcon';

type Props = {
  worker: Worker;
  category: Category;
  /** Second line with the trade and experience. */
  experience?: boolean;
  tags?: boolean;
  /** Takes the place of "Verified", e.g. "Declined". */
  closed?: string;
};

/** Photo, name, rating and specialty of a worker. */
export function WorkerSummary({ worker, category, experience, tags, closed }: Props) {
  return (
    <View style={styles.row}>
      <Image source={worker.avatar} style={styles.avatar} accessible={false} />
      <View style={styles.details}>
        <View style={styles.nameRow}>
          <AppText weight="bold" numberOfLines={1} style={styles.name}>
            {worker.name}
          </AppText>
          {closed ? (
            <AppText weight="semibold" style={styles.closed}>
              {closed}
            </AppText>
          ) : (
            <>
              <MdIcon name="check-decagram" size={12} color={colors.confirmedIcon} />
              <AppText weight="semibold" style={styles.verified}>
                {t('Verified')}
              </AppText>
            </>
          )}
        </View>
        {experience ? (
          <AppText numberOfLines={1} style={styles.text}>
            {t('{category} · {yearsExperience}+ years of experience', {
              category: t(category),
              yearsExperience: worker.yearsExperience,
            })}
          </AppText>
        ) : null}
        <View style={styles.rating}>
          <MdIcon name="star" size={12} color={colors.gold} />
          <AppText style={styles.text}>{ratingText(worker)}</AppText>
        </View>
        {tags ? (
          <View style={styles.tags}>
            <Tag label={(worker.rating ?? 0) >= 4.8 ? t('Top Rated') : t('Trusted')} />
            <Tag label={t(findCategory(category)?.specialty ?? category)} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <AppText numberOfLines={1} style={styles.tagText}>
        {label}
      </AppText>
    </View>
  );
}

const styles = createStyles({
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  details: { flex: 1, marginLeft: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { flexShrink: 1, marginRight: 6, fontSize: 13, lineHeight: 17.4, color: colors.textGreen },
  verified: { marginLeft: 2.6, fontSize: 9.4, lineHeight: 13, color: colors.confirmedIcon },
  closed: {
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: radii.note,
    backgroundColor: colors.dangerTint,
    overflow: 'hidden',
    fontSize: 9.2,
    lineHeight: 13,
    color: colors.dangerText,
  },
  rating: { marginTop: 1, flexDirection: 'row', alignItems: 'center', gap: 3 },
  text: { flexShrink: 1, fontSize: 10.2, lineHeight: 14.4, color: colors.textMuted },
  tags: { marginTop: 4, flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tag: {
    maxWidth: '100%',
    paddingVertical: 1.6,
    paddingHorizontal: 7,
    borderRadius: radii.note,
    backgroundColor: colors.goldTint,
  },
  tagText: { fontSize: 9, lineHeight: 12.6, color: colors.brown },
});
