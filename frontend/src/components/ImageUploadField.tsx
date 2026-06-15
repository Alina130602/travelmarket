import { useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { resolveMediaUrl } from '../lib/media';
import {
  pickImageFiles,
  pickImagesFromClipboard,
  uploadImageAndGetUrl,
} from '../lib/upload';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  required,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const uploadFile = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      onChange(await uploadImageAndGetUrl(file));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const handleFiles = async (files: FileList | File[] | null) => {
    const [file] = pickImageFiles(files);
    if (file) await uploadFile(file);
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const files = pickImagesFromClipboard(e.clipboardData);
    if (files.length === 0) return;
    e.preventDefault();
    await uploadFile(files[0]);
  };

  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <div
        tabIndex={0}
        role="button"
        onPaste={handlePaste}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className="rounded-lg border-2 border-dashed border-brand-200 bg-white p-4 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
        {value ? (
          <div className="relative mb-3 inline-block">
            <img
              src={resolveMediaUrl(value)}
              alt=""
              className="max-h-48 rounded-lg object-cover shadow-sm"
            />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute -right-2 -top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs text-white hover:bg-red-600"
            >
              ×
            </button>
          </div>
        ) : (
          <p className="mb-2 text-sm text-gray-400">Превью появится после загрузки</p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {uploading ? 'Загрузка…' : 'Выбрать файл'}
          </button>
          <span className="text-xs text-gray-500">
            или кликните сюда и нажмите Ctrl+V
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
