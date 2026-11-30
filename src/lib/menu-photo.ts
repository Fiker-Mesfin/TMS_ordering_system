export const MENU_PHOTO_PREFIX = "menu-photo:";

const MAX_MENU_PHOTO_DIMENSION = 960;
const MENU_PHOTO_WEBP_QUALITY = 0.78;

export async function optimizeMenuPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);

  try {
    const scale = Math.min(1, MAX_MENU_PHOTO_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Couldn't prepare the burger picture for upload");
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(new Error("Couldn't optimize the burger picture for upload"));
            return;
          }
          resolve(result);
        },
        "image/webp",
        MENU_PHOTO_WEBP_QUALITY,
      );
    });

    if (blob.type !== "image/webp") {
      throw new Error("Your browser couldn't optimize this picture. Try a current browser.");
    }

    if (width === bitmap.width && height === bitmap.height && blob.size >= file.size) {
      return file;
    }

    const name = file.name.replace(/\.[^.]+$/, "") || "burger-photo";
    return new File([blob], `${name}.webp`, {
      type: "image/webp",
      lastModified: file.lastModified,
    });
  } finally {
    bitmap.close();
  }
}
