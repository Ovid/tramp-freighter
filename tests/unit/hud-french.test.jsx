import { describe, it, expect, afterEach } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  cleanup,
} from '@testing-library/react';
import { setLocale } from '@i18n/index.js';
import { ActiveMissions } from '@features/hud/ActiveMissions.jsx';
import { DateDisplay } from '@features/hud/DateDisplay.jsx';
import { LocationDisplay } from '@features/hud/LocationDisplay.jsx';
import { MobileHUD } from '@features/hud/MobileHUD.jsx';
import { QuickAccessButtons } from '@features/hud/QuickAccessButtons.jsx';
import { ResourceBar } from '@features/hud/ResourceBar.jsx';
import { RumorAlert } from '@features/hud/RumorAlert.jsx';
import { ShipStatus } from '@features/hud/ShipStatus.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/** @param {import('react').ReactElement} ui */
function renderFrench(ui, game = createRealGame({ navigation: true })) {
  setLocale('fr');
  game.setAnimationSystem({
    inputLockManager: { isInputLocked: () => false },
  });
  render(ui, { wrapper: createWrapper(game) });
  return game;
}

describe('HUD in French', () => {
  afterEach(cleanup);

  it('ActiveMissions', () => {
    const game = createRealGame({ navigation: true });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 4 },
        deadlineDay: today + 3,
      },
    ];
    renderFrench(<ActiveMissions />, game);
    expect(screen.getByText('Missions en cours')).toBeTruthy();
    expect(screen.getByText('3 j restants')).toBeTruthy();
    expect(screen.getByText('→ Étoile de Barnard')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Abandonner' }));
    expect(screen.getByText(/^Abandonner « .+ » \?/)).toBeTruthy();
  });

  it('DateDisplay', () => {
    renderFrench(<DateDisplay />);
    expect(screen.getByText('Date :')).toBeTruthy();
  });

  it('LocationDisplay', () => {
    renderFrench(<LocationDisplay />);
    expect(screen.getByText('Distance de Sol :')).toBeTruthy();
  });

  it('ResourceBar', () => {
    renderFrench(<ResourceBar />);
    expect(screen.getByText('Dette :')).toBeTruthy();
  });

  it('ShipStatus', () => {
    renderFrench(<ShipStatus />);
    expect(screen.getByText('Coque :')).toBeTruthy();
    expect(
      screen.getByRole('meter', { name: 'Système de survie' })
    ).toBeTruthy();
  });

  it('QuickAccessButtons', () => {
    renderFrench(
      <QuickAccessButtons onDock={() => {}} onSystemInfo={() => {}} />
    );
    expect(screen.getByText('Accoster')).toBeTruthy();
  });

  it('RumorAlert', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'm1' },
    ];
    renderFrench(<RumorAlert />, game);
    act(() => game.updateLocation(4));
    expect(screen.getByText(/cargaison illicite/)).toBeTruthy();
  });

  it('MobileHUD', () => {
    renderFrench(
      <MobileHUD
        onDock={() => {}}
        onSystemInfo={() => {}}
        panelActive={false}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Déplier l’interface' })
    ).toBeTruthy();
  });
});
