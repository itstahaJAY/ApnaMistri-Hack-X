import { useRef, useState, type ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';

import { AppText } from '../components/AppText';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ScreenBackground } from '../components/ScreenBackground';
import { SelectField } from '../components/SelectField';
import { HeaderLink, TitleHeader } from '../components/TitleHeader';
import { CheckCircleIcon, InfoIcon, StarIcon } from '../components/icons';
import {
  CalendarOutlineIcon,
  ChevronRightIcon,
  CloseIcon,
  LockIcon,
  PencilIcon,
  PinOutlineIcon,
  PlusIcon,
  ResizeHandleIcon,
  WrenchIcon,
} from '../components/workerIcons';
import { ABOUT_LIMIT, EXPERIENCE_YEARS, TRADES, type WorkerProfile } from '../data/profile';
import { colors, createStyles, fonts, radii, spacing } from '../theme';

type Props = {
  profile: WorkerProfile;
  /** Summary of the weekly schedule. */
  availability: string;
  onSave: (profile: WorkerProfile) => void;
  onBack: () => void;
  onManageSchedule: () => void;
  onLogout: () => void;
  requestCount: number;
  onTabPress: (tab: MainTab) => void;
};

const yearsLabel = (years: number) => (years === 1 ? '1 Year' : `${years} Years`);
const YEAR_OPTIONS = EXPERIENCE_YEARS.map(yearsLabel);

function CardTitle({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <View style={styles.cardTitle}>
      <View style={styles.cardIcon}>{icon}</View>
      <AppText weight="semibold" accessibilityRole="header" style={styles.cardTitleText}>
        {children}
      </AppText>
    </View>
  );
}

