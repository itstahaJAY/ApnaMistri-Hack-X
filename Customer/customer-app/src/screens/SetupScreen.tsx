import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { ChoiceRow } from '../components/ChoiceRow';
import { DateTimePicker } from '../components/DateTimePicker';
import { FlowHeader } from '../components/FlowHeader';
import { LocationPicker } from '../components/LocationPicker';
import { MdIcon } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { SetupOption } from '../components/SetupOption';
import { CATEGORIES, findCategory } from '../data/categories';
import { searchWindow, type Search } from '../data/search';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';
import { formatSlot, urgentWindows } from '../utils/bookingTimes';

type Props = {
  search: Search;
  /** From the customer's profile. */
  savedAddress: string;
  onChange: (changes: Partial<Search>) => void;
  onBack: () => void;
  onSearch: () => void;
};

type Picker = 'category' | 'location' | 'map' | 'time';

const MIN_DESCRIPTION = 4;
const MAX_DESCRIPTION = 300;

/** What, where and when: the form before a search. */
export function SetupScreen({ search, savedAddress, onChange, onBack, onSearch }: Props) {
  const insets = useSafeAreaInsets();
  const [picker, setPicker] = useState<Picker | null>(null);
  const [error, setError] = useState<string | null>(null);
  const urgent = search.type === 'urgent';
  const close = () => setPicker(null);

  /** Saves a choice made in a sheet. */
  const choose = (changes: Partial<Search>) => {
    onChange(changes);
    setError(null);
    close();
  };

  const submit = () => {
    if (!search.category) return setError(t('Choose a worker category to continue.'));
    if (search.description.trim().length < MIN_DESCRIPTION) {
      return setError(t('Add a short description so workers know what needs fixing.'));
    }
    onSearch();
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <FlowHeader title={urgent ? t('Urgent Booking') : t('Schedule Booking')} onBack={onBack} />
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, scale(16)) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => onChange({ type: urgent ? 'scheduled' : 'urgent' })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.switch, pressed && styles.pressed]}
          >
            <MdIcon
              name={urgent ? 'calendar-month-outline' : 'lightning-bolt'}
              size={17}
              color={colors.green}
            />
            <AppText style={styles.switchText}>
              {urgent ? t('Prefer a later date? ') : t('Need help today? ')}
              <AppText weight="bold" style={styles.switchText}>
                {urgent ? t('Schedule Booking') : t('Urgent Booking')}
              </AppText>
            </AppText>
            <MdIcon name="chevron-right" size={17} color={colors.green} />
          </Pressable>

          <SetupOption
            icon={findCategory(search.category)?.icon ?? 'tools'}
            label={t('Worker category')}
            value={t(search.category ?? 'Select category')}
            onPress={() => setPicker('category')}
          />
          <SetupOption
            icon="map-marker"
            label={t('Location')}
            value={search.location}
            action={t('Change')}
            onPress={() => setPicker('location')}
          />
          <SetupOption
            icon="calendar-clock"
            label={urgent ? t('Time window') : t('Date & time')}
            value={formatSlot(searchWindow(search)).replace(' · ', '\n')}
            onPress={() => setPicker('time')}
          />

          <View style={styles.describe}>
            <MdIcon name="text-box-outline" size={19} color={colors.green} />
            <AppText weight="bold" style={styles.describeText}>
              {t('Describe the work')}
            </AppText>
          </View>
          <View style={styles.box}>
            <TextInput
              value={search.description}
              onChangeText={(description) => {
                onChange({ description });
                setError(null);
              }}
              placeholder={t('What needs fixing or installing?')}
              placeholderTextColor={colors.iconGrey}
              accessibilityLabel={t('Describe the work')}
              multiline
              maxLength={MAX_DESCRIPTION}
              maxFontSizeMultiplier={1.3}
              style={styles.input}
            />
            <AppText style={styles.count}>
              {search.description.length}/{MAX_DESCRIPTION}
            </AppText>
          </View>
          {error ? (
            <AppText weight="medium" accessibilityRole="alert" style={styles.error}>
              {error}
            </AppText>
          ) : null}

          <Button
            label={urgent ? t('Search workers now') : t('Search available workers')}
            fontSize={14}
            leading={<MdIcon name="magnify" size={20} color={colors.creamText} />}
            onPress={submit}
            style={styles.submit}
          />
          <AppText style={styles.note}>
            {t('Workers see your request, and an estimated price is prepared after matching.')}
          </AppText>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheet
        visible={picker === 'category'}
        title={t('Choose a worker category')}
        onClose={close}
      >
        {CATEGORIES.map(({ name, icon }) => (
          <ChoiceRow
            key={name}
            icon={icon}
            title={t(name)}
            selected={name === search.category}
            onPress={() => choose({ category: name })}
          />
        ))}
      </BottomSheet>

      <BottomSheet visible={picker === 'location'} title={t('Where is the job?')} onClose={close}>
        <ChoiceRow
          icon="map-marker"
          title={t('Use my saved location')}
          subtitle={savedAddress}
          selected={search.location === savedAddress}
          onPress={() => choose({ location: savedAddress })}
        />
        <ChoiceRow
          icon="map-marker-outline"
          title={t('Choose a different location')}
          subtitle={
            search.location === savedAddress
              ? t('Pick it on the map')
              : t('Now: {location}', { location: search.location })
          }
          selected={search.location !== savedAddress}
          onPress={() => setPicker('map')}
        />
      </BottomSheet>

      <BottomSheet
        visible={picker === 'time'}
        title={urgent ? t('Choose a time window') : t('Choose date & time')}
        onClose={close}
      >
        {urgent ? (
          urgentWindows(new Date()).map((slot) => (
            <ChoiceRow
              key={slot.from}
              icon="calendar-clock"
              title={formatSlot(slot)}
              selected={formatSlot(slot) === formatSlot(search.urgentWindow)}
              onPress={() => choose({ urgentWindow: slot })}
            />
          ))
        ) : (
          <DateTimePicker
            date={search.date}
            slot={search.scheduledWindow}
            onApply={(date, scheduledWindow) => choose({ date, scheduledWindow })}
          />
        )}
      </BottomSheet>

      {picker === 'map' ? (
        <LocationPicker
          location={search.location}
          onClose={close}
          onConfirm={(location) => choose({ location })}
        />
      ) : null}
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  content: { paddingTop: 10, paddingHorizontal: spacing.page },
  pressed: { opacity: 0.7 },
  switch: {
    minHeight: 34,
    marginBottom: 9,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 11,
    backgroundColor: colors.mint,
  },
  switchText: { flex: 1, fontSize: 11, lineHeight: 15.2, color: colors.textGreen },
  describe: { marginTop: 5, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
  describeText: { fontSize: 13.4, lineHeight: 18, color: colors.textGreen },
  box: {
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 7,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: 15,
    backgroundColor: colors.creamEdge,
  },
  input: {
    minHeight: 66,
    padding: 0,
    textAlignVertical: 'top',
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.text,
  },
  count: { alignSelf: 'flex-end', fontSize: 9.4, lineHeight: 13, color: colors.textMuted },
  error: { marginTop: 6, fontSize: 10.8, lineHeight: 15, color: colors.dangerText },
  submit: { minHeight: 46, marginTop: 13, borderRadius: radii.pill },
  note: {
    marginTop: 7,
    paddingHorizontal: 12,
    fontSize: 9.8,
    lineHeight: 13.8,
    textAlign: 'center',
    color: colors.textMuted,
  },
});
