// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render as rtlRender } from '@testing-library/react';
import { MobileProvider } from '../../src/context/MobileContext';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

afterEach(() => vi.restoreAllMocks());

// The inner MobileProvider in each test overrides the wrapper's
const render = (ui) => {
  return rtlRender(ui, {
    wrapper: createWrapper(createRealGame(), { starmap: noopStarmap }),
  });
};

describe('CameraControls mobile/desktop switch', () => {
  it('should render mobile toolbar when isMobile is true', async () => {
    const { CameraControls } =
      await import('../../src/features/navigation/CameraControls');
    const { container } = render(
      <MobileProvider isMobile={true}>
        <CameraControls
          cameraState={{ boundaryVisible: false, regionsVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
          onToggleRegions={() => {}}
        />
      </MobileProvider>
    );
    expect(container.querySelector('[role="toolbar"]')).toBeTruthy();
    expect(container.querySelector('#camera-controls')).toBeNull();
  });

  // The docked screen covers the toolbar on a phone, so its buttons would be
  // tab stops nobody can see
  it('leaves the mobile toolbar out while the station covers it', async () => {
    const { CameraControls } =
      await import('../../src/features/navigation/CameraControls');
    const { container } = render(
      <MobileProvider isMobile={true}>
        <CameraControls
          cameraState={{ boundaryVisible: false, regionsVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
          onToggleRegions={() => {}}
          overStation
        />
      </MobileProvider>
    );
    expect(container.querySelector('[role="toolbar"]')).toBeNull();
  });

  it('should render desktop controls when isMobile is false', async () => {
    const { CameraControls } =
      await import('../../src/features/navigation/CameraControls');
    const { container } = render(
      <MobileProvider isMobile={false}>
        <CameraControls
          cameraState={{ boundaryVisible: false, regionsVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
          onToggleRegions={() => {}}
        />
      </MobileProvider>
    );
    expect(container.querySelector('#camera-controls')).toBeTruthy();
    expect(container.querySelector('[role="toolbar"]')).toBeNull();
  });
});
