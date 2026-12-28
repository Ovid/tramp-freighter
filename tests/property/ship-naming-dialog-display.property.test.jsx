import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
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
 * Feature: react-migration, Property 56: Ship naming dialog displays
 * Validates: Requirements 48.1
 */
describe('Property: Ship naming dialog displays', () => {
  it('should display ship naming dialog with all required elements', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onSubmit = () => {};

        const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
          wrapper,
        });

        const modalOverlay = container.querySelector('.modal-overlay');
        expect(modalOverlay).toBeTruthy();

        const modalDialog = container.querySelector('.modal-dialog');
        expect(modalDialog).toBeTruthy();

        const modalContent = container.querySelector('.modal-content');
        expect(modalContent).toBeTruthy();

        const title = container.querySelector('.modal-title');
        expect(title).toBeTruthy();
        expect(title.textContent).toBe('Name Your Ship');

        const label = container.querySelector('.ship-naming-input-group label');
        expect(label.textContent).toBe("Your ship's name");

        const input = container.querySelector('.ship-name-input');
        expect(input).toBeTruthy();

        expect(input.type).toBe('text');
        expect(input.placeholder).toBe('Enter ship name...');
        expect(input.maxLength).toBe(SHIP_CONFIG.MAX_NAME_LENGTH);

        const confirmButton = container.querySelector('.modal-confirm');
        expect(confirmButton).toBeTruthy();
        expect(confirmButton.textContent).toBe('Confirm');
      }),
      { numRuns: 100 }
    );
  });

  it('should display ship naming dialog with correct structure', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onSubmit = () => {};

        const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
          wrapper,
        });

        const modalOverlay = container.querySelector('.modal-overlay');
        expect(modalOverlay).toBeTruthy();

        const modalDialog = modalOverlay.querySelector('.modal-dialog');
        expect(modalDialog).toBeTruthy();

        const modalContent = modalDialog.querySelector('.modal-content');
        expect(modalContent).toBeTruthy();

        const title = modalContent.querySelector('.modal-title');
        const inputGroup = modalContent.querySelector(
          '.ship-naming-input-group'
        );
        const actions = modalContent.querySelector('.modal-actions');

        expect(title).toBeTruthy();
        expect(inputGroup).toBeTruthy();
        expect(actions).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });

  it('should display ship naming dialog immediately when rendered', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onSubmit = () => {};

        const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
          wrapper,
        });

        const modalOverlay = container.querySelector('.modal-overlay');
        expect(modalOverlay).toBeTruthy();

        const input = container.querySelector('.ship-name-input');
        expect(input).toBeTruthy();

        const confirmButton = container.querySelector('.modal-confirm');
        expect(confirmButton).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });
});
