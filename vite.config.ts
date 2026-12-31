import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({command, mode}) => {
  // A local .env may say NODE_ENV=development for the API server. Vite would then ship React's development
  // build (about 57KB more, and slower), so a production build ignores that line.
  if (command === 'build' && mode === 'production') process.env.VITE_USER_NODE_ENV = '';
  return {
    plugins: [react(), tailwindcss()],
    // Only this folder is served over HTTP (server.ts, vercel.json). The server bundle stays outside it, in dist/.
    build: { outDir: 'dist/client' },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
