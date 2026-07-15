import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/calculadora-costos-amazon-pwa/',
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
  },
})
