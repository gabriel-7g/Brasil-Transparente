import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const fixCors = String.raw`
  const _fetch = window.fetch;
  window.fetch = (u, o) => _fetch(
    typeof u === 'string' ? u.replace(/^https?:\/\/dadosabertos\.camara\.leg\.br\/api\/v2/, '/api-camara') : u,
    o
  );
`

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'dev-cors-proxy',
      apply: 'serve',
      transformIndexHtml: () => [
        { tag: 'script', children: fixCors, injectTo: 'head-prepend' }
      ],
    },
  ],
  server: {
    proxy: {
      '/api-camara': {
        target: 'https://dadosabertos.camara.leg.br',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api-camara/, '/api/v2'),
      },
      '/senado-api': {
        target: 'https://legis.senado.leg.br/dadosabertos',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/senado-api/, ''),
      },
    },
  },
})