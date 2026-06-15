import { filesApi } from './api';
import { buildFileUrl } from './media';

/** Загружает файл на сервер и возвращает полный URL: {API}/files/{fileName} */
export async function uploadImageAndGetUrl(file: File): Promise<string> {
  const { data } = await filesApi.upload(file);
  return buildFileUrl(data.fileName);
}

export function pickImageFiles(files: FileList | File[] | null): File[] {
  if (!files) return [];
  return Array.from(files).filter((f) => f.type.startsWith('image/'));
}

export function pickImagesFromClipboard(
  clipboardData: DataTransfer | null,
): File[] {
  if (!clipboardData) return [];
  const result: File[] = [];
  for (const item of clipboardData.items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) result.push(file);
    }
  }
  return result;
}

export async function uploadImages(files: File[]): Promise<string[]> {
  const images = files.filter((f) => f.type.startsWith('image/'));
  return Promise.all(images.map(uploadImageAndGetUrl));
}
