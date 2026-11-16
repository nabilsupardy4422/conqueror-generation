import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('assets/optimized', { recursive: true });
for (const width of [480, 768, 1080]) {
  await sharp('assets/gallery/fotoangkatan.jpeg').resize({ width, withoutEnlargement: true }).webp({ quality: 88 }).toFile(`assets/optimized/angkatan-${width}.webp`);
}
await sharp('assets/logo-crest.png').resize({ width: 96 }).webp({ lossless: true }).toFile('assets/optimized/crest-96.webp');
