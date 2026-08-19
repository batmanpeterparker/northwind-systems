import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* --------------------------------------------------------------------
   The React dev server runs on port 5173, the API on port 4000.
   Rather than hard-coding "http://localhost:4000" into every fetch
   call, we proxy: any request the browser makes to /api/... is
   forwarded by Vite to the Express server.

   Two benefits worth mentioning in a demo:
     1. The frontend code says fetch('/api/enquiries') — no host, no
        port. That exact same code works in production, where both are
        served from one domain.
     2. Because the browser thinks it's calling its own origin, this
        sidesteps CORS entirely in development.
   -------------------------------------------------------------------- */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true
      }
    }
  }
});
