import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom', // или 'jsdom', если предпочитаешь его
    globals: true,
    exclude: ['src/*.js', '**/node_modules/**', '**/dist/**'],
    include: ['src/**/*.test.{js,ts,tsx}'],
    coverage: {
      provider: 'v8', // or 'istanbul'
      include: ['src/**/*.{js,ts}'],
      exclude: ['src/**/*.test.{js,ts}', 'src/**/main.js', 'src/**/script.js'],
    },
  },
});
