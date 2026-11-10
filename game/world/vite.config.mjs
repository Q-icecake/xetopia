import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  base: './',
  server: { fs: { allow: ['..'] } },
  build: {
    outDir: 'dist', emptyOutDir: false, chunkSizeWarningLimit: 1600,
    rollupOptions: { input: {game:fileURLToPath(new URL('./index.html',import.meta.url)),puzzles:fileURLToPath(new URL('./puzzles.html',import.meta.url))}, output: { manualChunks: id => id.includes('node_modules/phaser') ? 'phaser' : undefined } }
  }
});
