import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Each entry is its own page: the main site, and 1ag.tv/prayer/
    rollupOptions: { input: ['index.html', 'prayer/index.html'] }
  }
})
