import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

// Derivatives only: keep original pixels, framing and files intact.
const files = ['fotoangkatan', 'wisuda', 'wisudawati', 'arenagembira', 'rihla', 'rihlahwati'];
await mkdir('assets/optimized/gallery', { recursive: true });
const manifest = [];
for (const name of files) {
  const source = `assets/gallery/${name}.jpeg`;
  const { width, height } = await sharp(source).metadata();
  const variants = [];
  for (const size of [480, 768]) {
    // Reuse the identical Hero derivative instead of recreating a duplicate.
    const output = name === 'fotoangkatan'
      ? `assets/optimized/angkatan-${size}.webp`
      : `assets/optimized/gallery/${name}-${size}.webp`;
    const info = await sharp(source).resize({ width: size, withoutEnlargement: true })
      .webp({ quality: 88 }).toFile(output);
    variants.push({ path: output, width: info.width, height: info.height, bytes: info.size });
  }
  manifest.push({ source, width, height, variants });
}
await writeFile('assets/optimized/gallery/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
