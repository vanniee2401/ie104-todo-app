import { defineConfig, configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    // e2e/ là test của Playwright, không để Vitest chạy nhầm
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
