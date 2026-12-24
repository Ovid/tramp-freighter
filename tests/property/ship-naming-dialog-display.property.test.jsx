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

        const description = container.querySelector('.modal-description');
        expect(description).toBeTruthy();
        expect(description.textContent).toBe('What will you call her?');

        const input = container.querySelector('.ship-name-input');
        expect(input).toBeTruthy();

        expect(input.type).toBe('text');
        expect(input.placeholder).toBe('Enter ship name...');
        expect(input.maxLength).toBe(SHIP_CONFIG.MAX_NAME_LENGTH);

        const suggestionsSection = container.querySelector(
          '.ship-name-suggestions'
        );
        expect(suggestionsSection).toBeTruthy();

        const suggestionsLabel = container.querySelector('.suggestions-label');
        expect(suggestionsLabel).toBeTruthy();
        expect(suggestionsLabel.textContent).toBe('Suggestions:');

        const suggestionsList = container.querySelector('.suggestions-list');
        expect(suggestionsList).toBeTruthy();

        const suggestionButtons = container.querySelectorAll('.suggestion-btn');
        expect(suggestionButtons.length).toBeGreaterThan(0);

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
        const description = modalContent.querySelector('.modal-description');
        const inputGroup = modalContent.querySelector(
          '.ship-naming-input-group'
        );
        const suggestions = modalContent.querySelector(
          '.ship-name-suggestions'
        );
        const actions = modalContent.querySelector('.modal-actions');

        expect(title).toBeTruthy();
        expect(description).toBeTruthy();
        expect(inputGroup).toBeTruthy();
        expect(suggestions).toBeTruthy();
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
