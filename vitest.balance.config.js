/**
 * @fileoverview Vitest configuration for the balance bots, which `make
 * balance` runs apart from the main suite.
 */

import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.js';

// The balance bots play whole careers: slow, so kept out of `make all`
const config = mergeConfig(
  base,
  defineConfig({ test: { coverage: { enabled: false }, testTimeout: 0 } })
);
// Set, not merged: mergeConfig would add the base's test files to the run
config.test.include = ['tests/balance/**/*.balance.js'];

export default config;
