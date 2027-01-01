import { defineConfig } from 'vitest/config';
import { aliases } from '../../../shared-config.js';

// Runs the real tests/setup.js against fixtures that misbehave on purpose.
export default defineConfig({
  resolve: { alias: aliases },
  test: {
    globals: true,
    include: ['tests/fixtures/console-net/*.fixture.js'],
    setupFiles: './tests/setup.js',
  },
});
