import { IMAGE_ALIASES } from "./image-aliases";

/** Normalize display name to underscore file key used under /cards */
export function cardFileName(image: string): string {
  return image.replace(/\s+/g, "_");
}

function wikiRemoteName(fileName: string): string {
  return IMAGE_ALIASES[fileName] || fileName;
}

/** Prefer locally mirrored assets under /cards for fast loads. */
export function cardImageUrl(image: string): string {
  const file = cardFileName(image);
  return `/cards/${encodeURIComponent(file).replace(/%2F/g, "/")}`;
}

/** Remote wiki URL (fallback / mirror source). */
export function wikiRemoteUrl(image: string): string {
  const file = wikiRemoteName(cardFileName(image));
  return `https://balatrowiki.org/images/${encodeURIComponent(file).replace(/%2F/g, "/")}`;
}

/** @deprecated use cardImageUrl */
export function wikiImageUrl(image: string): string {
  return cardImageUrl(image);
}
