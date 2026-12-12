import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Platform } from 'react-native';

export type TakenMedia = { uri: string; seconds: number };

const DEMO_PHOTO = require('../../assets/demo/seil-foto.jpg');
const DEMO_VIDEO = require('../../assets/demo/seil-video.mp4');

function fromResult(result: ImagePicker.ImagePickerResult): TakenMedia | null {
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  const seconds = asset.duration ? Math.max(1, Math.round(asset.duration / 1000)) : 0;
  return { uri: asset.uri, seconds };
}

function isSimulator() {
  try {
    if (Platform.OS === 'ios') return Paths.document.uri.includes('CoreSimulator');
    if (Platform.OS !== 'android') return false;
    const constants = Platform.constants as { Fingerprint?: string; Model?: string };
    const fingerprint = constants.Fingerprint ?? '';
    const model = constants.Model ?? '';
    return fingerprint.includes('generic') || fingerprint.includes('emulator') || model.includes('sdk_gphone');
  } catch {
    return false;
  }
}

async function demoMedia(kind: 'photo' | 'video'): Promise<TakenMedia> {
  const source = Image.resolveAssetSource(kind === 'photo' ? DEMO_PHOTO : DEMO_VIDEO).uri;
  const seconds = kind === 'video' ? 4 : 0;
  const destination = new File(Paths.cache, kind === 'photo' ? 'demo-seil.jpg' : 'demo-fahrt.mp4');
  if (destination.exists) return { uri: destination.uri, seconds };
  if (source.startsWith('file://')) return { uri: source, seconds };
  try {
    const file = await File.downloadFileAsync(source, destination);
    return { uri: file.uri, seconds };
  } catch {
    return { uri: source, seconds };
  }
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
  if (isSimulator()) return demoMedia(kind);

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
