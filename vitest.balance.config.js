/**
 * @fileoverview Vitest configuration for the balance bots, which `make
 * balance` runs apart from the main suite because each plays whole careers.
 */

import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.js';

const config = mergeConfig(
  base,
  defineConfig({ test: { coverage: { enabled: false }, testTimeout: 0 } })
);
// Set, not merged: mergeConfig would add the base's test files to the run
config.test.include = ['tests/balance/**/*.balance.js'];

export default config;
