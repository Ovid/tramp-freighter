// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileCameraToolbar } from '../../src/features/navigation/MobileCameraToolbar';

describe('MobileCameraToolbar', () => {
  afterEach(() => vi.restoreAllMocks());

  const defaultProps = {
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    onFindStar: vi.fn(),
    starOptions: [
      { value: '0', label: 'Sol' },
      { value: '1', label: 'Alpha Centauri' },
    ],
    toggles: [
      { labelKey: 'navigation.cameraControls.antimatter', checked: false },
      { labelKey: 'navigation.cameraControls.jumpWarnings', checked: true },
      { labelKey: 'navigation.cameraControls.boundary', checked: false },
    ].map((toggle) => ({ ...toggle, onToggle: vi.fn() })),
  };

  it('should render zoom buttons', () => {
    render(<MobileCameraToolbar {...defaultProps} />);
    expect(screen.getByRole('button', { name: /zoom in/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /zoom out/i })).toBeTruthy();
  });

  it('uses the themed dropdown, not a native select, to find a star', () => {
    const onFindStar = vi.fn();
    const { container } = render(
      <MobileCameraToolbar {...defaultProps} onFindStar={onFindStar} />
    );
    expect(container.querySelector('select')).toBeNull();
    fireEvent.click(screen.getByRole('combobox', { name: /find star/i }));
    fireEvent.click(screen.getByRole('option', { name: /alpha centauri/i }));
    expect(onFindStar).toHaveBeenCalledWith('1');
  });

  it('filters the star list by typed text', () => {
    render(<MobileCameraToolbar {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox', { name: /find star/i }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), {
      target: { value: 'alpha' },
    });
    expect(
      screen.getAllByRole('option').map((o) => o.textContent.trim())
    ).toEqual(['Alpha Centauri']);
  });

  it('should render a settings button', () => {
    render(<MobileCameraToolbar {...defaultProps} />);
    const gear = screen.getByRole('button', { name: /settings/i });
    expect(gear.querySelector('img')?.getAttribute('src')).toMatch(
      /portraits\/icon\/settings\.webp$/
    );
  });

  it('zooms the way each button says', () => {
    render(<MobileCameraToolbar {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /zoom in/i }));
    expect(defaultProps.onZoomIn).toHaveBeenCalledOnce();
    expect(defaultProps.onZoomOut).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /zoom out/i }));
    expect(defaultProps.onZoomIn).toHaveBeenCalledOnce();
    expect(defaultProps.onZoomOut).toHaveBeenCalledOnce();
  });

  it('shows a rotation slider in settings and reports changes', () => {
    const onRotationSpeedChange = vi.fn();
    render(
      <MobileCameraToolbar
        {...defaultProps}
        rotationSpeed={3}
        onRotationSpeedChange={onRotationSpeedChange}
      />
    );
    fireEvent.click(screen.getByLabelText('Settings'));
    fireEvent.change(screen.getByLabelText('Star Rotation'), {
      target: { value: '0' },
    });
    expect(onRotationSpeedChange).toHaveBeenCalledWith(0);
  });

  it('opens achievements from the toolbar, not the settings popover', () => {
    const onShowAchievements = vi.fn();
    render(
      <MobileCameraToolbar
        {...defaultProps}
        onShowAchievements={onShowAchievements}
      />
    );
    const button = screen.getByRole('button', { name: 'Achievements' });
    expect(button.querySelector('img')?.getAttribute('src')).toMatch(
      /portraits\/icon\/achievements\.webp$/
    );
    fireEvent.click(button);
    expect(onShowAchievements).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    expect(
      screen.getAllByRole('button', { name: 'Achievements' })
    ).toHaveLength(1);
  });

  it('calls onShowSound and closes the popover', () => {
    const onShowSound = vi.fn();
    render(<MobileCameraToolbar {...defaultProps} onShowSound={onShowSound} />);
    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Sound...' }));
    expect(onShowSound).toHaveBeenCalledOnce();
    expect(screen.queryByText('Jump Warnings')).toBeNull();
  });

  it('should show settings popover when pressed', () => {
    render(<MobileCameraToolbar {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    expect(screen.getByText(/Antimatter/i)).toBeTruthy();
    expect(screen.getByText(/Jump Warnings/i)).toBeTruthy();
  });

  it('all buttons should have mobile-toolbar-btn class', () => {
    const { container } = render(<MobileCameraToolbar {...defaultProps} />);
    const buttons = container.querySelectorAll('[role=toolbar] > button');
    buttons.forEach((btn) => {
      expect(btn.classList.contains('mobile-toolbar-btn')).toBe(true);
    });
  });
});
