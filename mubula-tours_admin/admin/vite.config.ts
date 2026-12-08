import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// Configuração autónoma da aplicação de Gestão Mubula Tours
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3001,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: process.env.BACKEND_URL || 'http://localhost:3000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@mubula/shared': path.resolve(import.meta.dirname, '../shared/src'),
      '@mubula/shared/types/domain': path.resolve(import.meta.dirname, '../shared/src/types/domain.ts'),
      '@mubula/shared/utils/formatters': path.resolve(import.meta.dirname, '../shared/src/utils/formatters.ts'),
      '@mubula/shared/utils/geo': path.resolve(import.meta.dirname, '../shared/src/utils/geo.ts')
    }
  }
});
