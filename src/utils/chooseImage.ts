import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerOptions,
} from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

import type { ChatImage } from '../data/job';

/** Photos only, one at a time, compressed for sending. */
const OPTIONS: ImagePickerOptions = { mediaTypes: 'images', quality: 0.7 };

async function pick(from: 'camera' | 'gallery', onChosen: (image: ChatImage) => void) {
  try {
    if (from === 'camera') {
      const { granted } = await requestCameraPermissionsAsync();
      if (!granted) {
        Alert.alert('Camera is turned off', 'Allow the camera in Settings to take a photo.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
    }
    const launch = from === 'camera' ? launchCameraAsync : launchImageLibraryAsync;
    const { assets } = await launch(OPTIONS);
    if (!assets?.length) return;
    const { uri, width, height } = assets[0];
    onChosen({ uri, width, height });
  } catch {
    Alert.alert('Photo not added', 'The photo could not be opened. Please try again.');
  }
}

/** Asks where the photo comes from, then calls `onChosen` unless it is cancelled. */
export function chooseImage(onChosen: (image: ChatImage) => void) {
  Alert.alert(
    'Send a photo',
    undefined,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Choose from gallery', onPress: () => pick('gallery', onChosen) },
      { text: 'Take a photo', onPress: () => pick('camera', onChosen) },
    ],
    { cancelable: true },
  );
}
