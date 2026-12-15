import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { t, tDay } from '../i18n';
import { colors, createStyles, radii } from '../theme';
import {
  bookableDays,
  endTimes,
  formatDay,
  formatSlot,
  isSameDay,
  shortDay,
  startTimes,
  type TimeSlot,
} from '../utils/bookingTimes';
import { AppText } from './AppText';
import { Button } from './Button';
import { MdIcon } from './MdIcon';

type Props = {
  date: Date;
  slot: TimeSlot;
  /** Times that were already turned down. They cannot be chosen again. */
  refused?: TimeSlot[];
  /** Text of the button. */
  action?: string;
  onApply: (date: Date, slot: TimeSlot) => void;
};

/** The wanted time, or the first possible one. Undefined when there is none. */
const pick = (times: string[], wanted: string): string | undefined =>
  times.includes(wanted) ? wanted : times[0];

/** A day within the next seven, and a start and end time between 6 AM and 10 PM. */
export function DateTimePicker({
  date: initialDate,
  slot,
  refused = [],
  action = t('Apply date & time'),
  onApply,
}: Props) {
  const [now] = useState(() => new Date());
  const [date, setDate] = useState(initialDate);
  const [wantedFrom, setWantedFrom] = useState(slot.from);
  const [wantedTo, setWantedTo] = useState(slot.to);
  const [open, setOpen] = useState<'from' | 'to' | null>(null);

  const starts = startTimes(date, now);
  const from = pick(starts, wantedFrom);
  const ends = from ? endTimes(from) : [];
  const to = pick(ends, wantedTo);
  const chosen = from && to ? { day: formatDay(date), from, to } : null;

  const isRefused =
    chosen !== null && refused.some((item) => formatSlot(item) === formatSlot(chosen));

  const times = open === 'from' ? starts : ends;
  const current = open === 'from' ? from : to;
  const choose = (time: string) => {
    if (open === 'from') setWantedFrom(time);
    else setWantedTo(time);
    setOpen(null);
  };

  return (
    <View>
      <AppText weight="semibold" style={styles.heading}>
        {t('Date')}
      </AppText>
      <View style={styles.days}>
        {bookableDays(now).map((day, index) => {
          const selected = isSameDay(day, date);
          return (
            <Pressable
              key={day.getTime()}
              onPress={() => {
                setDate(day);
                setOpen(null);
              }}
              accessibilityRole="button"
              accessibilityLabel={tDay(formatDay(day))}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.day,
                selected && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              <AppText
                weight="medium"
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={[styles.dayName, selected && styles.textSelected]}
              >
                {shortDay(day, index)}
              </AppText>
              <AppText
                weight="bold"
                maxFontSizeMultiplier={1}
                style={[styles.dayNumber, selected && styles.textSelected]}
              >
                {day.getDate()}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText weight="semibold" style={styles.heading}>
        {t('Time')}
      </AppText>
      {chosen ? (
        <View style={styles.fields}>
          {(['from', 'to'] as const).map((field) => (
            <Pressable
              key={field}
              onPress={() => setOpen(open === field ? null : field)}
              accessibilityRole="button"
              accessibilityState={{ expanded: open === field }}
              style={[styles.field, open === field && styles.fieldOpen]}
            >
              <View style={styles.fieldTexts}>
                <AppText style={styles.fieldLabel}>
                  {field === 'from' ? t('Start') : t('End')}
                </AppText>
                <AppText weight="semibold" style={styles.fieldValue}>
                  {chosen[field]}
                </AppText>
              </View>
              <MdIcon name="chevron-down" size={17} color={colors.green} />
            </Pressable>
          ))}
        </View>
      ) : (
        <AppText style={styles.none}>{t('No times are left today. Choose another day.')}</AppText>
      )}
      {chosen && open ? (
        <ScrollView style={styles.times} contentContainerStyle={styles.grid} nestedScrollEnabled>
          {times.map((time) => (
            <Pressable
              key={time}
              onPress={() => choose(time)}
              accessibilityRole="button"
              accessibilityState={{ selected: time === current }}
              style={({ pressed }) => [
                styles.time,
                time === current && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              <AppText
                weight="medium"
                style={[styles.timeText, time === current && styles.textSelected]}
              >
                {time}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {chosen ? (
        <View style={styles.preview}>
          <MdIcon name="calendar-clock" size={15} color={colors.green} />
          <AppText weight="semibold" style={styles.previewText}>
            {formatSlot(chosen)}
          </AppText>
        </View>
      ) : null}
      {isRefused ? (
        <AppText style={[styles.none, styles.refused]}>
          {t('This time was already turned down. Choose another one.')}
        </AppText>
      ) : null}
      <Button
        label={action}
        disabled={!chosen || isRefused}
        onPress={() => chosen && onApply(date, chosen)}
        style={styles.apply}
      />
    </View>
  );
}

const styles = createStyles({
  heading: {
    marginTop: 6,
    marginBottom: 5,
    fontSize: 11.4,
    lineHeight: 15.6,
    color: colors.textGreen,
  },
  days: { flexDirection: 'row', gap: 4 },
  day: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 9,
    backgroundColor: colors.creamEdge,
  },
  selected: { borderColor: colors.green, backgroundColor: colors.green },
  textSelected: { color: colors.creamText },
  dayName: { fontSize: 8.8, lineHeight: 12, color: colors.textMuted },
  dayNumber: { marginTop: 1, fontSize: 13, lineHeight: 17, color: colors.textGreen },
  fields: { flexDirection: 'row', gap: 7 },
  field: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 4,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 9,
    backgroundColor: colors.creamEdge,
  },
  fieldOpen: { borderColor: colors.green },
  fieldTexts: { flex: 1 },
  fieldLabel: { fontSize: 9, lineHeight: 12.4, color: colors.textMuted },
  fieldValue: { fontSize: 11.8, lineHeight: 16, color: colors.textGreen },
  none: { fontSize: 10.8, lineHeight: 15, color: colors.dangerText },
  refused: { marginTop: 6 },
  times: { maxHeight: 132, marginTop: 7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  time: {
    width: '31.5%',
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: 7,
    backgroundColor: colors.creamEdge,
  },
  timeText: { fontSize: 10.4, lineHeight: 14.4, color: colors.textGreen },
  preview: {
    marginTop: 10,
    paddingVertical: 7,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 8,
    backgroundColor: colors.mint,
  },
  previewText: { flex: 1, fontSize: 10.8, lineHeight: 15, color: colors.textGreen },
  apply: { minHeight: 40, marginTop: 9, borderRadius: radii.pill },
  pressed: { opacity: 0.7 },
});
