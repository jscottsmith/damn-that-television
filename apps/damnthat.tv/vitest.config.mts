import { extname } from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';

const IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
]);

function nextStaticImages(): Plugin {
  return {
    name: 'next-static-images',
    enforce: 'pre',
    async load(id) {
      const file = id.split('?')[0] ?? id;
      if (!IMAGE_EXTENSIONS.has(extname(file).toLowerCase())) {
        return;
      }

      const image = sharp(file);
      const { width = 1, height = 1 } = await image.metadata();
      const blur = await image.resize(8).jpeg({ quality: 40 }).toBuffer();
      return `export default ${JSON.stringify({
        src: file,
        width,
        height,
        blurDataURL: `data:image/jpeg;base64,${blur.toString('base64')}`,
      })};`;
    },
  };
}

export default defineConfig({
  plugins: [nextStaticImages(), react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
  },
});
