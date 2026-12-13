
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/',
  server: {
    host: true,

    // [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
    // [IA] fin
  }
})
