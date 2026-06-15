/** Уникальный список URL фото тура: главное + галерея */
export function buildTourGallery(mainImage: string, images: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const url of [mainImage, ...images]) {
    if (!url?.trim() || seen.has(url)) continue;
    seen.add(url);
    result.push(url);
  }
  return result;
}
