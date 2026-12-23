
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: true,

    include: ['src/**/*.{test,spec}.{js,jsx}'],
    exclude: [
      'node_modules/**',
      'dist/**',
      'e2e/**',
      'backend/**',
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'dist/',
        'src/test/',
        '**/*.config.js',
        '**/*.config.jsx',
        '**/main.jsx',
      ],
    },
  },
})
