import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const requestedPort = Number(process.env.PORT)
const port = Number.isFinite(requestedPort) && requestedPort > 0 ? requestedPort : 5173

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port,
  },
  preview: {
    host: '0.0.0.0',
    port,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})
