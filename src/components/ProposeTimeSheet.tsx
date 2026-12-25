import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import {
  bookingWeek,
  formatSlot,
  HOURS,
  toMinutes,
  type Availability,
  type TimeSlot,
} from '../data/schedule';
import { colors, createStyles, spacing } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { ClockIcon } from './icons';
import { SelectField } from './SelectField';
import { CalendarOutlineIcon, CloseIcon } from './workerIcons';

type Props = {
  visible: boolean;
  /** The time the customer asked for. */
  currentSlot: TimeSlot;
  /** Only the worker's own days and hours are offered. */
  availability: Availability;
  /** Why the worker is not free at a time, or null. */
  findConflict: (slot: TimeSlot) => string | null;
  onClose: () => void;
  onSend: (slot: TimeSlot) => void;
};

const hoursBetween = (from: string, to: string) =>
  HOURS.filter((time) => toMinutes(time) >= toMinutes(from) && toMinutes(time) <= toMinutes(to));

/** Bottom sheet for offering the customer another day or time. */
export function ProposeTimeSheet({
  visible,
  currentSlot,
  availability,
  findConflict,
  onClose,
  onSend,
}: Props) {
  const insets = useSafeAreaInsets();
  const [choice, setChoice] = useState<TimeSlot>({
    day: 'Tuesday',
    from: '2:00 PM',
    to: '6:00 PM',
  });
  const change = (changes: Partial<TimeSlot>) =>
    setChoice((current) => ({ ...current, ...changes }));

  // The choice is kept inside the days and hours the worker has set.
  const days = bookingWeek().filter(({ weekday }) => availability[weekday].working);
  const chosenDay = days.find(({ name }) => name === choice.day) ?? days[0];
  const hours = chosenDay
    ? hoursBetween(availability[chosenDay.weekday].from, availability[chosenDay.weekday].to)
    : [];
  const starts = hours.slice(0, -1);
  const from = starts.includes(choice.from) ? choice.from : starts[0];
  const ends = hours.slice(hours.indexOf(from) + 1);
  const to = ends.includes(choice.to) ? choice.to : ends[0];
  const slot = chosenDay ? { day: chosenDay.name, from, to } : null;
  const problem = slot
    ? findConflict(slot)
    : t('You have no working days. Set them in My Schedule first.');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel={t('Close')} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(insets.bottom, 18.6) },
            ]}
          >
            <View style={styles.titleRow}>
              <AppText weight="bold" accessibilityRole="header" style={styles.title}>
                {t('Propose a different time')}
              </AppText>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={t('Close')}
                style={({ pressed }) => [styles.close, pressed && styles.pressed]}
              >
                <CloseIcon size={10.4} color={colors.textGreen} />
              </Pressable>
            </View>

            <View style={styles.current}>
              <CalendarOutlineIcon size={13.6} color={colors.avatarRing} />
              <AppText style={styles.currentText}>
                {t('Current requested time: {slot}', { slot: formatSlot(currentSlot) })}
              </AppText>
            </View>

            <AppText weight="semibold" style={styles.label}>
              {t('Select proposed alternative')}
            </AppText>
            {slot ? (
              <>
                <SelectField
                  large
                  title={t('Day')}
                  value={slot.day}
                  options={days.map(({ name }) => name)}
                  onChange={(day) => change({ day })}
                  icon={<CalendarOutlineIcon size={17} mark="dots" />}
                />
                <View style={styles.times}>
                  <SelectField
                    large
                    title={t('From')}
                    value={from}
                    options={starts}
                    onChange={(time) => change({ from: time })}
                    icon={<ClockIcon size={17.6} />}
                    style={styles.time}
                  />
                  <SelectField
                    large
                    title={t('To')}
                    value={to}
                    options={ends}
                    onChange={(time) => change({ to: time })}
                    icon={<ClockIcon size={17.6} />}
                    style={styles.time}
                  />
                </View>
              </>
            ) : null}

            <AppText
              weight={problem ? 'medium' : 'regular'}
              accessibilityLiveRegion="polite"
              style={[styles.help, problem !== null && styles.problem]}
            >
              {problem ??
                t('The customer must accept this proposal for the new time to be confirmed.')}
            </AppText>
            <Button
              label={t('Send time proposal')}
              fontSize={14.4}
              disabled={problem !== null}
              onPress={() => {
                if (slot) onSend(slot);
              }}
              style={styles.button}
            />
            <Button
              label={t('Cancel')}
              variant="outline"
              fontSize={14.2}
              onPress={onClose}
              style={[styles.button, styles.cancel]}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = createStyles({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  sheet: {
    maxHeight: '92%',
    paddingTop: 7.2,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.cream,
  },
  handle: {
    width: 34,
    height: 4.2,
    alignSelf: 'center',
    borderRadius: 2.1,
    backgroundColor: colors.sage,
  },
  content: { paddingTop: 15.6, paddingHorizontal: spacing.page },
  titleRow: { minHeight: 26.4, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontSize: 18.3, lineHeight: 25, color: colors.textGreen },
  close: {
    width: 26.4,
    height: 26.4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13.2,
    backgroundColor: colors.parchment,
  },
  current: {
    minHeight: 40.6,
    marginTop: 15,
    paddingVertical: 8,
    paddingHorizontal: 12.8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8.6,
    borderWidth: 0.8,
    borderColor: colors.sage,
    borderRadius: 7.5,
    backgroundColor: colors.mint,
  },
  currentText: { flexShrink: 1, fontSize: 11.6, lineHeight: 18, color: colors.textGreen },
  label: {
    marginTop: 14.6,
    marginBottom: 7.6,
    fontSize: 14.1,
    lineHeight: 20,
    color: colors.textGreen,
  },
  times: { marginTop: 12.2, flexDirection: 'row', gap: 9.8 },
  time: { flex: 1 },
  help: { marginTop: 14.4, fontSize: 10.6, lineHeight: 16, color: colors.textMuted },
  problem: { color: colors.brown },
  button: { minHeight: 37.2, marginTop: 14.4 },
  cancel: { marginTop: 9.8 },
  pressed: { opacity: 0.6 },
});
