const maxBytes = 5 * 1024 * 1024;

async function compact(file) {
  if (file.size < 512 * 1024 || typeof createImageBitmap !== 'function') return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.88));
    return blob?.size && blob.size < file.size ? blob : file;
  } finally {
    bitmap.close();
  }
}

export async function preparePhoto(file, live) {
  if (live && (!/^image\/(png|jpeg|webp)$/.test(file.type) || !file.size || file.size > maxBytes))
    throw new Error('Choose a JPEG, PNG or WebP photo up to 5 MB.');
  const photo = live ? await compact(file).catch(() => file) : file;
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Cannot read photo. Choose another file.'));
    reader.readAsDataURL(photo);
  });
}
