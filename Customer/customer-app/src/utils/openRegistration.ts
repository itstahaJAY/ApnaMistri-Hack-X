import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

import { getLanguage, t } from '../i18n';
import { serverUrl } from '../services/api';

/**
 * The page in `registration-web`, which the server shows. It opens in the language of the app
 * (`lang`), and `returnTo` is how it finds back to Expo Go.
 */
function registrationUrl() {
  const server = serverUrl();
  if (!server) return null;
  const returnTo = Linking.createURL('welcome', { queryParams: { from: 'registration' } });
  return `${server}/register/customer/?lang=${getLanguage()}&returnTo=${encodeURIComponent(returnTo)}`;
}

/** Opens the registration website in the phone's browser. Resolves to false when it fails. */
export async function openRegistration() {
  try {
    const url = registrationUrl();
    if (!url) throw new Error('The address of the server is not known');
    await Linking.openURL(url);
    return true;
  } catch {
    Alert.alert(
      t('Website not opened'),
      t('The registration website could not be opened. Please try again.'),
    );
    return false;
  }
}
