/** One image loader for every painter, so a picture is fetched and decoded once. */

const images = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const known = images.get(src);
  if (known) return known;
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => {
      // Forget it, so the next paint tries again.
      images.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    img.src = src;
  });
  images.set(src, pending);
  return pending;
}
