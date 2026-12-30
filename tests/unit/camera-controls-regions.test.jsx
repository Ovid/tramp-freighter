// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CameraControls } from '../../src/features/navigation/CameraControls';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderControls({
  isMobile,
  regionsVisible,
  onToggleRegions = () => {},
}) {
  render(
    <CameraControls
      cameraState={{ boundaryVisible: false, regionsVisible }}
      onZoomIn={() => {}}
      onZoomOut={() => {}}
      onToggleBoundary={() => {}}
      onToggleRegions={onToggleRegions}
    />,
    {
      wrapper: createWrapper(createRealGame(), {
        isMobile,
        starmap: noopStarmap,
      }),
    }
  );
}

describe('Regions switch in the map settings', () => {
  it('desktop: the Regions switch reports a click and shows its state', () => {
    const onToggleRegions = vi.fn();
    renderControls({ isMobile: false, regionsVisible: true, onToggleRegions });
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    const box = screen.getByRole('checkbox', { name: 'Regions' });
    expect(box.checked).toBe(true);
    fireEvent.click(box);
    expect(onToggleRegions).toHaveBeenCalledTimes(1);
  });

  it('mobile: the Regions switch is in the settings popover', () => {
    const onToggleRegions = vi.fn();
    renderControls({ isMobile: true, regionsVisible: false, onToggleRegions });
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const box = screen.getByRole('checkbox', { name: 'Regions' });
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(onToggleRegions).toHaveBeenCalledTimes(1);
  });

  it('desktop and mobile offer the same switches', () => {
    const names = (isMobile) => {
      renderControls({ isMobile, regionsVisible: true });
      const opener = isMobile ? 'Settings' : 'Toggle settings';
      fireEvent.click(screen.getByRole('button', { name: opener }));
      const found = screen
        .getAllByRole('checkbox')
        .map((box) => box.closest('label').textContent.trim());
      cleanup();
      return found;
    };
    expect(names(true)).toEqual(names(false));
    expect(names(true)).toHaveLength(5);
  });
});
