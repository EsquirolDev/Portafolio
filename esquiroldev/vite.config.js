import { defineConfig } from 'vite';

// El kit de diseño vive en public/assets; el bundle de Vite va a _vite/ para no chocar con él.
export default defineConfig({
  build: { assetsDir: '_vite' },
});
