import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: './tests/integration/globalSetup.js',
    testTimeout: 60000, // Containers take time to start
  },
});
