import { useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { resolveMediaUrl } from '../lib/media';
import {
  pickImageFiles,
  pickImagesFromClipboard,
  uploadImages,
} from '../lib/upload';

interface ImageGalleryUploadProps {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
}

export function ImageGalleryUpload({
  label,
  values,
  onChange,
}: ImageGalleryUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const addFiles = async (files: File[]) => {
    const images = pickImageFiles(files);
    if (images.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const urls = await uploadImages(images);
      onChange([...values, ...urls]);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const files = pickImagesFromClipboard(e.clipboardData);
    if (files.length === 0) return;
    e.preventDefault();
    await addFiles(files);
  };

  const removeAt = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <div
        tabIndex={0}
        onPaste={handlePaste}
        className="rounded-lg border-2 border-dashed border-brand-200 bg-white p-4 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
        {values.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {values.map((url, index) => (
              <li key={`${url}-${index}`} className="relative">
                <img
                  src={resolveMediaUrl(url)}
                  alt=""
                  className="h-24 w-24 rounded-lg object-cover shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-xs text-white hover:bg-red-600"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-lg border border-brand-600 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50"
          >
            {uploading ? 'Загрузка…' : 'Добавить файлы'}
          </button>
          <span className="text-xs text-gray-500">
            несколько файлов или Ctrl+V (можно несколько картинок)
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void addFiles(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
