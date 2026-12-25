import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { FlowHeader } from './FlowHeader';
import { MapArtwork } from './MapArtwork';
import { MdIcon } from './MdIcon';

type Props = {
  location: string;
  onClose: () => void;
  onConfirm: (location: string) => void;
};

const PIN = 34;

/**
 * Full-screen map to choose the address of the job. Mount it only while it is open.
 * BACKEND(maps): typing does not search, and a moved pin has no address yet.
 */
export function LocationPicker({ location, onClose, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  const selected =
    query.trim() || (pin ? t('Pinned place near {location}', { location }) : location);

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <FlowHeader
          title={t('Choose location')}
          subtitle={t('Type the address or tap the map')}
          onBack={onClose}
        />
        <View style={styles.search}>
          <MdIcon name="magnify" size={19} color={colors.iconGrey} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('Street, area or place')}
            placeholderTextColor={colors.iconGrey}
            accessibilityLabel={t('Address of the job')}
            maxLength={120}
            maxFontSizeMultiplier={1.3}
            style={styles.input}
          />
          {query ? (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('Clear the address')}
            >
              <MdIcon name="close-circle" size={17} color={colors.iconGrey} />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={({ nativeEvent }) => {
            setPin({ x: nativeEvent.locationX, y: nativeEvent.locationY });
            setQuery('');
          }}
          accessibilityRole="button"
          accessibilityLabel={t('Map. Tap to move the pin')}
          style={styles.map}
        >
          <MapArtwork />
          <View
            style={[
              styles.pin,
              pin
                ? { left: pin.x - scale(PIN / 2), top: pin.y - scale(PIN) }
                : { left: '50%', top: '50%', marginLeft: -scale(PIN / 2), marginTop: -scale(PIN) },
            ]}
          >
            <MdIcon name="map-marker" size={PIN} color={colors.green} />
          </View>
          <View style={styles.hint}>
            <MdIcon name="gesture-tap" size={13} color={colors.green} />
            <AppText weight="medium" style={styles.hintText}>
              {pin ? t('Tap again to move the pin') : t('Tap the map to place the pin')}
            </AppText>
          </View>
        </Pressable>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, scale(12)) }]}>
          <View style={styles.selected}>
            <MdIcon name="map-marker-check" size={20} color={colors.green} />
            <View style={styles.selectedTexts}>
              <AppText style={styles.selectedLabel}>{t('Selected location')}</AppText>
              <AppText weight="semibold" numberOfLines={2} style={styles.selectedValue}>
                {selected}
              </AppText>
            </View>
          </View>
          <Button
            label={t('Use this location')}
            onPress={() => onConfirm(selected)}
            style={styles.button}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  search: {
    minHeight: 38,
    marginVertical: 9,
    marginHorizontal: spacing.page,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 12,
    backgroundColor: colors.creamEdge,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.text,
  },
  map: { flex: 1, overflow: 'hidden' },
  pin: { position: 'absolute', pointerEvents: 'none' },
  hint: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    paddingVertical: 4,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
    pointerEvents: 'none',
  },
  hintText: { fontSize: 9.8, lineHeight: 13.6, color: colors.textGreen },
  footer: { paddingTop: 10, paddingHorizontal: spacing.page, backgroundColor: colors.cream },
  selected: {
    marginBottom: 9,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 11,
    backgroundColor: colors.mint,
  },
  selectedTexts: { flex: 1 },
  selectedLabel: { fontSize: 9.6, lineHeight: 13, color: colors.textMuted },
  selectedValue: { fontSize: 11.6, lineHeight: 15.6, color: colors.textGreen },
  button: { minHeight: 42, borderRadius: radii.pill },
});
