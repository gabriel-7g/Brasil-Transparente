import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://dadosabertos.camara.leg.br',
        changeOrigin: true
      },
      '/senado-api': {
        target: 'https://legis.senado.leg.br',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/senado-api/, '/dadosabertos')
      }
    }
  }
})
