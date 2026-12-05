import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) return 'vendor';
            if (id.includes('motion')) return 'motion';
            if (id.includes('gsap') || id.includes('@gsap/react')) return 'gsap';
            if (id.includes('lucide-react')) return 'icons';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
})