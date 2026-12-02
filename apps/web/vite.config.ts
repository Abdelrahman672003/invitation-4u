import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Cast: vitest brings its own vite copy, so plugin types come from two vite versions.
  plugins: [react(), tailwindcss()] as never,
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Not 5173: other local projects tend to hold it, and strictPort stops vite from quietly moving.
    port: 5174,
    strictPort: true,
    // Same-origin API in development so the session cookie just works.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:4001' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
