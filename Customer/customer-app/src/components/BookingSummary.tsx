import { t } from '../i18n';
import type { Category } from '../data/categories';
import { createStyles, radii } from '../theme';
import { formatSlot, type TimeSlot } from '../utils/bookingTimes';
import { Card } from './Card';
import { DetailLine } from './DetailLine';

type Props = { category: Category; location: string; slot: TimeSlot; description: string };

/** The job in four lines: what, where, when and the customer's own words. */
export function BookingSummary({ category, location, slot, description }: Props) {
  return (
    <Card style={styles.card}>
      <DetailLine strong icon="tools" text={t(category)} />
      <DetailLine icon="map-marker-outline" text={location} />
      <DetailLine icon="calendar-clock" text={formatSlot(slot)} />
      <DetailLine icon="text-box-outline" text={description} />
    </Card>
  );
}

const styles = createStyles({
  card: { paddingTop: 6, paddingBottom: 9, paddingHorizontal: 11, borderRadius: radii.card },
});
