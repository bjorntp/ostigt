import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Served as a GitHub Pages project site at https://tenje.se/ostigt/.
  base: '/ostigt/',
  plugins: [react()],
  // One bundle of ~600 kB (React, Bootstrap, the app) is fine for a personal journal.
  build: { chunkSizeWarningLimit: 700 },
  server: {
    port: 5173,
    // In dev the API is proxied so cookies are same-origin. In production set VITE_API_URL instead.
    proxy: { '/api': 'http://localhost:8080' },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5.3 still uses Sass features that newer Dart Sass warns about.
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
