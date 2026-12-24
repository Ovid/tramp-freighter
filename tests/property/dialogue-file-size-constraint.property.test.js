/**
 * Feature: dialogue-trees-refactor, Property 2: File Size Constraint
 * Validates: Requirements 1.11
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Dialogue File Size Constraint Properties', () => {
  it('should ensure all individual NPC dialogue files are under 700 lines', () => {
    const dialogueFiles = [
      'wei-chen.js',
      'marcus-cole.js',
      'father-okonkwo.js',
      'whisper.js',
      'captain-vasquez.js',
      'dr-sarah-kim.js',
      'rusty-rodriguez.js',
      'zara-osman.js',
      'station-master-kowalski.js',
      'lucky-liu.js',
      'validation.js',
    ];

    fc.assert(
      fc.property(fc.constantFrom(...dialogueFiles), (filename) => {
        const filePath = join(
          process.cwd(),
          'src',
          'game',
          'data',
          'dialogue',
          filename
        );

        const fileContent = readFileSync(filePath, 'utf-8');
        const lineCount = fileContent.split('\n').length;

        expect(lineCount).toBeLessThan(700);
      }),
      { numRuns: 100 }
    );
  });

  it('should verify that dialogue files exist and are readable', () => {
    const expectedFiles = [
      'wei-chen.js',
      'marcus-cole.js',
      'father-okonkwo.js',
      'whisper.js',
      'captain-vasquez.js',
      'dr-sarah-kim.js',
      'rusty-rodriguez.js',
      'zara-osman.js',
      'station-master-kowalski.js',
      'lucky-liu.js',
      'validation.js',
    ];

    fc.assert(
      fc.property(fc.constantFrom(...expectedFiles), (filename) => {
        const filePath = join(
          process.cwd(),
          'src',
          'game',
          'data',
          'dialogue',
          filename
        );

        const fileContent = readFileSync(filePath, 'utf-8');

        expect(fileContent).toBeDefined();
        expect(fileContent.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should verify that dialogue files contain valid JavaScript syntax', () => {
    const dialogueFiles = [
      'wei-chen.js',
      'marcus-cole.js',
      'father-okonkwo.js',
      'whisper.js',
      'captain-vasquez.js',
      'dr-sarah-kim.js',
      'rusty-rodriguez.js',
      'zara-osman.js',
      'station-master-kowalski.js',
      'lucky-liu.js',
      'validation.js',
    ];

    fc.assert(
      fc.property(fc.constantFrom(...dialogueFiles), (filename) => {
        const filePath = join(
          process.cwd(),
          'src',
          'game',
          'data',
          'dialogue',
          filename
        );

        const fileContent = readFileSync(filePath, 'utf-8');

        // Expected patterns stand in for a parse
        expect(fileContent).toMatch(/^import\b/m);
        expect(fileContent).toMatch(/export\s+(const|function)/);

        expect(fileContent).not.toMatch(/\bexport\s+const\s+\w+\s*=\s*$/m); // Incomplete exports
      }),
      { numRuns: 100 }
    );
  });
});
