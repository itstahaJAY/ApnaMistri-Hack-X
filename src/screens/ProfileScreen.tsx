import { useState, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, TextInput, View } from 'react-native';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { LocationPicker } from '../components/LocationPicker';
import { MdIcon, type IconName } from '../components/MdIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { ChevronRightIcon, LockIcon, PencilIcon } from '../components/workerIcons';
import type { CustomerProfile } from '../data/profile';
import { photoUrl } from '../services/api';
import { colors, createStyles, fonts, radii, spacing } from '../theme';

type Props = {
  profile: CustomerProfile;
  activeBookings: number;
  completedBookings: number;
  supportQueries: number;
  notificationCount: number;
  unreadChats: number;
  onSave: (profile: CustomerProfile) => void;
  onOpenBookings: () => void;
  onOpenSupport: () => void;
  onLogout: () => void;
  onNotificationsPress: () => void;
  onTabPress: (tab: MainTab) => void;
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], ...words.slice(1).slice(-1)].map((word) => word.charAt(0)).join('');
};

type SectionProps = {
  icon: IconName;
  title: string;
  link?: { label: string; onPress: () => void };
  children: ReactNode;
};

/** Titled card with an optional link at the end of its title. */
function Section({ icon, title, link, children }: SectionProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <MdIcon name={icon} size={16} color={colors.green} />
        <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        {link ? (
          <Pressable
            onPress={link.onPress}
            hitSlop={12}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <AppText weight="semibold" style={styles.linkText}>
              {link.label}
            </AppText>
            <ChevronRightIcon size={5.2} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </Card>
  );
}

/**
 * The Profile tab. "Edit details" opens the name and the saved address for changes until they are
 * saved. BACKEND(unsaved-changes): leaving drops the changes without a warning.
 */
export function ProfileScreen({
  profile,
  activeBookings,
  completedBookings,
  supportQueries,
  notificationCount,
  unreadChats,
  onSave,
  onOpenBookings,
  onOpenSupport,
  onLogout,
  onNotificationsPress,
  onTabPress,
}: Props) {
  /** Null while nothing is being changed. */
  const [draft, setDraft] = useState<CustomerProfile | null>(null);
  const [choosingAddress, setChoosingAddress] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const { name, address } = draft ?? profile;
  const nameMissing = name.trim() === '';

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t('Profile')}
        subtitle={t('Your details and saved address')}
        notificationCount={notificationCount}
        onNotificationsPress={onNotificationsPress}
      />
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScreenBackground />
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.identity}>
            <View style={styles.avatar}>
              <AppText weight="bold" maxFontSizeMultiplier={1} style={styles.initials}>
                {initials(profile.name)}
              </AppText>
              {/* Over the initials, which stay when the photo cannot be loaded. */}
              {profile.photo ? (
                <Image
                  source={{ uri: photoUrl(profile.photo) }}
                  style={styles.photo}
                  accessible={false}
                />
              ) : null}
            </View>
            <View style={styles.identityTexts}>
              {draft ? (
                <TextInput
                  value={name}
                  onChangeText={(text) => setDraft({ ...draft, name: text })}
                  placeholder={t('Your name')}
                  placeholderTextColor={colors.iconGrey}
                  accessibilityLabel={t('Name')}
                  autoCapitalize="words"
                  maxLength={60}
                  maxFontSizeMultiplier={1.3}
                  style={[styles.input, nameMissing && styles.inputMissing]}
                />
              ) : (
                <AppText weight="bold" style={styles.name}>
                  {name}
                </AppText>
              )}
              <AppText weight="medium" style={styles.phone}>
                {profile.phone}
              </AppText>
              {draft ? (
                <View style={styles.locked}>
                  <LockIcon size={9.2} />
                  <AppText style={styles.hint}>
                    {t('Contact support to change your number')}
                  </AppText>
                </View>
              ) : null}
            </View>
          </Card>

          <Section
            icon="map-marker-outline"
            title={t('Saved address')}
            link={
              draft ? { label: t('Change'), onPress: () => setChoosingAddress(true) } : undefined
            }
          >
            <AppText weight="medium" style={styles.text}>
              {address}
            </AppText>
            <AppText style={styles.hint}>
              {t(
                'New bookings start with this address. You can pick another one for each booking.',
              )}
            </AppText>
          </Section>

          <Section
            icon="calendar-month-outline"
            title={t('My bookings')}
            link={{ label: t('View bookings'), onPress: onOpenBookings }}
          >
            <AppText style={styles.text}>
              {t('{activeBookings} active · {completedBookings} completed', {
                activeBookings,
                completedBookings,
              })}
            </AppText>
          </Section>

          <Section
            icon="headset"
            title={t('24/7 Support')}
            link={{ label: t('Get help'), onPress: onOpenSupport }}
          >
            <AppText style={styles.text}>
              {supportQueries === 0
                ? t('Ask the Apna Mistri team about a job, a price or your account.')
                : t(
                    supportQueries === 1
                      ? 'You have raised 1 query.'
                      : 'You have raised {supportQueries} queries.',
                    { supportQueries },
                  )}
            </AppText>
          </Section>

          <Section icon="translate" title={t('Language')}>
            <View style={styles.language}>
              <LanguageSwitch />
            </View>
          </Section>

          {draft ? null : (
            <Pressable
              onPress={() => setAskLogout(true)}
              hitSlop={6}
              accessibilityRole="button"
              style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
            >
              <AppText weight="semibold" style={styles.logoutText}>
                {t('Log out')}
              </AppText>
            </Pressable>
          )}
        </ScrollView>

        <View style={styles.actions}>
          {draft ? (
            <>
              <Button
                label={t('Cancel')}
                variant="outline"
                onPress={() => setDraft(null)}
                style={styles.action}
              />
              <Button
                label={t('Save changes')}
                disabled={nameMissing}
                onPress={() => {
                  onSave({ ...draft, name: name.trim() });
                  setDraft(null);
                }}
                style={styles.action}
              />
            </>
          ) : (
            <Button
              label={t('Edit details')}
              leading={<PencilIcon size={11} color={colors.creamText} />}
              onPress={() => setDraft(profile)}
              style={styles.action}
            />
          )}
        </View>
      </KeyboardAvoidingView>
      <BottomTabBar active="profile" unreadChats={unreadChats} onTabPress={onTabPress} />

      <ConfirmDialog
        visible={askLogout}
        title={t('Log out?')}
        message={t('You will need your password to log in again.')}
        confirmLabel={t('Log out')}
        onConfirm={() => {
          setAskLogout(false);
          onLogout();
        }}
        onCancel={() => setAskLogout(false)}
      />
      {draft && choosingAddress ? (
        <LocationPicker
          location={address}
          onClose={() => setChoosingAddress(false)}
          onConfirm={(location) => {
            setDraft({ ...draft, address: location });
            setChoosingAddress(false);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1 },
  pressed: { opacity: 0.6 },
  language: { marginTop: 7 },
  content: { paddingTop: 12, paddingHorizontal: spacing.gutter, paddingBottom: 14, gap: 9 },

  identity: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.avatarRing,
    borderRadius: 27,
    backgroundColor: colors.mint,
    overflow: 'hidden',
  },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  initials: { fontSize: 19, lineHeight: 25, color: colors.textGreen },
  identityTexts: { flex: 1 },
  name: { fontSize: 16, lineHeight: 22, color: colors.textGreen },
  input: {
    minHeight: 32,
    marginBottom: 4,
    paddingVertical: 0,
    paddingHorizontal: 9,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.field,
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
    backgroundColor: colors.creamEdge,
  },
  inputMissing: { borderColor: colors.danger },
  phone: { fontSize: 11.8, lineHeight: 16.6, color: colors.textMuted },
  locked: { marginTop: 1, flexDirection: 'row', alignItems: 'center', gap: 4.4 },

  card: { paddingTop: 9, paddingBottom: 10, paddingHorizontal: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontSize: 12.6, lineHeight: 17.4, color: colors.textGreen },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { fontSize: 11, lineHeight: 16, color: colors.textGreen },
  text: { marginTop: 4, fontSize: 11.6, lineHeight: 16.2 },
  hint: { flexShrink: 1, marginTop: 1, fontSize: 10, lineHeight: 14, color: colors.textMuted },

  logout: { paddingVertical: 7, alignSelf: 'center' },
  logoutText: { fontSize: 12, lineHeight: 17, color: colors.dangerText },

  actions: {
    paddingVertical: 8,
    paddingHorizontal: spacing.gutter,
    flexDirection: 'row',
    gap: 8,
  },
  action: { flex: 1, minHeight: 39, borderRadius: radii.pill },
});
