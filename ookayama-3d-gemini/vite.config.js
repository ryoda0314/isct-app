import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5176,
    host: true,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
