import { defineConfig } from 'vitest/config';

// Runs the real tests/setup.js against fixtures that misbehave on purpose.
export default defineConfig({
  test: {
    globals: true,
    include: ['tests/fixtures/console-net/*.fixture.js'],
    setupFiles: './tests/setup.js',
  },
});
