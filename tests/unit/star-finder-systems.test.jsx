import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render as rtlRender,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from '@testing-library/react';
import { CameraControls } from '../../src/features/navigation/CameraControls';
import { StarmapProvider } from '../../src/context/StarmapContext.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let isMobile = false;
const render = (ui) => {
  const GameWrapper = createWrapper(createRealGame(), { isMobile });
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <GameWrapper>
        <StarmapProvider value={noopStarmap}>{children}</StarmapProvider>
      </GameWrapper>
    ),
  });
};

vi.mock('../../src/features/instructions/InstructionsModal', () => ({
  InstructionsModal: () => null,
}));
vi.mock('../../src/features/achievements/AchievementsModal', () => ({
  AchievementsModal: () => null,
}));
const props = {
  cameraState: { boundaryVisible: true },
  onZoomIn: vi.fn(),
  onZoomOut: vi.fn(),
  onToggleBoundary: vi.fn(),
};

function expectSystems(labels) {
  expect(labels).toHaveLength(99);
  expect(labels).toContain('Sirius');
  expect(labels.some((l) => /Sirius [AB]/.test(l))).toBe(false);
}

describe('Find Star lists systems, not stars', () => {
  afterEach(() => {
    cleanup();
    isMobile = false;
  });

  it('desktop', async () => {
    const { container } = render(<CameraControls {...props} />);
    fireEvent.click(container.querySelector('.camera-controls-toggle'));
    fireEvent.click(container.querySelector('.custom-select-trigger'));
    await waitFor(() => {
      expect(container.querySelector('[role="listbox"]')).toBeTruthy();
    });

    const labels = Array.from(
      container.querySelectorAll('[role="option"]')
    ).map((o) => o.textContent.trim());
    expectSystems(labels);
  });

  it('desktop list filters by typed text', () => {
    const { container } = render(<CameraControls {...props} />);
    fireEvent.click(container.querySelector('.camera-controls-toggle'));
    fireEvent.click(container.querySelector('.custom-select-trigger'));
    fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), {
      target: { value: 'sir' },
    });
    expect(
      screen.getAllByRole('option').map((o) => o.textContent.trim())
    ).toEqual(['Sirius']);
  });

  it('mobile', () => {
    isMobile = true;
    render(<CameraControls {...props} />);

    fireEvent.click(screen.getByRole('combobox', { name: /find star/i }));
    const labels = screen
      .getAllByRole('option')
      .map((o) => o.textContent.trim());
    expectSystems(labels);
  });
});
