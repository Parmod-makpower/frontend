// Convert each captured bill page into ONE optimized WebP object.
export async function preparePage(file) {
  if (!file) throw new Error('Please select or capture an image.');
  const bitmap = await createImageBitmap(file);
  const max = 1900;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const webp = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.78));
  if (!webp) throw new Error('WebP image processing failed. Please capture again.');
  return { webp, preview: URL.createObjectURL(webp), width: canvas.width, height: canvas.height };
}

export async function putToR2(upload, blob, onProgress) {
  const response = await fetch(upload.url, {
    method: 'PUT',
    headers: { 'Content-Type': upload.content_type || 'image/webp' },
    body: blob,
  });
  if (!response.ok) throw new Error(`R2 upload failed (${response.status}). Please retry.`);
  onProgress?.(100);
}
