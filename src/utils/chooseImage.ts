import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerOptions,
} from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

import { t } from '../i18n';
import type { ChatImage } from '../data/job';

/** Photos only, one at a time, compressed for sending. */
const OPTIONS: ImagePickerOptions = { mediaTypes: 'images', quality: 0.5, base64: true };

async function pick(from: 'camera' | 'gallery', onChosen: (image: ChatImage) => void) {
  try {
    if (from === 'camera') {
      const { granted } = await requestCameraPermissionsAsync();
      if (!granted) {
        Alert.alert(t('Camera is turned off'), t('Allow the camera in Settings to take a photo.'), [
          { text: t('Not now'), style: 'cancel' },
          { text: t('Open Settings'), onPress: () => Linking.openSettings() },
        ]);
        return;
      }
    }
    const launch = from === 'camera' ? launchCameraAsync : launchImageLibraryAsync;
    const { assets } = await launch(OPTIONS);
    if (!assets?.length) return;
    const { uri, width, height, base64 } = assets[0];
    onChosen({ uri, width, height, base64: base64 ?? undefined });
  } catch {
    Alert.alert(t('Photo not added'), t('The photo could not be opened. Please try again.'));
  }
}

/** Asks where the photo comes from, then calls `onChosen` unless it is cancelled. */
export function chooseImage(onChosen: (image: ChatImage) => void) {
  Alert.alert(
    t('Send a photo'),
    undefined,
    [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Choose from gallery'), onPress: () => pick('gallery', onChosen) },
      { text: t('Take a photo'), onPress: () => pick('camera', onChosen) },
    ],
    { cancelable: true },
  );
}
