// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render as rtlRender } from '@testing-library/react';
import { HUD } from '../../src/features/hud/HUD';
import { MobileProvider } from '../../src/context/MobileContext';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const render = (ui) =>
  rtlRender(ui, { wrapper: createWrapper(createRealGame()) });

afterEach(() => vi.restoreAllMocks());

describe('HUD mobile/desktop switch', () => {
  it('should render desktop HUD when not mobile', () => {
    const { container } = render(
      <MobileProvider isMobile={false}>
        <HUD onDock={() => {}} onSystemInfo={() => {}} />
      </MobileProvider>
    );
    expect(container.querySelector('#game-hud')).toBeTruthy();
    expect(container.querySelector('[data-mobile-hud]')).toBeNull();
  });

  it('should render MobileHUD when mobile', () => {
    const { container } = render(
      <MobileProvider isMobile={true}>
        <HUD onDock={() => {}} onSystemInfo={() => {}} />
      </MobileProvider>
    );
    expect(container.querySelector('[data-mobile-hud]')).toBeTruthy();
    expect(container.querySelector('#game-hud')).toBeNull();
  });
});
