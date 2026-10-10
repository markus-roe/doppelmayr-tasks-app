import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export type TakenMedia = { uri: string; seconds: number };

function fromResult(result: ImagePicker.ImagePickerResult): TakenMedia | null {
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  const seconds = asset.duration ? Math.max(1, Math.round(asset.duration / 1000)) : 0;
  return { uri: asset.uri, seconds };
}

async function fromLibrary(kind: 'photo' | 'video'): Promise<TakenMedia | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Mediathek', 'Ohne Zugriff kann die Aufnahme nicht angehängt werden.');
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: kind === 'photo' ? ['images'] : ['videos'],
    quality: 0.7,
  });
  return fromResult(result);
}

export async function takeMedia(kind: 'photo' | 'video'): Promise<TakenMedia | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (permission.granted) {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: kind === 'photo' ? ['images'] : ['videos'],
        quality: 0.7,
        videoMaxDuration: 30,
      });
      return fromResult(result);
    } catch {
      return fromLibrary(kind);
    }
  }
  return fromLibrary(kind);
}
