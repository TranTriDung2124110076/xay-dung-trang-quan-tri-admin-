import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

/**
 * Đính kèm tệp ảnh vào FormData tương thích 100% giữa Trình duyệt Web (Blob/File)
 * và ứng dụng di động React Native (iOS / Android).
 */
export async function appendImageToFormData(
  formData: FormData,
  fieldName: string,
  asset: ImagePicker.ImagePickerAsset,
  fallbackName = 'upload.jpg'
): Promise<void> {
  const fileName = asset.fileName || fallbackName;
  const mimeType = asset.mimeType || 'image/jpeg';

  if (Platform.OS === 'web') {
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    const typedBlob = blob.type ? blob : new Blob([blob], { type: mimeType });
    formData.append(fieldName, typedBlob, fileName);
    return;
  }

  formData.append(fieldName, {
    uri: asset.uri,
    name: fileName,
    type: mimeType,
  } as any);
}
