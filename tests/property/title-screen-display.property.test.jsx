import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 51: Title screen displays on load
 * Validates: Requirements 47.1
 */
describe('Property: Title screen displays on load', () => {
  it('should display title screen with game title and menu options', () => {
    const { container } = render(<TitleScreen onStartGame={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    const text = (selector) => container.querySelector(selector).textContent;

    expect(text('.menu-title')).toBe('Tramp Freighter Blues');
    expect(text('.menu-subtitle')).toBe(
      'An old ship, a deep debt, and a sky to cross'
    );
    expect(text('.menu-buttons')).toBe('New Game');
    // The patch number is the commit count, or 0 when built without git
    expect(text('.menu-version')).toMatch(/^v\d+\.\d+\.\d+$/);
  });
});
