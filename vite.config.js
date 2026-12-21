import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  define: mode === 'embed' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
  build: mode === 'embed' ? {
    outDir: '../client/public',
    emptyOutDir: false,
    copyPublicDir: false,
    lib: {
      entry: 'src/main.jsx',
      name: 'QuantoBotWidget',
      formats: ['iife'],
      fileName: () => 'script.js',
      cssFileName: 'style',
    },
  } : {},
}))
