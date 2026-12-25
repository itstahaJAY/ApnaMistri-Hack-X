import { StatusBar } from 'expo-status-bar';
import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { ChoiceRow } from '../components/ChoiceRow';
import { FlagBackdrop } from '../components/FlagBackdrop';
import { MdIcon } from '../components/MdIcon';
import { NearbyWorkerCard } from '../components/NearbyWorkerCard';
import { ScreenBackground } from '../components/ScreenBackground';
import { CATEGORIES, type Category } from '../data/categories';
import type { NearbyWorker } from '../data/workers';
import type { NearbyResult } from '../state/useNearbyWorkers';
import { colors, createStyles, fonts, radii, scale, spacing } from '../theme';

type Props = {
  /** Opens the keyboard right away. */
  typing: boolean;
  query: string;
  /** The chosen service. Until then the services are listed. */
  category: Category | null;
  suggestions: (typeof CATEGORIES)[number][];
  result: NearbyResult | null;
  location: string;
  onChangeQuery: (query: string) => void;
  onSelectCategory: (category: Category) => void;
  onRetry: () => void;
  onBack: () => void;
  onViewProfile: (worker: NearbyWorker) => void;
};

/** Finds workers by service, nearest first. */
export function FindWorkersScreen({
  typing,
  query,
  category,
  suggestions,
  result,
  location,
  onChangeQuery,
  onSelectCategory,
  onRetry,
  onBack,
  onViewProfile,
}: Props) {
  const insets = useSafeAreaInsets();
  const input = useRef<TextInputInstance>(null);
  const bottom = { paddingBottom: Math.max(insets.bottom, scale(14)) };

  const select = (name: Category) => {
    Keyboard.dismiss();
    onSelectCategory(name);
  };
  const clear = () => {
    onChangeQuery('');
    input.current?.focus();
  };
  const { title, text } = heading(query, suggestions.length, result, location);

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <StatusBar style="dark" />
        <FlagBackdrop />
        <View style={styles.searchRow}>
          <Pressable
            onPress={onBack}
            hitSlop={14}
            accessibilityRole="button"
            accessibilityLabel={t('Go back')}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <MdIcon name="chevron-left" size={28} color={colors.green} />
          </Pressable>
          <View style={styles.search}>
            <MdIcon name="magnify" size={20} color={colors.green} />
            <TextInput
              ref={input}
              autoFocus={typing}
              value={query}
              onChangeText={onChangeQuery}
              onSubmitEditing={() => suggestions[0] && select(suggestions[0].name)}
              placeholder={t('Search a service, e.g. plumber')}
              placeholderTextColor={colors.iconGrey}
              accessibilityLabel={t('Search a service')}
              autoCorrect={false}
              maxLength={40}
              returnKeyType="search"
              maxFontSizeMultiplier={1.2}
              style={styles.input}
            />
            {query ? (
              <Pressable
                onPress={clear}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('Clear search')}
                style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
              >
                <MdIcon name="close" size={13} color={colors.white} />
              </Pressable>
            ) : null}
          </View>
        </View>
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        {text ? <AppText style={styles.text}>{text}</AppText> : null}
      </View>

      {!category || !result ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[styles.services, bottom]}
        >
          {(suggestions.length > 0 ? suggestions : CATEGORIES).map(({ name, icon, jobs }) => (
            <ChoiceRow
              key={name}
              icon={icon}
              title={t(name)}
              subtitle={jobs
                .slice(0, 3)
                .map((job) => t(job))
                .join(', ')}
              onPress={() => select(name)}
            />
          ))}
        </ScrollView>
      ) : result.status === 'loading' ? (
        <ActivityIndicator size="large" color={colors.green} style={styles.loading} />
      ) : result.status === 'failed' ? (
        <Button label={t('Try again')} onPress={onRetry} style={styles.action} />
      ) : result.workers.length === 0 ? (
        <Button label={t('Choose another service')} onPress={clear} style={styles.action} />
      ) : (
        <FlatList
          data={result.workers}
          keyExtractor={({ worker }) => worker.id}
          renderItem={({ item }) => (
            <NearbyWorkerCard
              item={item}
              category={category}
              onViewProfile={() => onViewProfile(item)}
            />
          )}
          contentContainerStyle={[styles.results, bottom]}
        />
      )}
    </View>
  );
}

/** The lines under the search bar. They tell what the screen shows right now. */
function heading(
  query: string,
  suggestionCount: number,
  result: NearbyResult | null,
  location: string,
): { title: string; text?: string } {
  if (!result) {
    if (!query.trim()) return { title: t('Choose a service') };
    if (suggestionCount > 0) return { title: t('Suggestions') };
    return { title: t('No matching service'), text: t('Choose one of these services instead.') };
  }
  if (result.status === 'loading') return { title: t('Finding workers near you…') };
  if (result.status === 'failed') {
    return { title: t('Could not connect'), text: t('Check your internet and try again.') };
  }
  const count = result.workers.length;
  if (count === 0) {
    return {
      title: t('No workers found'),
      text: t('Nobody near you offers this service right now.'),
    };
  }
  return {
    title: t(count === 1 ? '1 Result Found' : '{count} Results Found', { count }),
    text: t('Nearest to {location} first', { location }),
  };
}

const styles = createStyles({
  screen: { flex: 1 },
  header: { paddingHorizontal: spacing.page, paddingBottom: 8 },
  searchRow: { marginTop: 8, flexDirection: 'row', alignItems: 'center' },
  back: { width: 28, marginLeft: -7, marginRight: 3, alignItems: 'center' },
  search: {
    flex: 1,
    height: 41,
    paddingLeft: 12,
    paddingRight: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.creamEdge,
    boxShadow: '0px 1.5px 5px rgba(120, 95, 45, 0.3)',
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 41,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 13.6,
    color: colors.textGreen,
    includeFontPadding: false,
  },
  clear: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.sage,
  },
  pressed: { opacity: 0.6 },
  title: { marginTop: 12, fontSize: 16, lineHeight: 21.6, color: colors.textGreen },
  text: { fontSize: 10.8, lineHeight: 15, color: colors.textMuted },
  services: { paddingHorizontal: spacing.page },
  results: { paddingTop: 3, paddingHorizontal: spacing.page },
  loading: { marginTop: 50 },
  action: {
    minHeight: 39,
    marginTop: 14,
    marginHorizontal: spacing.page,
    borderRadius: radii.pill,
  },
});
