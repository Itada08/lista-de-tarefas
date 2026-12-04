import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: {
    // O navegador chama /api/v1/... na porta do Vite e o Vite repassa para o backend.
    proxy: { '/api/v1': 'http://localhost:3000' },
  },
  // Configuração do Vitest (npm test)
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
})