import { defineConfig } from 'vite';

export default defineConfig({
  // Base URL - change to '/yt-recommender/' if deploying to GitHub Pages subfolder
  base: '/',

  server: {
    port: 5173,
    open: true,
    // Allows serving from network (useful for testing on phone)
    host: true,
  },

  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Increase chunk size warning limit (JSON files are large)
    chunkSizeWarningLimit: 6000,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },

  // Serve public folder as static assets
  publicDir: 'public',
});
