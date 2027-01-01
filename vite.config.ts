import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const buildDate = new Date().toISOString().slice(0, 10);

export default defineConfig({
  plugins: [react()],
  define: {
    __UKI_VERSION__: JSON.stringify('0.1.0'),
    __UKI_BUILD_DATE__: JSON.stringify(buildDate),
  },
  server: {
    port: 5173,
    host: true,
  },
});
