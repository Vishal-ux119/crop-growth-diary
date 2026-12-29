import { Platform } from 'react-native';

export type MediaResult = {
  uri?: string;
  error?: string;
  cancelled?: boolean;
};

async function persistPhotoLocally(sourceUri: string, folderName: string): Promise<string> {
  if (Platform.OS === 'web') return sourceUri;
  try {
    const FS = await import('expo-file-system');
    const dir = new FS.Directory(FS.Paths.document, folderName);
    if (!dir.exists) {
      dir.create({ intermediates: true, idempotent: true });
    }
    const extMatch = sourceUri.match(/\.(jpe?g|png|webp|heic)$/i);
    const ext = extMatch ? extMatch[0].toLowerCase() : '.jpg';
    const dest = new FS.File(dir, `photo_${Date.now()}${ext}`);
    const src = new FS.File(sourceUri);
    src.copy(dest);
    return dest.uri;
  } catch {
    return sourceUri;
  }
}

export async function pickImageFromGallery(folderName = 'crop_photos'): Promise<MediaResult> {
  try {
    const ImagePicker = await import('expo-image-picker');
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return { error: 'Photo library permission is required to upload photos.' };
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.72,
    });
    if (result.canceled || !result.assets?.[0]?.uri) {
      return { cancelled: true };
    }
    const localUri = await persistPhotoLocally(result.assets[0].uri, folderName);
    return { uri: localUri };
  } catch {
    return { error: 'Unable to open photo gallery on this device.' };
  }
}

export async function captureImageWithCamera(folderName = 'crop_photos'): Promise<MediaResult> {
  if (Platform.OS === 'web') {
    return pickImageFromGallery(folderName);
  }
  try {
    const ImagePicker = await import('expo-image-picker');
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { error: 'Camera permission is required to capture crop photos.' };
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.72,
    });
    if (result.canceled || !result.assets?.[0]?.uri) {
      return { cancelled: true };
    }
    const localUri = await persistPhotoLocally(result.assets[0].uri, folderName);
    return { uri: localUri };
  } catch {
    return { error: 'Unable to open camera on this device.' };
  }
}
