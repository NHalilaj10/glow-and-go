import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    // In development, API calls go to the backend on port 4000.
    proxy: { '/api': 'http://localhost:4000' },
  },
})
