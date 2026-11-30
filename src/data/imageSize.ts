import sharp from 'sharp';
import { join } from 'node:path';

// Intrinsic size of an image in /public, read at build time, so every <img> carries width and height.
const cache = new Map<string, Promise<{ width?: number; height?: number }>>();

export function publicImageSize(src: string): Promise<{ width?: number; height?: number }> {
  if (!src.startsWith('/')) return Promise.resolve({});
  if (!cache.has(src)) {
    cache.set(
      src,
      sharp(join(process.cwd(), 'public', src))
        .metadata()
        .then((m) => ({ width: m.width, height: m.height }))
        .catch(() => ({})),
    );
  }
  return cache.get(src)!;
}
