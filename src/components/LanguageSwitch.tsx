import { LANGUAGES, setLanguage, useLanguage } from '../i18n';
import { SegmentedTabs } from './SegmentedTabs';

const TABS = LANGUAGES.map(({ id, name }) => ({ key: id, label: name }));

/** Changes the whole app between English and Roman Urdu. */
export function LanguageSwitch() {
  return <SegmentedTabs tabs={TABS} selected={useLanguage()} onSelect={setLanguage} />;
}
