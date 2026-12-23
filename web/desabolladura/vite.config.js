import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // Las tipografías y capturas se toman de assets/ del repo: no se duplican en el código.
  server: { fs: { allow: ['../..'] } },
  worker: { format: 'es' },
  build: {
    // Lo que publica deploy.sh. Se versiona compilado: el VPS no necesita Vite ni three.
    outDir: '../../desabolladura',
    emptyOutDir: true,
    target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false },
  },
});
