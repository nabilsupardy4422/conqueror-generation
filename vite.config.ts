import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'gallery-original-links',
    // Vite rewrites img.src but not ordinary anchor href. Reuse the processed
    // original image URL so both no-JS links and the lightbox work in dist.
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const resolved = html.replace(/<a class="gallery__open"[\s\S]*?<\/a>/g, anchor => {
          const src = anchor.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1];
          return src ? anchor.replace(/\bhref="[^"]+"/, `href="${src}"`) : anchor;
        });
        const photo = resolved.match(/<a class="gallery__open"[^>]*href="([^"]+)"/)?.[1];
        return photo ? resolved.replace(/(<meta property="og:image" content=")[^"]+/, `$1${photo}`) : resolved;
      },
    },
  }],
});
