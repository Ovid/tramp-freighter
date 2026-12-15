import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { CameraControls } from '../../src/features/navigation/CameraControls';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/features/instructions/InstructionsModal', () => ({
  InstructionsModal: () => null,
}));
vi.mock('../../src/features/achievements/AchievementsModal', () => ({
  AchievementsModal: () => null,
}));
// Stars where alphabetical order differs from distance order:
// By distance: Sol (0), Wolf (5), Barnard (10)
// By name:     Barnard, Sol, Wolf
vi.mock('../../src/hooks/useStarData', () => ({
  useStarData: () => [
    { id: 0, name: 'Sol', x: 0, y: 0, z: 0 },
    { id: 5, name: 'Wolf 359', x: 3, y: 4, z: 0 },
    { id: 4, name: "Barnard's Star", x: 6, y: 8, z: 0 },
  ],
}));

describe('Star finder dropdown sort order', () => {
  it('should list stars in alphabetical order by name', async () => {
    const game = createRealGame();
    // A visited star's label gains a check mark; only the order is under test
    game.state.world.visitedSystems = [];
    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true }}
        onZoomIn={vi.fn()}
        onZoomOut={vi.fn()}
        onToggleBoundary={vi.fn()}
      />,
      { wrapper: createWrapper(game, { starmap: noopStarmap }) }
    );

    // Open settings panel
    fireEvent.click(container.querySelector('.camera-controls-toggle'));
    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    // Open the custom select dropdown
    const selectTrigger = container.querySelector('.custom-select-trigger');
    fireEvent.click(selectTrigger);

    await waitFor(() => {
      expect(container.querySelector('[role="listbox"]')).toBeTruthy();
    });

    const options = container.querySelectorAll('[role="option"]');
    const labels = Array.from(options).map((opt) => opt.textContent.trim());

    expect(labels).toEqual(["Barnard's Star", 'Sol', 'Wolf 359']);
  });
});
