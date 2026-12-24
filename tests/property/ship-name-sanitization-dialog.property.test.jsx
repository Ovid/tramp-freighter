import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
import { sanitizeShipName } from '../../src/game/utils/string-utils.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 57: Ship name sanitization
 * Validates: Requirements 48.4
 */
describe('Property: Ship name sanitization', () => {
  it('should sanitize ship names using sanitizeShipName function when submitted', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(''),
          fc.constant('   '),
          fc.constant('\t\n'),
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string().map((s) => `<div>${s}</div>`),
          fc.string().map((s) => `<script>${s}</script>`),
          fc.string().map((s) => `${s}<br/>`),
          fc.string({ minLength: 51, maxLength: 200 }),
          fc
            .tuple(fc.string(), fc.string(), fc.string())
            .map(([a, b, c]) => `${a}<tag>${b}</tag>${c}`)
        ),
        (inputName) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: inputName } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          const expectedSanitized = sanitizeShipName(inputName);
          expect(submittedName).toBe(expectedSanitized);

          if (!inputName || inputName.trim().length === 0) {
            expect(submittedName).toBe(SHIP_CONFIG.DEFAULT_NAME);
          }

          expect(/<[^>]*>/.test(submittedName)).toBe(false);

          expect(submittedName).toBe(submittedName.trim());

          expect(submittedName.length).toBeLessThanOrEqual(50);

          const sanitizedWithoutTags = inputName.replace(/<[^>]*>/g, '').trim();
          if (sanitizedWithoutTags.length === 0) {
            expect(submittedName).toBe(SHIP_CONFIG.DEFAULT_NAME);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should sanitize ship names when submitted via Enter key', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string().map((s) => `<div>${s}</div>`),
          fc.string({ minLength: 51, maxLength: 200 })
        ),
        (inputName) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: inputName } });

          fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

          const expectedSanitized = sanitizeShipName(inputName);
          expect(submittedName).toBe(expectedSanitized);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle specific edge cases correctly', () => {
    const testCases = [
      { input: '', expected: SHIP_CONFIG.DEFAULT_NAME },
      { input: '   ', expected: SHIP_CONFIG.DEFAULT_NAME },
      { input: '\t\n', expected: SHIP_CONFIG.DEFAULT_NAME },
      { input: '<div></div>', expected: SHIP_CONFIG.DEFAULT_NAME },
      { input: '<script>alert("xss")</script>', expected: 'alert("xss")' },
      { input: 'Millennium Falcon', expected: 'Millennium Falcon' },
      { input: '<b>Serenity</b>', expected: 'Serenity' },
      {
        input: 'Enterprise<script>bad()</script>',
        expected: 'Enterprisebad()',
      },
      { input: '  Rocinante  ', expected: 'Rocinante' },
      { input: 'a'.repeat(50), expected: 'a'.repeat(50) },
      { input: 'a'.repeat(60), expected: 'a'.repeat(50) },
      { input: '<div>' + 'a'.repeat(60) + '</div>', expected: 'a'.repeat(50) },
    ];

    testCases.forEach(({ input, expected }) => {
      cleanup();

      const game = createRealGame();

      const wrapper = createWrapper(game);

      let submittedName = null;
      const onSubmit = (name) => {
        submittedName = name;
      };

      const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
        wrapper,
      });

      const inputElement = container.querySelector('.ship-name-input');
      fireEvent.change(inputElement, { target: { value: input } });

      const confirmButton = container.querySelector('.modal-confirm');
      fireEvent.click(confirmButton);

      expect(submittedName).toBe(expected);
    });
  });
});
