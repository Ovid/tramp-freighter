// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render as rtlRender } from '@testing-library/react';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/features/navigation/MobileCameraToolbar', () => ({
  MobileCameraToolbar: () => <div data-testid="mobile-camera-toolbar" />,
}));
vi.mock('../../src/hooks/useClickOutside', () => ({
  useClickOutside: vi.fn(),
}));
vi.mock('../../src/features/instructions/InstructionsModal', () => ({
  InstructionsModal: () => null,
}));
vi.mock('../../src/features/achievements/AchievementsModal', () => ({
  AchievementsModal: () => null,
}));
vi.mock('../../src/components/CustomSelect', () => ({
  CustomSelect: () => <select data-testid="custom-select" />,
}));

afterEach(() => vi.restoreAllMocks());

// The inner MobileProvider in each test overrides the wrapper's
const render = (ui) => {
  const GameWrapper = createWrapper(createRealGame());
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <GameWrapper>
        <StarmapProvider value={noopStarmap}>{children}</StarmapProvider>
      </GameWrapper>
    ),
  });
};

describe('CameraControls mobile/desktop switch', () => {
  it('should render mobile toolbar when isMobile is true', async () => {
    const { CameraControls } =
      await import('../../src/features/navigation/CameraControls');
    const { container } = render(
      <MobileProvider isMobile={true}>
        <CameraControls
          cameraState={{ boundaryVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
        />
      </MobileProvider>
    );
    expect(
      container.querySelector('[data-testid="mobile-camera-toolbar"]')
    ).toBeTruthy();
    expect(container.querySelector('#camera-controls')).toBeNull();
  });

  it('should render desktop controls when isMobile is false', async () => {
    const { CameraControls } =
      await import('../../src/features/navigation/CameraControls');
    const { container } = render(
      <MobileProvider isMobile={false}>
        <CameraControls
          cameraState={{ boundaryVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
        />
      </MobileProvider>
    );
    expect(container.querySelector('#camera-controls')).toBeTruthy();
    expect(
      container.querySelector('[data-testid="mobile-camera-toolbar"]')
    ).toBeNull();
  });
});
