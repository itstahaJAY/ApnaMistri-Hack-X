import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

import { getLanguage, t } from '../i18n';

/** The port in registration-web/serve.mjs. */
const DEMO_PORT = 8091;

/**
 * The page opens in the language of the app (`lang`).
 * BACKEND(registration-portal): set EXPO_PUBLIC_REGISTRATION_URL to the official website.
 * Until then, during development, the page in `registration-web` opens from the computer that
 * runs the app (`npm run registration`). `returnTo` is how that page finds back to Expo Go.
 */
function registrationUrl() {
  const official = process.env.EXPO_PUBLIC_REGISTRATION_URL;
  const lang = getLanguage();
  if (official) return `${official}${official.includes('?') ? '&' : '?'}lang=${lang}`;
  const computer = Constants.expoConfig?.hostUri?.split(':')[0];
  if (!computer) return null;
  const returnTo = Linking.createURL('welcome', { queryParams: { from: 'registration' } });
  return `http://${computer}:${DEMO_PORT}/?lang=${lang}&returnTo=${encodeURIComponent(returnTo)}`;
}

/** Opens the registration website in the phone's browser. Resolves to false when it fails. */
export async function openRegistration() {
  try {
    const url = registrationUrl();
    if (!url) throw new Error('No registration website is set');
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
