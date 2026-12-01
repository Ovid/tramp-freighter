import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The game has no per-station data, so the exterior follows the security
// zone, which also sets the docking fee and danger rates.
describe('Station menu exterior', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the exterior for the system’s security zone', () => {
    const { container } = render(
      <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />,
      { wrapper: createWrapper(createRealGame()) }
    );

    expect(
      container.querySelector('img.scene-banner')?.getAttribute('src')
    ).toBe('/portraits/scene/station_safe.webp');
  });
});
