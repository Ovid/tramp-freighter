// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { MobileHUD } from '../../src/features/hud/MobileHUD';
import { MobileProvider } from '../../src/context/MobileContext';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('MobileHUD', () => {
  beforeEach(() => {
    game = createRealGame();
    game.state.ship.name = 'Test Ship';
    game.state.player.credits = 500;
    Object.assign(game.state.ship, {
      fuel: 80,
      hull: 70,
      engine: 90,
      lifeSupport: 15,
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderMobileHUD = (props = {}) =>
    render(
      <MobileProvider isMobile={true}>
        <MobileHUD
          onDock={() => {}}
          onSystemInfo={() => {}}
          panelActive={false}
          {...props}
        />
      </MobileProvider>
    );

  it('should render collapsed summary bar by default', () => {
    renderMobileHUD();
    expect(screen.getByText('Test Ship')).toBeTruthy();
    expect(screen.getByText('₡500')).toBeTruthy();
  });

  it('should show worst resource indicator', () => {
    renderMobileHUD();
    expect(screen.getByText(/Life Sup/i)).toBeTruthy();
    expect(screen.getByText(/15%/)).toBeTruthy();
  });

  it('should expand when summary bar is tapped', () => {
    renderMobileHUD();
    fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
    expect(screen.getByText('Debt:')).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Fuel' })).toBeTruthy();
  });

  it('should collapse when summary bar is tapped again', () => {
    renderMobileHUD();
    fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
    fireEvent.click(screen.getByRole('button', { name: /collapse hud/i }));
    expect(screen.queryByText('Debt:')).toBeNull();
  });

  it('should collapse when backdrop is tapped', () => {
    renderMobileHUD();
    fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
    fireEvent.click(screen.getByTestId('hud-backdrop'));
    expect(screen.queryByText('Debt:')).toBeNull();
  });

  it('should block expansion when a panel is active', () => {
    render(
      <MobileProvider isMobile={true}>
        <MobileHUD
          onDock={() => {}}
          onSystemInfo={() => {}}
          panelActive={true}
        />
      </MobileProvider>
    );

    // Click the HUD bar — should NOT expand when panelActive is true
    fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
    expect(screen.queryByText('Debt:')).toBeNull();
  });

  it('should auto-collapse when panelActive becomes true', () => {
    const { rerender } = render(
      <MobileProvider isMobile={true}>
        <MobileHUD
          onDock={() => {}}
          onSystemInfo={() => {}}
          panelActive={false}
        />
      </MobileProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
    expect(screen.getByText('Debt:')).toBeTruthy();

    rerender(
      <MobileProvider isMobile={true}>
        <MobileHUD
          onDock={() => {}}
          onSystemInfo={() => {}}
          panelActive={true}
        />
      </MobileProvider>
    );
    expect(screen.queryByText('Debt:')).toBeNull();
  });

  // The expanded HUD's gauges use the same four levels
  it.each([
    [80, 'good'],
    [60, 'fair'],
    [30, 'poor'],
    [15, 'critical'],
  ])(
    'an engine at %i%% has the colour level of its gauge: %s',
    (engine, level) => {
      Object.assign(game.state.ship, {
        fuel: 100,
        hull: 100,
        engine,
        lifeSupport: 100,
      });
      renderMobileHUD();
      expect(screen.getByText(new RegExp(`${engine}%`))).toHaveClass(level);
    }
  );

  describe('fuel chip with the Extended Fuel Tank', () => {
    const withFuel = (fuel, hull) => {
      Object.assign(game.state.ship, {
        fuel,
        fuelCapacity: 150,
        hull,
        engine: 90,
        lifeSupport: 90,
      });
    };

    it('shows fuel in units and judges it by units', () => {
      withFuel(60, 70);
      renderMobileHUD();
      const chip = screen.getByText('Fuel 60');
      expect(chip).toHaveClass('fair');
    });

    it('has the same colour as the gauge that opens under it', () => {
      withFuel(60, 70);
      renderMobileHUD();
      const chip = screen.getByText('Fuel 60');
      fireEvent.click(screen.getByRole('button', { name: /expand hud/i }));
      const fill = screen
        .getByRole('meter', { name: 'Fuel' })
        .querySelector('.gauge-fill');
      expect(chip).toHaveClass('fair');
      expect(fill).toHaveClass('fair');
    });

    it('ranks low fuel by units against hull', () => {
      withFuel(20, 30);
      renderMobileHUD();
      const chip = screen.getByText('Fuel 20');
      expect(chip).toHaveClass('critical');
      expect(screen.queryByText(/Hull/)).toBeNull();
    });
  });
});
