import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // O navegador chama /api/v1/... na porta do Vite e o Vite repassa para o backend.
    proxy: { '/api/v1': 'http://localhost:3000' },
  },
})
