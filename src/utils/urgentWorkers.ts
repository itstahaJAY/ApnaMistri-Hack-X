import { Alert } from 'react-native';

import type { Category } from '../data/categories';
import { t } from '../i18n';
import { findWorkers } from '../services/workers';

/** Workers of a category who are online now, or null, with a message, without a connection. */
export async function findUrgentWorkers(category: Category | null) {
  try {
    return (await findWorkers(category)).filter(({ online }) => online);
  } catch {
    Alert.alert(
      t('Not connected'),
      t('The server could not be reached. Check the Wi-Fi and try again.'),
    );
    return null;
  }
}
