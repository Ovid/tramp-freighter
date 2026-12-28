import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
import { readShipName } from '../../src/game/utils/ship-name.js';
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
 * Feature: react-migration, Property 57: A ship name is kept as typed, or refused
 * Validates: Requirements 48.4
 */
describe('Property: A ship name is kept as typed, or refused', () => {
  it('should keep or refuse a name when submitted', () => {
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

          const input = container.querySelector('#ship-name');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: inputName } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          expect(submittedName).toBe(readShipName(inputName).name ?? null);
          // Refused
          if (submittedName === null) return;

          expect(submittedName).toBe(
            inputName.trim() || SHIP_CONFIG.DEFAULT_NAME
          );

          expect(submittedName.length).toBeLessThanOrEqual(
            SHIP_CONFIG.MAX_NAME_LENGTH
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should keep or refuse a name when submitted via Enter key', () => {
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

          const input = container.querySelector('#ship-name');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: inputName } });

          fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

          expect(submittedName).toBe(readShipName(inputName).name ?? null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle specific edge cases correctly', () => {
    const testCases = [
      { input: '', expected: 'Rocinante' },
      { input: '   ', expected: 'Rocinante' },
      { input: '\t\n', expected: 'Rocinante' },
      { input: '<div></div>', expected: '<div></div>' },
      { input: '<script>alert("xss")</script>', expected: null },
      { input: 'Millennium Falcon', expected: 'Millennium Falcon' },
      { input: '<b>Serenity</b>', expected: '<b>Serenity</b>' },
      {
        input: 'Enterprise<script>bad()</script>',
        expected: null,
      },
      { input: '  Rocinante  ', expected: 'Rocinante' },
      {
        input: 'a'.repeat(SHIP_CONFIG.MAX_NAME_LENGTH),
        expected: 'a'.repeat(SHIP_CONFIG.MAX_NAME_LENGTH),
      },
      {
        input: 'a'.repeat(60),
        expected: null,
      },
      {
        input: '<div>' + 'a'.repeat(60) + '</div>',
        expected: null,
      },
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

      const inputElement = container.querySelector('#ship-name');
      fireEvent.change(inputElement, { target: { value: input } });

      const confirmButton = container.querySelector('.modal-confirm');
      fireEvent.click(confirmButton);

      expect(submittedName).toBe(expected);
    });
  });
});
