import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
const modules = fileURLToPath(new URL('./node_modules/', import.meta.url))
export default defineConfig({
  base: './', plugins: [react()], define: { localStorage: 'globalThis.demoStorage' },
  resolve: { preserveSymlinks: true, alias: [{ find: /^axios$/, replacement: modules + 'axios' }] },
  build: { modulePreload: false, assetsInlineLimit: 0, emptyOutDir: true, rollupOptions: { output: { format: 'iife', entryFileNames: 'app.js', assetFileNames: 'app[extname]' } } },
})