/** Shows the saved details. "Edit Details" opens them for changes until they are saved. */
export function EditProfileScreen({
  profile,
  availability,
  onSave,
  onBack,
  onManageSchedule,
  onLogout,
  requestCount,
  onTabPress,
}: Props) {
  // BACKEND(unsaved-changes): leaving drops the draft without a warning; a blank name can be saved.
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const shown = editing ? draft : profile;
  /** Text of the skill being added, or null when the field is closed. */
  const [newSkill, setNewSkill] = useState<string | null>(null);
  const [askLogout, setAskLogout] = useState(false);
  const nameInput = useRef<TextInputInstance>(null);
  const areaInput = useRef<TextInputInstance>(null);

  const update = (changes: Partial<WorkerProfile>) =>
    setDraft((current) => ({ ...current, ...changes }));

  /** The draft with the skill that is still being typed. */
  const withNewSkill = (current: WorkerProfile) => {
    const skill = newSkill?.trim();
    return skill && !current.skills.includes(skill)
      ? { ...current, skills: [...current.skills, skill] }
      : current;
  };
  const addSkill = () => {
    setDraft(withNewSkill);
    setNewSkill(null);
  };

  const startEditing = () => {
    setDraft(profile);
    setNewSkill(null);
    setEditing(true);
  };
  const saveChanges = () => {
    onSave(withNewSkill(draft));
    setEditing(false);
  };

  return (
    <View style={styles.screen}>
      <TitleHeader
        title={editing ? 'Edit Profile' : 'Profile'}
        onBack={onBack}
        right={<HeaderLink label="Log out" onPress={() => setAskLogout(true)} />}
      />
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScreenBackground />
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.identity}>
            {/* The photo is set at registration and cannot be changed here. */}
            <Image source={profile.avatar} style={styles.avatar} accessible={false} />

            <View style={styles.identityBody}>
              <View style={styles.identityTop}>
                <View style={styles.identityFields}>
                  {editing ? (
                    <>
                      <View style={styles.field}>
                        <TextInput
                          ref={nameInput}
                          value={draft.name}
                          onChangeText={(name) => update({ name })}
                          accessibilityLabel="Name"
                          autoCapitalize="words"
                          maxFontSizeMultiplier={1.3}
                          style={[styles.input, styles.nameInput]}
                        />
                        <Pressable
                          onPress={() => nameInput.current?.focus()}
                          hitSlop={10}
                          accessibilityRole="button"
                          accessibilityLabel="Edit name"
                        >
                          <PencilIcon size={11} />
                        </Pressable>
                      </View>
                      <SelectField
                        title="Trade"
                        value={draft.trade}
                        options={TRADES}
                        onChange={(trade) => update({ trade })}
                      />
                    </>
                  ) : (
                    <>
                      <AppText weight="semibold" style={styles.name}>
                        {profile.name}
                      </AppText>
                      <AppText style={styles.trade}>{profile.trade}</AppText>
                    </>
                  )}
                </View>
                {profile.verified ? (
                  <View style={styles.verified}>
                    <CheckCircleIcon size={10.6} />
                    <AppText weight="semibold" style={styles.verifiedLabel}>
                      Verified Worker
                    </AppText>
                  </View>
                ) : null}
              </View>

              <View style={styles.stats}>
                <AppText weight="semibold" style={styles.statsText}>
                  {profile.rating.toFixed(1)}
                </AppText>
                <StarIcon size={10.4} />
                <AppText weight="semibold" style={[styles.statsText, styles.statsRest]}>
                  <Text style={styles.statsJobs}>({profile.jobCount} jobs)</Text>
                  {` · ${shown.yearsExperience} ${shown.yearsExperience === 1 ? 'yr' : 'yrs'} experience`}
                </AppText>
              </View>
              <View style={styles.locked}>
                <LockIcon size={9.2} />
                <AppText style={styles.lockedText}>Read-only stats from completed jobs</AppText>
              </View>
            </View>
          </Card>

          <Card style={styles.card}>
            <CardTitle icon={<WrenchIcon size={12.2} />}>Skills & Specialities</CardTitle>
            <View style={styles.chips}>
              {shown.skills.map((skill) => (
                <View key={skill} style={styles.chip}>
                  <AppText style={styles.chipLabel}>{skill}</AppText>
                  {editing ? (
                    <Pressable
                      onPress={() =>
                        update({ skills: draft.skills.filter((other) => other !== skill) })
                      }
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${skill}`}
                    >
                      <CloseIcon size={7} />
                    </Pressable>
                  ) : null}
                </View>
              ))}
              {!editing ? null : newSkill === null ? (
                <Pressable
                  onPress={() => setNewSkill('')}
                  hitSlop={6}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.chip, styles.addChip, pressed && styles.pressed]}
                >
                  <PlusIcon size={8} />
                  <AppText style={styles.chipLabel}>Add skill</AppText>
                </Pressable>
              ) : (
                <View style={[styles.chip, styles.addChip]}>
                  <TextInput
                    autoFocus
                    value={newSkill}
                    onChangeText={setNewSkill}
                    onBlur={addSkill}
                    placeholder="New skill"
                    placeholderTextColor={colors.iconGrey}
                    accessibilityLabel="New skill"
                    returnKeyType="done"
                    maxLength={30}
                    maxFontSizeMultiplier={1.3}
                    style={[styles.input, styles.skillInput]}
                  />
                </View>
              )}
            </View>
          </Card>

          <Card style={styles.experience}>
            <View style={styles.experienceRow}>
              <CardTitle icon={<CalendarOutlineIcon size={11.4} />}>Years of Experience</CardTitle>
              {editing ? (
                <SelectField
                  title="Years of Experience"
                  value={yearsLabel(draft.yearsExperience)}
                  options={YEAR_OPTIONS}
                  onChange={(label) => update({ yearsExperience: YEAR_OPTIONS.indexOf(label) + 1 })}
                  style={styles.yearsField}
                />
              ) : (
                <AppText style={styles.years}>{yearsLabel(profile.yearsExperience)}</AppText>
              )}
            </View>
            <View style={styles.areaTitle}>
              <CardTitle icon={<PinOutlineIcon size={10.6} />}>Service Area</CardTitle>
            </View>
            <View style={styles.areaRow}>
              <View style={styles.cardIcon}>
                <PinOutlineIcon size={10.6} color={colors.textMuted} />
              </View>
              {editing ? (
                <>
                  <TextInput
                    ref={areaInput}
                    value={draft.serviceArea}
                    onChangeText={(serviceArea) => update({ serviceArea })}
                    accessibilityLabel="Service area"
                    maxFontSizeMultiplier={1.3}
                    style={[styles.input, styles.areaInput]}
                  />
                  <Pressable
                    onPress={() => areaInput.current?.focus()}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Edit service area"
                  >
                    <PencilIcon size={11} />
                  </Pressable>
                </>
              ) : (
                <AppText style={styles.area}>{profile.serviceArea}</AppText>
              )}
            </View>
          </Card>

          <Card style={styles.card}>
            <CardTitle icon={<InfoIcon size={11.8} />}>About</CardTitle>
            {editing ? (
              <>
                <View style={styles.about}>
                  <TextInput
                    multiline
                    value={draft.about}
                    onChangeText={(about) => update({ about })}
                    maxLength={ABOUT_LIMIT}
                    placeholder="Describe your experience and the services you specialize in"
                    placeholderTextColor={colors.iconGrey}
                    accessibilityLabel="About"
                    maxFontSizeMultiplier={1.3}
                    style={[styles.input, styles.aboutInput]}
                  />
                  <View style={styles.resize}>
                    <ResizeHandleIcon size={6.2} />
                  </View>
                </View>
                <AppText style={styles.counter}>
                  {draft.about.length} / {ABOUT_LIMIT}
                </AppText>
              </>
            ) : (
              <AppText style={[styles.aboutText, !profile.about && styles.aboutEmpty]}>
                {profile.about || 'Nothing added yet'}
              </AppText>
            )}
          </Card>

          <Card style={styles.card}>
            <CardTitle icon={<CalendarOutlineIcon size={11.4} />}>My Schedule</CardTitle>
            <View style={styles.scheduleRow}>
              <AppText style={styles.scheduleText}>Availability: {availability}</AppText>
              <Pressable
                onPress={onManageSchedule}
                hitSlop={12}
                accessibilityRole="button"
                style={({ pressed }) => [styles.manage, pressed && styles.pressed]}
              >
                <AppText weight="semibold" style={styles.manageLabel}>
                  Manage schedule
                </AppText>
                <ChevronRightIcon size={5.2} />
              </Pressable>
            </View>
          </Card>
        </ScrollView>

        <View style={styles.saveBar}>
          {editing ? (
            <>
              <Button
                label="Cancel"
                variant="outline"
                fontSize={11.8}
                onPress={() => setEditing(false)}
                style={styles.saveButton}
              />
              <Button
                label="Save changes"
                fontSize={11.8}
                onPress={saveChanges}
                style={styles.saveButton}
              />
            </>
          ) : (
            <Button
              label="Edit Details"
              fontSize={11.8}
              leading={<PencilIcon size={11} color={colors.creamText} />}
              onPress={startEditing}
              style={styles.saveButton}
            />
          )}
        </View>
      </KeyboardAvoidingView>
      <BottomTabBar active="profile" requestCount={requestCount} onTabPress={onTabPress} />
      <ConfirmDialog
        visible={askLogout}
        title="Log out?"
        message="You will need your password to log in again."
        confirmLabel="Log Out"
        onConfirm={() => {
          setAskLogout(false);
          onLogout();
        }}
        onCancel={() => setAskLogout(false)}
      />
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

  card: { paddingTop: 7, paddingHorizontal: 10.6, paddingBottom: 8.6 },
  cardTitle: { flexShrink: 1, minHeight: 16, flexDirection: 'row', alignItems: 'center' },
  cardIcon: { width: 12.4, marginRight: 3.8, alignItems: 'center' },
  cardTitleText: { flexShrink: 1, fontSize: 11.9, lineHeight: 16 },

  input: {
    minWidth: 0,
    padding: 0,
    fontFamily: fonts.regular,
    color: colors.text,
    includeFontPadding: false,
  },

  identity: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 10.6,
    paddingHorizontal: 9.4,
    paddingBottom: 8.4,
  },
  avatar: { width: 52.6, height: 52.6, borderRadius: 26.3 },
  identityBody: { flex: 1, marginLeft: 9 },
  identityTop: { flexDirection: 'row', gap: 6 },
  identityFields: { flex: 1, gap: 6.1 },
  field: {
    minHeight: 22.8,
    paddingLeft: 7,
    paddingRight: 6.8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.field,
    backgroundColor: colors.creamEdge,
  },
  name: { fontSize: 14, lineHeight: 20 },
  trade: { marginTop: -5, fontSize: 11.2, lineHeight: 16, color: colors.textMuted },
  nameInput: { flex: 1, height: 20, fontFamily: fonts.semibold, fontSize: 11.7 },
  verified: {
    minHeight: 18,
    paddingHorizontal: 5,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.6,
    borderRadius: 4.5,
    backgroundColor: colors.mint,
  },
  verifiedLabel: { fontSize: 8.9, lineHeight: 13, color: colors.textGreen },
  stats: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 3 },
  statsText: { fontSize: 10.6, lineHeight: 15.7 },
  statsRest: { flexShrink: 1 },
  statsJobs: { fontFamily: fonts.regular, color: colors.textMuted },
  locked: { flexDirection: 'row', alignItems: 'center', gap: 4.4, paddingLeft: 1 },
  lockedText: { flexShrink: 1, fontSize: 9.8, lineHeight: 15.7, color: colors.textMuted },

  chips: { marginTop: 5.4, flexDirection: 'row', flexWrap: 'wrap', columnGap: 6.2, rowGap: 6 },
  chip: {
    minHeight: 20.2,
    paddingHorizontal: 6.8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 0.7,
    borderColor: colors.hairline,
    borderRadius: radii.pill,
    backgroundColor: colors.parchment,
  },
  addChip: {
    gap: 4.6,
    borderColor: colors.sage,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  chipLabel: { fontSize: 10.5, lineHeight: 14 },
  skillInput: { minWidth: 70, height: 18, fontSize: 10.5 },

  experience: { paddingTop: 7.8, paddingHorizontal: 10.6, paddingBottom: 6.6 },
  experienceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  years: { fontSize: 11.2, lineHeight: 22.8 },
  yearsField: { minWidth: 68.6 },
  areaTitle: { marginTop: 8.8 },
  areaRow: { marginTop: 1.2, minHeight: 16, flexDirection: 'row', alignItems: 'center' },
  area: { flex: 1, fontSize: 10.4, lineHeight: 15 },
  areaInput: { flex: 1, height: 17, fontSize: 10.4 },

  about: {
    minHeight: 41.4,
    marginTop: 5.2,
    borderWidth: 0.8,
    borderColor: colors.hairline,
    borderRadius: radii.field,
    backgroundColor: colors.creamEdge,
  },
  aboutText: { marginTop: 3, fontSize: 10.8, lineHeight: 15.6 },
  aboutEmpty: { color: colors.iconGrey },
  aboutInput: {
    minHeight: 39,
    paddingTop: 5.4,
    paddingBottom: 4,
    paddingHorizontal: 8.2,
    fontSize: 11.9,
    textAlignVertical: 'top',
  },
  resize: { position: 'absolute', right: 1.6, bottom: 1.6, pointerEvents: 'none' },
  counter: {
    marginTop: 3.2,
    marginBottom: -1,
    fontSize: 9.7,
    lineHeight: 13.4,
    textAlign: 'right',
    color: colors.textMuted,
  },

  scheduleRow: {
    marginTop: 1.6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 6,
  },
  scheduleText: { flexShrink: 1, fontSize: 10.2, lineHeight: 16 },
  manage: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 3 },
  manageLabel: { fontSize: 10.1, lineHeight: 16, color: colors.textGreen },

  saveButton: { flex: 1 },
  saveBar: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 8,
    paddingBottom: 8.4,
    paddingHorizontal: spacing.page,
    borderTopWidth: 0.6,
    borderTopColor: colors.hairline,
    backgroundColor: colors.cream,
  },
});
