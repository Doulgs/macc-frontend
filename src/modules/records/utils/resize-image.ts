/** Longest side kept after resizing; larger pictures are scaled down. */
export const MAX_IMAGE_SIDE = 512;
/** Largest file accepted before resizing. */
export const MAX_SOURCE_MB = 15;
/** Server limit for the decoded image. */
export const MAX_IMAGE_BYTES = 512 * 1024;

/**
 * Scales a picture down to at most 512 px per side and encodes it as WebP (JPEG where the browser cannot
 * encode WebP). Returns a data URL, used both as preview and, without its prefix, as upload payload.
 */
export async function resizeImage(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Envie uma imagem JPG, PNG ou WebP.');
  }
  if (file.size > MAX_SOURCE_MB * 1024 * 1024) throw new Error(`A imagem deve ter até ${MAX_SOURCE_MB} MB.`);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('Não foi possível ler a imagem.');
  });
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let url = canvas.toDataURL('image/webp', 0.85);
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', 0.85);
  if (imagePayload(url).length * 0.75 > MAX_IMAGE_BYTES)
    throw new Error('A imagem ficou grande demais.');
  return url;
}

/** Base64 content of a data URL. */
export function imagePayload(dataUrl: string) {
  return dataUrl.slice(dataUrl.indexOf(',') + 1);
}
