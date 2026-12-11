import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server proxies /api to the Express backend so the browser talks to a
// single origin (simplifies cookies, CORS and CSRF).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Split large third-party libraries into cacheable vendor chunks so the
    // initial download stays small and unchanged deps are reused across builds.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          ui: ['lucide-react', 'react-hot-toast'],
          // Three.js runtime is only needed by the (lazily loaded) 3D surfaces.
          three: ['three', '@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
});
