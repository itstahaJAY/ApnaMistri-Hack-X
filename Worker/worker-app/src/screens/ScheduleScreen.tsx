import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BookingTypeTag } from '../components/BookingTypeTag';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenBackground } from '../components/ScreenBackground';
import { SelectField } from '../components/SelectField';
import { TitleHeader } from '../components/TitleHeader';
import { withDots } from '../components/dots';
import { InfoIcon } from '../components/icons';
import { ChevronRightIcon, LockSolidIcon } from '../components/workerIcons';
import { BOOKING_TYPES, bookingTypeOf } from '../data/bookingType';
import { bySchedule, type Booking } from '../data/bookings';
import {
  bookingWeek,
  fullDate,
  HOURS,
  toMinutes,
  type Availability,
  type DayHours,
  type Weekday,
} from '../data/schedule';
import { colors, createStyles, radii, spacing } from '../theme';

type Props = {
  availability: Availability;
  /** Confirmed bookings that are not finished yet. */
  bookings: Booking[];
  onSave: (availability: Availability) => void;
  onOpenBooking: (booking: Booking) => void;
  onBack: () => void;
  requestCount: number;
  onTabPress: (tab: MainTab) => void;
};

const SAVED_MESSAGE_MS = 1800;
const startTimes = HOURS.slice(0, -1);
const endTimes = (from: string) => HOURS.filter((time) => toMinutes(time) > toMinutes(from));

/** Weekly working hours, with the confirmed bookings that block them. */
export function ScheduleScreen({
  availability,
  bookings,
  onSave,
  onOpenBooking,
  onBack,
  requestCount,
  onTabPress,
}: Props) {
  // BACKEND(unsaved-changes): leaving drops the draft without a warning.
  const [draft, setDraft] = useState(availability);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), SAVED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [saved]);

  const change = (weekday: Weekday, changes: Partial<DayHours>) => {
    setDraft((current) => {
      const next = { ...current[weekday], ...changes };
      // Keep the end after the start.
      if (toMinutes(next.to) <= toMinutes(next.from)) next.to = endTimes(next.from)[0];
      return { ...current, [weekday]: next };
    });
    setSaved(false);
  };

  return (
    <View style={styles.screen}>
      <TitleHeader title={t('My Schedule')} onBack={onBack} />
      <View style={styles.body}>
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.note}>
            <InfoIcon size={14} color={colors.confirmedIcon} />
            <AppText style={styles.noteText}>
              {t(
                'Your hours repeat every week. Confirmed bookings block their time automatically.',
              )}
            </AppText>
          </View>

          {bookingWeek().map(({ name, weekday, date }) => {
            const { working, from, to } = draft[weekday];
            const blocked = bookings
              .filter((booking) => booking.date === fullDate(name))
              .sort(bySchedule);
            return (
              <Card key={weekday} style={styles.day}>
                <View style={styles.dayTop}>
                  <View style={styles.dayText}>
                    <AppText weight="semibold" accessibilityRole="header" style={styles.dayName}>
                      {t(weekday)}
                    </AppText>
                    <AppText style={styles.dayDate}>
                      {withDots(name === 'Today' ? t('Today ▪ {date}', { date }) : date)}
                    </AppText>
                  </View>
                  <AppText style={styles.state}>{working ? t('Working') : t('Day off')}</AppText>
                  <Switch
                    value={working}
                    onValueChange={(value) => change(weekday, { working: value })}
                    accessibilityLabel={t('Work on {weekday}', { weekday: t(weekday) })}
                    trackColor={{ false: colors.stepPending, true: colors.confirmedIcon }}
                    thumbColor={colors.creamEdge}
                    ios_backgroundColor={colors.stepPending}
                  />
                </View>

                {working ? (
                  <View style={styles.hours}>
                    <SelectField
                      title={t('{weekday} from', { weekday: t(weekday) })}
                      value={from}
                      options={startTimes}
                      onChange={(time) => change(weekday, { from: time })}
                      style={styles.hour}
                    />
                    <AppText style={styles.state}>{t('to')}</AppText>
                    <SelectField
                      title={t('{weekday} until', { weekday: t(weekday) })}
                      value={to}
                      options={endTimes(from)}
                      onChange={(time) => change(weekday, { to: time })}
                      style={styles.hour}
                    />
                  </View>
                ) : null}

                {blocked.map((booking) => {
                  const type = bookingTypeOf(!booking.urgent);
                  return (
                    <Pressable
                      key={booking.id}
                      onPress={() => onOpenBooking(booking)}
                      accessibilityRole="button"
                      accessibilityLabel={`${t(BOOKING_TYPES[type].name)}, ${t(booking.time)}: ${booking.customerName}, ${t(booking.job)}`}
                      style={({ pressed }) => [styles.booking, pressed && styles.pressed]}
                    >
                      <LockSolidIcon size={10} color={colors.green} />
                      <View style={styles.bookingText}>
                        <View style={styles.bookingTop}>
                          <AppText weight="semibold" style={styles.bookingTime}>
                            {t(booking.time)}
                          </AppText>
                          <BookingTypeTag type={type} />
                        </View>
                        <AppText style={styles.bookingJob}>
                          {withDots(`${booking.customerName} ▪ ${t(booking.job)}`)}
                        </AppText>
                      </View>
                      <ChevronRightIcon size={5.6} />
                    </Pressable>
                  );
                })}
              </Card>
            );
          })}
        </ScrollView>
        <View style={styles.saveBar}>
          <Button
            label={saved ? t('Schedule saved') : t('Save schedule')}
            fontSize={11.8}
            onPress={() => {
              onSave(draft);
              setSaved(true);
            }}
          />
        </View>
      </View>
      <BottomTabBar active="profile" requestCount={requestCount} onTabPress={onTabPress} />
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: colors.parchment },
  body: { flex: 1 },
  content: {
    paddingTop: 14.9,
    paddingHorizontal: spacing.page,
    paddingBottom: 14,
    gap: 7.9,
  },
  pressed: { opacity: 0.6 },

  note: {
    paddingVertical: 6.6,
    paddingHorizontal: 10.6,
    flexDirection: 'row',
    gap: 8.2,
    borderRadius: 6,
    backgroundColor: colors.mint,
  },
  noteText: { flex: 1, fontSize: 10.6, lineHeight: 14.4, color: colors.textGreen },

  day: { paddingVertical: 8, paddingHorizontal: 10.6, gap: 7 },
  dayTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dayText: { flex: 1 },
  dayName: { fontSize: 12.1, lineHeight: 16 },
  dayDate: { fontSize: 9.8, lineHeight: 13.4, color: colors.textMuted },
  state: { fontSize: 10.2, lineHeight: 14, color: colors.textMuted },
  hours: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hour: { flex: 1, minHeight: 27 },

  booking: {
    paddingVertical: 5.6,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8.4,
    borderRadius: radii.field,
    backgroundColor: colors.note,
  },
  bookingText: { flex: 1 },
  bookingTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  bookingTime: { fontSize: 10.6, lineHeight: 14.4, color: colors.textGreen },
  bookingJob: { fontSize: 9.8, lineHeight: 13.6, color: colors.textMuted },

  saveBar: {
    paddingTop: 8,
    paddingBottom: 8.4,
    paddingHorizontal: spacing.page,
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
});
