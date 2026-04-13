import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
      '@shared': '/src/shared',
      '@game': '/src/game',
      '@screens': '/src/screens',
      '@components': '/src/components',
    },
  },
})
