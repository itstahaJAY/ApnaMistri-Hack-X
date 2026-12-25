import { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { FlowHeader } from '../components/FlowHeader';
import { MapArtwork } from '../components/MapArtwork';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { SearchDetails } from '../components/SearchDetails';
import { ratingText, type Worker } from '../data/workers';
import type { Search } from '../data/search';
import { colors, createStyles, radii, scale, spacing } from '../theme';
import { formatPkr } from '../utils/format';

type Props = {
  search: Search;
  onBack: () => void;
  /** A request is on its way. */
  sending: boolean;
  onRequest: (worker: Worker) => void;
  /** The customer does not want this worker and looks at the others. */
  onReject: (worker: Worker) => void;
  onCancel: () => void;
};

/** Urgent search: workers who are online, with their usual price. */
export function OffersScreen({ search, sending, onBack, onRequest, onReject, onCancel }: Props) {
  const insets = useSafeAreaInsets();
  /** The search is paused while this is set. */
  const [rejected, setRejected] = useState<Worker | null>(null);

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader
        title={t('Workers online now')}
        subtitle={t('{category} · Ready for an urgent job', {
          category: t(search.category ?? ''),
        })}
        onBack={onBack}
      />
      <ScrollView
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, scale(14)),
        }}
      >
        <View style={styles.map}>
          <MapArtwork />
          <View style={styles.ring} />
          <View style={styles.ringSmall} />
          <MdIcon name="map-marker" size={34} color={colors.green} />
          <View style={styles.place}>
            <AppText weight="semibold" numberOfLines={1} style={styles.placeText}>
              {search.location}
            </AppText>
          </View>
        </View>

        <View style={styles.body}>
          {search.offers.map((worker) => (
            <View key={worker.id} style={styles.offer}>
              <Image source={worker.avatar} style={styles.avatar} accessible={false} />
              <View style={styles.details}>
                <AppText weight="bold" numberOfLines={1} style={styles.name}>
                  {worker.name}
                </AppText>
                <View style={styles.rating}>
                  <MdIcon name="star" size={12} color={colors.gold} />
                  <AppText numberOfLines={1} style={styles.jobs}>
                    {ratingText(worker)}
                  </AppText>
                </View>
                <View style={styles.tag}>
                  <AppText numberOfLines={1} style={styles.tagText}>
                    {t(search.category ?? '')}
                  </AppText>
                </View>
              </View>
              <View style={styles.side}>
                <AppText weight="bold" style={styles.price}>
                  {formatPkr(worker.offerPkr)}
                </AppText>
                <View style={styles.actions}>
                  <Button
                    label={t('Request')}
                    size="small"
                    hitSlop={2}
                    accessibilityLabel={t('Send the request to {name}', {
                      name: worker.name,
                    })}
                    disabled={sending}
                    onPress={() => onRequest(worker)}
                    style={styles.action}
                  />
                  <Button
                    label={t('Skip')}
                    size="small"
                    hitSlop={2}
                    variant="outline"
                    accessibilityLabel={t('Take {name} off the list', {
                      name: worker.name,
                    })}
                    onPress={() => setRejected(worker)}
                    style={styles.action}
                  />
                </View>
              </View>
            </View>
          ))}
          <SearchDetails search={search} onEdit={onBack} />
        </View>
      </ScrollView>

      <BottomSheet visible={rejected !== null} onClose={() => setRejected(null)}>
        <View style={styles.pauseIcon}>
          <MdIcon name="pause" size={21} color={colors.brown} />
        </View>
        <AppText weight="bold" accessibilityRole="header" style={styles.pauseTitle}>
          {t('Take this worker off the list?')}
        </AppText>
        <AppText style={styles.pauseText}>
          {t('You can still send your request to the others.')}
        </AppText>
        <Button
          label={t('Continue searching')}
          trailing={<MdIcon name="arrow-right" size={16} color={colors.creamText} />}
          onPress={() => {
            if (rejected) onReject(rejected);
            setRejected(null);
          }}
          style={styles.pauseButton}
        />
        <Button
          label={t('Cancel request')}
          variant="outline"
          onPress={() => {
            setRejected(null);
            onCancel();
          }}
          style={styles.pauseButton}
        />
      </BottomSheet>
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  map: {
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 74,
    backgroundColor: 'rgba(169, 176, 140, 0.2)',
  },
  ringSmall: {
    position: 'absolute',
    width: 98,
    height: 98,
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 49,
    backgroundColor: 'rgba(169, 176, 140, 0.26)',
  },
  place: {
    maxWidth: '70%',
    paddingVertical: 2.4,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
  },
  placeText: { fontSize: 9.6, lineHeight: 13.4, color: colors.textGreen },

  body: { marginTop: 8, paddingHorizontal: spacing.gutter },
  offer: {
    marginBottom: 8,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.card,
    backgroundColor: colors.cream,
    boxShadow: '0px 1px 3px rgba(120, 95, 45, 0.24)',
  },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  details: { flex: 1, marginHorizontal: 8, alignItems: 'flex-start' },
  name: { fontSize: 12, lineHeight: 16, color: colors.textGreen },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2.4 },
  jobs: {
    flexShrink: 1,
    fontSize: 9.6,
    lineHeight: 13.4,
    color: colors.textMuted,
  },
  tag: {
    maxWidth: '100%',
    marginTop: 2,
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: radii.note,
    backgroundColor: colors.mint,
  },
  tagText: { fontSize: 8.8, lineHeight: 12.2, color: colors.textGreen },
  side: { alignItems: 'flex-end', gap: 5 },
  price: { fontSize: 13, lineHeight: 17, color: colors.textGreen },
  actions: { flexDirection: 'row', gap: 5 },
  action: { minHeight: 29, paddingHorizontal: 10 },

  pauseIcon: {
    width: 38,
    height: 38,
    marginTop: 4,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.goldTint,
  },
  pauseTitle: {
    marginTop: 8,
    fontSize: 15.4,
    lineHeight: 20.6,
    textAlign: 'center',
    color: colors.textGreen,
  },
  pauseText: {
    marginTop: 3,
    marginBottom: 6,
    fontSize: 11,
    lineHeight: 15.4,
    textAlign: 'center',
    color: colors.textMuted,
  },
  pauseButton: { minHeight: 40, marginTop: 7, borderRadius: radii.pill },
});
