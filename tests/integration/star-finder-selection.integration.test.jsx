import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useState, useEffect } from 'react';
import { StarmapProvider, useStarmap } from '../../src/context/StarmapContext';

/**
 * App holds the starmap methods in state, so that when StarMapCanvas reports
 * them through onStarmapMethodsReady the re-render gives context consumers the
 * real functions, not the initial no-ops.
 */
describe('Star finder selection wiring', () => {
  function StarFinderConsumer() {
    const { selectStarById } = useStarmap();
    return (
      <button onClick={() => selectStarById(42)} data-testid="select-star">
        Select Star
      </button>
    );
  }

  it('context consumer receives real selectStarById after methods are registered', () => {
    const realSelectStar = vi.fn();

    // Like StarMapCanvas: hands its methods up from an effect after mounting
    function FakeStarMapCanvas({ onStarmapMethodsReady }) {
      useEffect(() => {
        onStarmapMethodsReady({
          selectStarById: realSelectStar,
          deselectStar: () => {},
        });
      }, [onStarmapMethodsReady]);
      return null;
    }

    function TestApp() {
      const [methods, setMethods] = useState({
        selectStarById: () => {},
        deselectStar: () => {},
      });

      return (
        <StarmapProvider value={methods}>
          <FakeStarMapCanvas onStarmapMethodsReady={setMethods} />
          <StarFinderConsumer />
        </StarmapProvider>
      );
    }

    render(<TestApp />);

    fireEvent.click(screen.getByTestId('select-star'));

    expect(realSelectStar).toHaveBeenCalledWith(42);
  });
});
