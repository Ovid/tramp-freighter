import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  render as rtlRender,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { CameraControls } from '../../src/features/navigation/CameraControls';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import * as fc from 'fast-check';
import { VISUAL_CONFIG } from '../../src/game/render-config.js';

/**
 * Property tests for camera controls / settings panel functionality.
 *
 * Tests verify:
 * - Settings panel is collapsible
 * - Zoom In/Out buttons work correctly
 * - Star Rotation slider saves the chosen speed
 * - Boundary toggle changes visibility
 *
 * Validates: docs/plans/2026-11-25-navigation-sphere-design.md#3-rotation-speed-54
 * Validates: docs/plans/2026-03-02-settings-panel-redesign-design.md#settings-panel-layout
 */

let game;
const render = (ui) => {
  return rtlRender(ui, {
    wrapper: createWrapper(game, { starmap: noopStarmap }),
  });
};

/** A fresh game, so a speed saved by one run doesn't become the next run's default */
function newGame() {
  game = createRealGame();
  vi.spyOn(game, 'setPreference');
}

describe('Property: Settings Panel', () => {
  beforeEach(newGame);

  it('should start in collapsed state by default', () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    // Settings panel should not be visible
    const settingsPanel = container.querySelector('.settings-panel');
    expect(settingsPanel).toBeFalsy();
  });

  it('should toggle settings panel visibility when toggle button clicked', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    expect(toggleButton).toBeTruthy();

    // Initially collapsed - settings panel should not be visible
    let settingsPanel = container.querySelector('.settings-panel');
    expect(settingsPanel).toBeFalsy();

    // Click to expand
    fireEvent.click(toggleButton);

    // Wait for panel to appear
    await waitFor(() => {
      settingsPanel = container.querySelector('.settings-panel');
      expect(settingsPanel).toBeTruthy();
    });

    // Verify toggle rows and action buttons are present
    const toggleRows = settingsPanel.querySelectorAll('.toggle-row');
    const actionBtns = settingsPanel.querySelectorAll('.settings-action-btn');
    expect(toggleRows.length).toBe(5);
    expect(actionBtns.length).toBe(6);

    // Click to collapse
    fireEvent.click(toggleButton);

    // Wait for panel to disappear
    await waitFor(() => {
      settingsPanel = container.querySelector('.settings-panel');
      expect(settingsPanel).toBeFalsy();
    });
  });

  it('Star Rotation slider shows the speed and saves changes', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    const rotationSlider = container.querySelector(
      'input[aria-label="Star Rotation"]'
    );
    expect(rotationSlider.type).toBe('range');
    expect(rotationSlider.value).toBe('3');

    fireEvent.change(rotationSlider, { target: { value: '6' } });
    expect(game.setPreference).toHaveBeenCalledWith('autoRotationSpeed', 6);
  });

  it('should reflect Boundary toggle state from props', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container, rerender } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    // Find Boundary checkbox by aria-label
    let boundaryCheckbox = container.querySelector(
      'input[aria-label="Boundary"]'
    );
    expect(boundaryCheckbox).toBeTruthy();
    expect(boundaryCheckbox.checked).toBe(true);

    // Click to toggle boundary
    fireEvent.click(boundaryCheckbox);
    expect(mockHandlers.onToggleBoundary).toHaveBeenCalledTimes(1);

    // Re-render with boundary hidden
    rerender(
      <CameraControls
        cameraState={{ boundaryVisible: false, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    // Checkbox should now be unchecked
    boundaryCheckbox = container.querySelector('input[aria-label="Boundary"]');
    expect(boundaryCheckbox.checked).toBe(false);
  });

  it('Property: every Star Rotation slider value is saved as a number', () => {
    const steps =
      VISUAL_CONFIG.autoRotationMaxSpeed / VISUAL_CONFIG.autoRotationStep;
    fc.assert(
      fc.property(fc.integer({ min: 0, max: steps }), (stepIndex) => {
        const value = stepIndex * VISUAL_CONFIG.autoRotationStep;
        // The slider is controlled and shows the default, so choosing the
        // default fires no change event
        fc.pre(value !== VISUAL_CONFIG.autoRotationDefaultSpeed);
        newGame();

        const { container, unmount } = render(
          <CameraControls
            cameraState={{ boundaryVisible: true, regionsVisible: false }}
            onZoomIn={vi.fn()}
            onZoomOut={vi.fn()}
            onToggleBoundary={vi.fn()}
            onToggleRegions={vi.fn()}
          />
        );
        fireEvent.click(container.querySelector('.camera-controls-toggle'));
        const slider = container.querySelector(
          'input[aria-label="Star Rotation"]'
        );
        fireEvent.change(slider, { target: { value: String(value) } });

        expect(game.setPreference).toHaveBeenLastCalledWith(
          'autoRotationSpeed',
          value
        );
        unmount();
        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('Property: Boundary toggle calls handler on each click', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (clickCount) => {
        const mockHandlers = {
          onZoomIn: vi.fn(),
          onZoomOut: vi.fn(),
          onToggleBoundary: vi.fn(),
          onToggleRegions: vi.fn(),
        };

        const { container } = render(
          <CameraControls
            cameraState={{ boundaryVisible: true, regionsVisible: false }}
            {...mockHandlers}
          />
        );

        const toggleButton = container.querySelector('.camera-controls-toggle');
        fireEvent.click(toggleButton);

        // Find Boundary checkbox
        const boundaryCheckbox = container.querySelector(
          'input[aria-label="Boundary"]'
        );

        // Click the checkbox clickCount times
        for (let i = 0; i < clickCount; i++) {
          fireEvent.click(boundaryCheckbox);
        }

        // Verify handler was called exactly clickCount times
        expect(mockHandlers.onToggleBoundary).toHaveBeenCalledTimes(clickCount);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should render GitHub link when expanded', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    const githubLink = container.querySelector(
      'a[href="https://github.com/Ovid/tramp-freighter/"]'
    );
    expect(githubLink).toBeTruthy();
    expect(githubLink.getAttribute('target')).toBe('_blank');
    expect(githubLink.getAttribute('rel')).toBe('noopener noreferrer');
    expect(githubLink.textContent.trim()).toBe('GitHub');
  });

  it('should have all toggle rows and action buttons when expanded', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    const toggleRows = container.querySelectorAll('.toggle-row');
    expect(toggleRows.length).toBe(5);

    const actionBtns = container.querySelectorAll('.settings-action-btn');
    expect(actionBtns.length).toBe(6);

    // Verify action button labels
    const actionTexts = Array.from(actionBtns).map((btn) =>
      btn.textContent.trim()
    );
    expect(actionTexts).toContain('GitHub');
    expect(actionTexts).not.toContain('Achievements');
    expect(actionTexts).toContain('Zoom In');
    expect(actionTexts).toContain('Zoom Out');
    expect(actionTexts).toContain('Instructions');
    expect(actionTexts).toContain('Replay tutorial');
  });

  it('should render Instructions button when expanded', async () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(container.querySelector('.settings-panel')).toBeTruthy();
    });

    const actionBtns = container.querySelectorAll('.settings-action-btn');
    const instructionsButton = Array.from(actionBtns).find((btn) =>
      btn.textContent.includes('Instructions')
    );

    expect(instructionsButton).toBeTruthy();
  });

  it('should call zoom handlers when zoom buttons clicked', () => {
    const mockHandlers = {
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn(),
      onToggleBoundary: vi.fn(),
      onToggleRegions: vi.fn(),
    };

    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        {...mockHandlers}
      />
    );

    const toggleButton = container.querySelector('.camera-controls-toggle');
    fireEvent.click(toggleButton);

    const actionBtns = container.querySelectorAll('.settings-action-btn');
    const zoomInButton = Array.from(actionBtns).find((btn) =>
      btn.textContent.includes('Zoom In')
    );
    const zoomOutButton = Array.from(actionBtns).find((btn) =>
      btn.textContent.includes('Zoom Out')
    );

    fireEvent.click(zoomInButton);
    expect(mockHandlers.onZoomIn).toHaveBeenCalledTimes(1);

    fireEvent.click(zoomOutButton);
    expect(mockHandlers.onZoomOut).toHaveBeenCalledTimes(1);
  });

  it('Property: Zoom In button calls handler on each click', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (clickCount) => {
        const mockHandlers = {
          onZoomIn: vi.fn(),
          onZoomOut: vi.fn(),
          onToggleBoundary: vi.fn(),
          onToggleRegions: vi.fn(),
        };

        const { container } = render(
          <CameraControls
            cameraState={{ boundaryVisible: true, regionsVisible: false }}
            {...mockHandlers}
          />
        );

        const toggleButton = container.querySelector('.camera-controls-toggle');
        fireEvent.click(toggleButton);

        const actionBtns = container.querySelectorAll('.settings-action-btn');
        const zoomInButton = Array.from(actionBtns).find((btn) =>
          btn.textContent.includes('Zoom In')
        );

        for (let i = 0; i < clickCount; i++) {
          fireEvent.click(zoomInButton);
        }

        expect(mockHandlers.onZoomIn).toHaveBeenCalledTimes(clickCount);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('Property: Zoom Out button calls handler on each click', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (clickCount) => {
        const mockHandlers = {
          onZoomIn: vi.fn(),
          onZoomOut: vi.fn(),
          onToggleBoundary: vi.fn(),
          onToggleRegions: vi.fn(),
        };

        const { container } = render(
          <CameraControls
            cameraState={{ boundaryVisible: true, regionsVisible: false }}
            {...mockHandlers}
          />
        );

        const toggleButton = container.querySelector('.camera-controls-toggle');
        fireEvent.click(toggleButton);

        const actionBtns = container.querySelectorAll('.settings-action-btn');
        const zoomOutButton = Array.from(actionBtns).find((btn) =>
          btn.textContent.includes('Zoom Out')
        );

        for (let i = 0; i < clickCount; i++) {
          fireEvent.click(zoomOutButton);
        }

        expect(mockHandlers.onZoomOut).toHaveBeenCalledTimes(clickCount);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
