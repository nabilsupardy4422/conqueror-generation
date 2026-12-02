import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: { main: resolve('index.html'), glassLab: resolve('glass-lab.html') },
      onwarn(warning, defaultHandler) {
        // This build is entirely client-side. Motion's RSC marker has no
        // server/client boundary to preserve; retain every other diagnostic.
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client') &&
            warning.id?.replaceAll('\\', '/').includes('/node_modules/framer-motion/')) return;
        defaultHandler(warning);
      },
    },
  },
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
