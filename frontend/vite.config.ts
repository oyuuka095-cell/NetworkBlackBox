import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const api = `http://127.0.0.1:${process.env.NBB_API_PORT || '8000'}`;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    strictPort: true,
    proxy: {'/api': {target: api, ws: true}, '/docs': api},
  },
  build: {rollupOptions: {output: {manualChunks: {
    react: ['react', 'react-dom'],
    topology: ['@xyflow/react'],
    charts: ['recharts'],
  }}}},
});
