import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = path.dirname(fileURLToPath(import.meta.url));

/* OG BAAZIGAR is a fully static site: the whole store is baked into the build
   from content/mods.json, and the images/ZIPs in public/ are copied across
   as-is. There is no server, no database and no API to talk to.            */
export default defineConfig({
  root: 'client',
  publicDir: path.join(here, 'public'),
  plugins: [react()],
  build: {
    outDir: path.join(here, 'dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5173,
    strictPort: false,
    fs: {
      // content/ and public/ live one level up from the Vite root
      allow: [here],
    },
  },
});
