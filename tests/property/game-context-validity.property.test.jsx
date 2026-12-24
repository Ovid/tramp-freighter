import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { GameProvider, useGame } from '../../src/context/GameContext.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 7: GameContext provides valid instance
 * Validates: Requirements 5.1, 13.5
 */
describe('Property: GameContext provides valid instance', () => {
  function TestComponent() {
    const game = useGame();
    return <div data-testid="test-component">{game ? 'valid' : 'invalid'}</div>;
  }

  it('should provide non-null GameCoordinator instance to all components', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        render(
          <GameProvider game={game}>
            <TestComponent />
          </GameProvider>
        );

        const element = screen.getByTestId('test-component');
        expect(element.textContent).toBe('valid');

        return game instanceof GameCoordinator;
      }),
      { numRuns: 100 }
    );
  });

  it('should throw error when useGame is used outside GameProvider', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        expect(() => {
          render(<TestComponent />);
        }).toThrow('useGame must be used within GameProvider');

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should show loading state when game is null', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        render(
          <GameProvider game={null}>
            <TestComponent />
          </GameProvider>
        );

        const loadingElement = screen.getByText('Loading game...');
        expect(loadingElement).toBeTruthy();

        const testElement = screen.queryByTestId('test-component');
        expect(testElement).toBeNull();

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
