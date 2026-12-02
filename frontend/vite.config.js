import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The FastAPI backend has no CORS middleware, so the browser talks to "/api" on the
// Vite origin and Vite forwards it to FastAPI. No backend changes needed.
const proxy = {
  '/api': {
    target: process.env.BACKEND_URL || 'http://127.0.0.1:8000',
    changeOrigin: true,
    rewrite: (p) => p.replace(/^\/api/, ''),
  },
};
export default defineConfig({ plugins: [react()], server: { port: 5173, proxy }, preview: { port: 4173, proxy } });
