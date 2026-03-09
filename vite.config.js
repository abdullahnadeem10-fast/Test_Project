import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/categories': {
        target: 'https://d37oz74k5exkdg.cloudfront.net',
        changeOrigin: true,
        secure: true,
        rewrite: () => '/minecraft_videos.json',
      },
      '/api/youtube': {
        target: 'http://16.170.165.189:8001',
        changeOrigin: true,
      },
    },
  },
});
