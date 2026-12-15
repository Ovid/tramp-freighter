import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { COLE_DEBT_CONFIG, REPUTATION_BOUNDS } from '@game/constants.js';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A Cole job in the hold fails if the hold is lost; at the bottom of his
// standing the failure costs no more of it, so the cost line must drop it
function gameWithColeJobInHold() {
  const game = createRealGame({ navigation: true });
  game.state.player.currentSystem = 0;
  game.state.ship.cargo = [
    { good: 'grain', qty: 5, buyPrice: 0, missionId: 'cole_courier_0' },
  ];
  game.state.missions.active = [
    {
      id: 'cole_courier_0',
      templateId: 'cole_courier',
      source: 'cole',
      type: 'delivery',
      requirements: { destination: 1, deadline: 21 },
    },
  ];
  return game;
}

const dropColeToMinimum = (game) =>
  act(() =>
    game.setNpcRep(COLE_DEBT_CONFIG.COLE_NPC_ID, REPUTATION_BOUNDS.MIN)
  );

describe('Cole cost refresh', () => {
  afterEach(cleanup);

  it('the mechanical failure panel drops the Cole cost when his standing bottoms out', () => {
    const game = gameWithColeJobInHold();
    render(
      <MechanicalFailurePanel
        failure={{ type: 'hull_breach' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    const jobs = () => screen.getByText('Jobs failed:').nextSibling.textContent;
    expect(jobs()).toMatch(/Cole reputation/);

    dropColeToMinimum(game);

    expect(jobs()).toBe('Sealed Package');
  });

  it('the combat panel drops the Cole cost when his standing bottoms out', () => {
    const game = gameWithColeJobInHold();
    render(<CombatPanel combat={{}} onChoice={() => {}} />, {
      wrapper: createWrapper(game),
    });
    // The Return Fire failure line names the jobs a boarding fails
    const line = () =>
      screen.getByText(/jobs failed: Sealed Package/).textContent;
    expect(line()).toMatch(/Cole reputation/);

    dropColeToMinimum(game);

    expect(line()).not.toMatch(/Cole reputation/);
  });

  // A failed mandatory favor raises heat only once there is debt to heat
  it('the inspection panel adds the heat cost when debt appears', () => {
    const game = gameWithColeJobInHold();
    game.state.player.credits = 1000000;
    game.state.ship.cargo[0].good = 'unmarked_crates';
    game.state.missions.active[0].mandatory = true;
    game.updateDebt(0);
    dropColeToMinimum(game);
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    const line = () => screen.getAllByText(/Sealed Package/)[0].textContent;
    expect(line()).not.toMatch(/heat/);

    act(() => game.updateDebt(5000));

    expect(line()).toMatch(/heat/);
  });
});
