import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite configuration for the Fundoo Notes frontend application.
 *
 * @see https://vite.dev/config/
 */
export default defineConfig({
  plugins: [react()],
});
