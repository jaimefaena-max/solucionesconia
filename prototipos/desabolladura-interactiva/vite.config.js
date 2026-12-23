import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // Las tipografías y capturas se toman de assets/ del repo: no se duplican.
  server: { fs: { allow: ['../..'] } },
  build: { target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
