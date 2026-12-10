import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy dynamic Cloudflare Worker API routes to local Wrangler dev server
      // while leaving static /api/*.json fallbacks served directly from public/
      '^/api/(?!.*\\.json$)': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
})
