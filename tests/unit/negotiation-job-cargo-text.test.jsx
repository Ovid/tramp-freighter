import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';

import { createRealGame } from '../test-utils.js';

const encounter = {
  id: 'p1',
  type: 'pirate',
  threatLevel: 'moderate',
  demandPercent: 20,
};

function renderWithCargo(Panel, cargo) {
  const game = createRealGame();
  game.state.ship.cargo = cargo;
  return render(
    <GameProvider game={game}>
      <Panel encounter={encounter} onChoice={vi.fn()} onClose={vi.fn()} />
    </GameProvider>
  );
}

// 5-9 units: the demand takes cargo, a won counter-offer takes credits
const smallHold = [{ good: 'grain', qty: 6, buyPrice: 10 }];

describe('tribute text with a small hold', () => {
  afterEach(cleanup);

  it('NegotiationPanel describes a credit counter-offer', () => {
    const { container } = renderWithCargo(NegotiationPanel, smallHold);
    expect(container.textContent).toContain('Reduced credit demand');
  });

  it('PirateEncounterPanel describes a credit counter-offer', () => {
    const { container } = renderWithCargo(PirateEncounterPanel, smallHold);
    expect(container.textContent).toContain('Success: Reduced credit demand');
  });

  it('a hold with only job cargo gets the credit demand text', () => {
    const { container } = renderWithCargo(PirateEncounterPanel, [
      { good: 'prohibited_tech', qty: 50, buyPrice: 0, missionId: 'job_1' },
    ]);
    expect(container.textContent).toContain(
      'the pirates are demanding credits'
    );
  });

  it('NegotiationPanel never has the player deny carrying job cargo', () => {
    const { container } = renderWithCargo(NegotiationPanel, [
      { good: 'prohibited_tech', qty: 50, buyPrice: 0, missionId: 'job_1' },
    ]);
    expect(container.textContent).not.toContain("I don't have cargo");
    expect(container.textContent).toContain('I can pay in credits');
  });
});
