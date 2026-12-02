import { defineConfig } from 'vite';

// El kit de diseño vive en public/assets; el bundle de Vite va a _vite/ para no chocar con él.
// En desarrollo, /api va al servicio de contacto de server/ (npm run dev --prefix server).
export default defineConfig({
  build: { assetsDir: '_vite' },
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
