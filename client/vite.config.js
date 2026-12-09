import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In production the API origin comes from VITE_API_URL (see .env.example).
// In development, /api and /uploads are proxied to the Express server.
// GitHub Pages serves this repo under /Portfolio/ -- the deploy workflow
// sets VITE_BASE_PATH=/Portfolio/ so asset URLs resolve correctly there.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
  build: { sourcemap: false },
});
