import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const PIRATE = { id: 'pirate_test', type: 'pirate', systemId: 0 };

const PANELS = [
  [
    'pirate',
    (onChoice) => (
      <PirateEncounterPanel encounter={PIRATE} onChoice={onChoice} />
    ),
    {
      Fight: 'fight',
      Flee: 'flee',
      Negotiate: 'negotiate',
      Surrender: 'surrender',
    },
  ],
  [
    'combat',
    (onChoice) => <CombatPanel combat={PIRATE} onChoice={onChoice} />,
    {
      'Evasive Maneuvers': 'evasive',
      'Return Fire': 'return_fire',
      'Dump Cargo': 'dump_cargo',
      'Distress Call': 'distress_call',
    },
  ],
  [
    'negotiation',
    (onChoice) => <NegotiationPanel encounter={PIRATE} onChoice={onChoice} />,
    {
      'Counter-Proposal': 'counter_proposal',
      'Medicine Claim': 'medicine_claim',
      'Accept Demand': 'accept_demand',
    },
  ],
  [
    'distress call',
    (onChoice) => (
      <DistressCallPanel
        distressCall={{ id: 'distress_test', type: 'mechanical' }}
        onChoice={onChoice}
      />
    ),
    {
      'Respond to Distress Call': 'respond',
      'Ignore the Call': 'ignore',
      'Salvage the Wreck': 'loot',
    },
  ],
  [
    'engine failure',
    (onChoice) => (
      <MechanicalFailurePanel
        failure={{ type: 'engine_failure', severity: 30 }}
        onChoice={onChoice}
      />
    ),
    {
      'Emergency Restart': 'emergency_restart',
      'Call for Help': 'call_for_help',
      'Jury-Rig Repair': 'jury_rig',
    },
  ],
];

const CASES = PANELS.flatMap(([panel, element, choices]) =>
  Object.entries(choices).map(([name, id]) => [panel, name, id, element])
);

describe('one click makes an encounter choice', () => {
  afterEach(cleanup);

  it.each(CASES)('%s: %s', (_panel, name, id, element) => {
    // Able to afford every choice, with medicine to claim and cargo to dump
    const game = createRealGame();
    game.updateCredits(100000);
    game.updateCargo([{ good: 'medicine', qty: 10, buyPrice: 10 }]);
    const onChoice = vi.fn();
    render(element(onChoice), { wrapper: createWrapper(game) });
    const buttons = screen.getAllByRole('button').length;

    fireEvent.click(screen.getByText(name).closest('button'));

    expect(onChoice.mock.calls).toEqual([[id]]);
    expect(screen.getAllByRole('button')).toHaveLength(buttons);
  });
});
