import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * The path the site is served from. Vite keeps BASE_URL exactly as given, and asset()
 * appends file paths to it, so a value without its trailing slash (the form GitHub's
 * configure-pages action outputs, such as /portfolio) gets one here.
 */
const base = `${(process.env.BASE_PATH || '/').replace(/\/+$/, '')}/`;

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    // three.js is only fetched after the page is idle, behind a dynamic
    // import, so its size never reaches the critical rendering path.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks cache across deploys of the page itself.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
});
