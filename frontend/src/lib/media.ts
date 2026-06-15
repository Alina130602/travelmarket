const API_BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
);

/** URL файла на сервере: {API}/files/{fileName} */
export function buildFileUrl(fileName: string): string {
  const name = fileName.replace(/^\/+/, '').replace(/^files\//, '');
  return `${API_BASE}/files/${encodeURIComponent(name)}`;
}

/**
 * Приводит сохранённое значение (полный URL, /files/… или имя файла) к URL для <img>.
 */
export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url?.trim()) return '';

  const trimmed = url.trim();

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  if (trimmed.startsWith('/files/')) {
    return `${API_BASE}${trimmed}`;
  }

  if (trimmed.startsWith('files/')) {
    return buildFileUrl(trimmed.slice('files/'.length));
  }

  if (!trimmed.includes('://') && !trimmed.includes('/')) {
    return buildFileUrl(trimmed);
  }

  if (trimmed.startsWith('/')) {
    return `${API_BASE}${trimmed}`;
  }

  return trimmed;
}

export { API_BASE };
