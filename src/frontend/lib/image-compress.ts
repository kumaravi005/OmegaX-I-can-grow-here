export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB bucket limit

/**
 * Compresses image files client-side via Canvas to stay well under the 5 MB
 * Supabase Storage limit on low-bandwidth Android devices. Non-image files
 * (PDF, DOC, etc.) are returned unchanged after checking the size limit.
 */
export async function prepareSubmissionFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("File must be 5 MB or smaller.");
    }
    return file;
  }

  // Already compact (< 400 KB) — skip re-encoding.
  if (file.size <= 400 * 1024) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const maxDimension = 1280;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Unable to compress image in this browser.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.78)
  );

  if (!blob) {
    throw new Error("Image compression failed.");
  }
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error("Compressed image is still larger than 5 MB.");
  }

  const safeBaseName = file.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${safeBaseName}.jpg`, { type: "image/jpeg" });
}
