import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite configuration including local development proxy forwarding {@code /api}
 * requests to the Spring Boot backend on port 8082.
 *
 * @see https://vite.dev/config/
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8082',
        changeOrigin: true,
      },
    },
  },
});
