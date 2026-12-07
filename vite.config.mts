import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  publicDir: false,
  build: {
    outDir: '.build/corbel', emptyOutDir: true, manifest: true,
    rollupOptions: { input: 'frontend/main.tsx', output: { entryFileNames: 'corbel-[hash].js', assetFileNames: 'corbel-[hash][extname]' } },
  },
});
