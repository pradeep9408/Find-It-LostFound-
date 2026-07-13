import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // Only proxy the OAuth2 *initiation* path to the backend.
      // /oauth2/authorization/google  → Spring Security redirects to Google
      // /login/oauth2/code/google     → Spring Security exchanges the code
      //
      // DO NOT proxy /oauth2/callback — that is a frontend React route
      // where the backend redirects back with ?token=<jwt>
      '/oauth2/authorization': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/login/oauth2': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
