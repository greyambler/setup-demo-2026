import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom', // или 'jsdom', если предпочитаешь его
    globals: true,
    coverage: {
      provider: 'v8', // or 'istanbul'
    },
  },
});
