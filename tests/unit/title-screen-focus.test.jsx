import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * App moves focus into the title menu when the title screen opens; it finds
 * the menu by a data attribute because CSS Module class names are hashed.
 *
 * Feature: accessibility, title screen focus
 */
describe('TitleScreen focus target', () => {
  afterEach(() => {
    cleanup();
  });

  it('marks the menu so App can focus its first button', () => {
    const game = createRealGame();
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(game),
    });

    expect(document.querySelector('[data-title-menu] button')).not.toBeNull();
  });
});
