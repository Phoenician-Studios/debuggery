import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { typescriptLibs } from '../../../../tools/typescript-libs/vitePlugin.ts';
import { prototypeLessons } from './contentPlugin.ts';

const libraries = () => typescriptLibs(['es2023', 'dom']);

export default defineConfig({
  root: import.meta.dirname,
  base: './',
  plugins: [react(), libraries(), prototypeLessons()],
  server: { fs: { allow: ['../../../..'] } },
  worker: { format: 'es', plugins: () => [libraries()] },
  build: { outDir: '../../../../dist-prototype', emptyOutDir: true, assetsInlineLimit: 0 },
});
