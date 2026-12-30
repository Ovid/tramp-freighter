import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  act,
  render as rtlRender,
  screen,
  fireEvent,
} from '@testing-library/react';
import { CameraControls } from '../../src/features/navigation/CameraControls.jsx';
import { getStations3d } from '../../src/features/station-3d/station-3d-setting.js';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

let game;
const render = (ui) => {
  return rtlRender(ui, {
    wrapper: createWrapper(game, { starmap: noopStarmap }),
  });
};

describe('Settings Panel', () => {
  const defaultProps = {
    cameraState: { boundaryVisible: true, regionsVisible: false },
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    onToggleBoundary: vi.fn(),
    onToggleRegions: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    game = createRealGame();
    vi.spyOn(game, 'setPreference');
  });

  it('renders gear toggle button', () => {
    render(<CameraControls {...defaultProps} />);
    const gear = screen.getByLabelText('Toggle settings');
    expect(gear.querySelector('img')?.getAttribute('src')).toMatch(
      /portraits\/icon\/settings\.webp$/
    );
  });

  it('opens achievements from a button beside the gear, without opening settings', () => {
    render(<CameraControls {...defaultProps} />);
    const button = screen.getByRole('button', { name: 'Achievements' });
    expect(button.querySelector('img')?.getAttribute('src')).toMatch(
      /portraits\/icon\/achievements\.webp$/
    );
    fireEvent.click(button);
    expect(
      screen.getByRole('dialog', { name: 'Achievements & Stats' })
    ).toBeTruthy();
    expect(screen.queryByText('Settings')).toBeNull();
  });

  it('shows settings panel with header when expanded', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    expect(screen.getByText('Settings')).toBeTruthy();
  });

  it('renders toggle switches for boolean preferences', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));

    expect(screen.getByText('Star Rotation')).toBeTruthy();
    expect(screen.getByText('Boundary')).toBeTruthy();
    expect(screen.getByText('Antimatter')).toBeTruthy();
    expect(screen.getByText('Jump Warnings')).toBeTruthy();
  });

  it.each([
    ['desktop', undefined],
    ['phone', 'mobile'],
  ])('turns 3D stations on for this device, on a %s', (_, layout) => {
    rtlRender(<CameraControls {...defaultProps} />, {
      wrapper: createWrapper(game, {
        starmap: noopStarmap,
        isMobile: Boolean(layout),
      }),
    });
    fireEvent.click(screen.getByLabelText(/settings/i));
    const toggle = screen.getByLabelText('3D stations (experimental)');
    expect(toggle.checked).toBe(false);
    fireEvent.click(toggle);
    expect(toggle.checked).toBe(true);
    expect(getStations3d()).toBe(true);
    // It belongs to the device, not to the save
    expect(game.setPreference).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(getStations3d()).toBe(false);
  });

  it('renders action buttons', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));

    expect(screen.getByText('Zoom In')).toBeTruthy();
    expect(screen.getByText('Zoom Out')).toBeTruthy();
    expect(screen.getByText('Instructions')).toBeTruthy();
    // The GitHub link is in the code viewer's top bar
    expect(screen.queryByText('GitHub')).toBeNull();
    // Achievements has its own button beside the gear
    expect(screen.queryByText('Achievements')).toBeNull();
  });

  it('toggle switches have correct initial state', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));

    const rotationSlider = screen.getByLabelText('Star Rotation');
    expect(rotationSlider.type).toBe('range');
    expect(rotationSlider.value).toBe('3');

    const boundaryToggle = screen.getByLabelText('Boundary');
    expect(boundaryToggle.checked).toBe(true);
  });

  it('changing the Star Rotation slider saves the preference', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    fireEvent.change(screen.getByLabelText('Star Rotation'), {
      target: { value: '6' },
    });
    expect(game.setPreference).toHaveBeenCalledWith('autoRotationSpeed', 6);
  });

  it('should collapse when clicking outside the settings panel', () => {
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <CameraControls {...defaultProps} />
      </div>
    );
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    expect(screen.getByText('Settings')).toBeTruthy();

    fireEvent.mouseDown(screen.getByTestId('outside'));
    expect(screen.queryByText('Settings')).toBeNull();
  });

  it('should not collapse when clicking inside the settings panel', () => {
    render(<CameraControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    expect(screen.getByText('Settings')).toBeTruthy();

    fireEvent.mouseDown(screen.getByText('Settings'));
    expect(screen.getByText('Settings')).toBeTruthy();
  });

  describe.each([
    ['desktop', false, 'Toggle settings'],
    ['a phone', true, 'Settings'],
  ])('Replay tutorial on %s', (_name, isMobile, gear) => {
    const openSettings = () => {
      rtlRender(
        <main id="main-content" tabIndex={-1}>
          <CameraControls {...defaultProps} />
        </main>,
        { wrapper: createWrapper(game, { isMobile, starmap: noopStarmap }) }
      );
      fireEvent.click(screen.getByRole('button', { name: gear }));
    };
    const replay = () =>
      screen.queryByRole('button', { name: 'Replay tutorial' });

    it.each([
      ['docked', () => {}, 'finance'],
      ['in orbit', () => game.undock(), 'dock'],
    ])('%s: starts it and closes the menu', (_where, move, step) => {
      move();
      openSettings();
      expect(replay().previousElementSibling).toHaveTextContent('Instructions');
      replay().focus();
      fireEvent.click(replay());

      expect(game.getPreference('tutorialStep')).toBe(step);
      expect(screen.queryByText('Antimatter')).toBeNull();
      expect(document.activeElement).toBe(screen.getByRole('main'));
    });

    it('is not offered after the credits', () => {
      game.setNarrativeFlag('post_credits');
      openSettings();
      expect(screen.getByText('Instructions')).toBeTruthy();
      expect(replay()).toBeNull();
    });
  });

  describe.each([
    ['desktop', false, 'Toggle settings'],
    ['a phone', true, 'Settings'],
  ])('Enter the Matrix on %s', (_name, isMobile, gear) => {
    const onOpenMatrix = vi.fn();
    const openSettings = () => {
      rtlRender(
        <CameraControls {...defaultProps} onOpenMatrix={onOpenMatrix} />,
        { wrapper: createWrapper(game, { isMobile, starmap: noopStarmap }) }
      );
      fireEvent.click(screen.getByRole('button', { name: gear }));
      return screen.getByRole('button', { name: 'Enter the Matrix' });
    };

    it('opens the viewer, and only a phone closes its menu', () => {
      fireEvent.click(openSettings());
      expect(onOpenMatrix).toHaveBeenCalledOnce();
      expect(Boolean(screen.queryByText('Antimatter'))).toBe(!isMobile);
    });

    it('is disabled while a jump plays', async () => {
      const button = openSettings();
      let finish;
      act(() => {
        finish = holdJump(game);
      });
      expect(button).toBeDisabled();
      await act(finish);
      expect(button).toBeEnabled();
    });
  });

  it('focuses Enter the Matrix when it is clicked', () => {
    render(<CameraControls {...defaultProps} onOpenMatrix={() => {}} />);
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    const button = screen.getByText('Enter the Matrix');
    // Safari doesn't focus a clicked button, and focus has to come back here
    fireEvent.click(button);
    expect(button).toHaveFocus();
  });

  it.each(['Sound...', 'Instructions', 'Achievements'])(
    'takes one step for an Enter held on %s, going in and coming out',
    (name) => {
      render(<CameraControls {...defaultProps} />);
      fireEvent.click(screen.getByLabelText('Toggle settings'));
      // A browser presses the focused button for each Enter, repeats included
      const enter = (options) => {
        const { activeElement } = document;
        if (fireEvent.keyDown(activeElement, { key: 'Enter', ...options })) {
          fireEvent.click(activeElement, { detail: 0 });
        }
      };
      const release = () =>
        fireEvent.keyUp(document.activeElement, { key: 'Enter' });
      const opener = screen.getByRole('button', { name });
      opener.focus();
      enter();
      enter({ repeat: true });
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      release();

      const buttons = screen.getByRole('dialog').querySelectorAll('button');
      const close = [...buttons].find((b) =>
        /close/i.test(b.getAttribute('aria-label') ?? b.textContent)
      );
      close.focus();
      enter();
      expect(opener).toHaveFocus();
      enter({ repeat: true });
      expect(screen.queryByRole('dialog')).toBeNull();
      release();
      enter();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    }
  );

  it('a phone with no working map keeps only what needs none', () => {
    rtlRender(<CameraControls />, {
      wrapper: createWrapper(game, { isMobile: true, starmap: noopStarmap }),
    });
    expect(screen.queryByRole('button', { name: /zoom/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.queryByText('Star Rotation')).toBeNull();
    expect(screen.queryByText('Boundary')).toBeNull();
    expect(screen.queryByText('Regions')).toBeNull();
    expect(screen.getByRole('button', { name: 'Instructions' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Achievements' })).toBeTruthy();
  });
});
