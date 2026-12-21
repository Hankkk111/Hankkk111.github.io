import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ base: './', plugins: [react(), tailwindcss()], resolve: { preserveSymlinks: true }, build: { modulePreload: false, assetsInlineLimit: 0, emptyOutDir: true, rollupOptions: { output: { format: 'iife', entryFileNames: 'app.js', assetFileNames: 'app[extname]' } } } })
