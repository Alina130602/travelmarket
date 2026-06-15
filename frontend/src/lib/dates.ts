/**
 * Даты туров на API: class-validator @IsDateString() → ISO 8601
 * (например 2025-06-15T00:00:00.000Z), как в seed/mock-data.
 */

/** Значение `<input type="date">` → строка для POST/PATCH тура */
export function tourDateToApi(dateOnly: string): string {
  const value = dateOnly.trim();
  if (!value) return value;
  if (value.includes('T')) return value;
  return `${value}T00:00:00.000Z`;
}

/** Дата из ответа API → значение для `<input type="date">` */
export function tourDateFromApi(iso: string): string {
  if (!iso) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
