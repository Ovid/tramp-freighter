import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render as rtlRender, screen, cleanup } from '@testing-library/react';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { ConditionStatus } from '@features/danger/ConditionStatus.jsx';
import { DangerWarningDialog } from '@features/danger/DangerWarningDialog.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { OutcomePanel } from '@features/danger/OutcomePanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });
const noop = () => {};

describe('Danger panels in French', () => {
  beforeEach(() => {
    game = createRealGame();
    setLocale('fr');
  });
  afterEach(cleanup);

  it('CombatPanel', () => {
    render(<CombatPanel combat={{}} onChoice={noop} />);
    expect(screen.getByText('Résolution du combat')).toBeInTheDocument();
    expect(screen.getByText('Intégrité de la coque :')).toBeInTheDocument();
  });

  it('ConditionStatus', () => {
    rtlRender(<ConditionStatus styles={{}} label="Coque :" value={30.4} />);
    expect(screen.getByText('30 %')).toBeInTheDocument();
  });

  it('DangerWarningDialog', () => {
    render(
      <DangerWarningDialog
        destinationSystemId={73}
        destinationSystemName="70 Ophiuchi A"
        onProceed={noop}
        onCancel={noop}
      />
    );
    expect(screen.getByText('Alerte de saut')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Annuler le saut' })
    ).toBeInTheDocument();
  });

  it('DistressCallPanel', () => {
    render(
      <DistressCallPanel
        distressCall={{ type: 'civilian_distress' }}
        onChoice={noop}
      />
    );
    expect(screen.getByText('Signal d’urgence')).toBeInTheDocument();
    expect(screen.getByText('Détresse générale')).toBeInTheDocument();
  });

  it('InspectionPanel', () => {
    render(<InspectionPanel inspection={{}} onChoice={noop} />);
    expect(screen.getByText('Contrôle douanier')).toBeInTheDocument();
    expect(screen.getByText('De routine')).toBeInTheDocument();
  });

  it('MechanicalFailurePanel', () => {
    render(
      <MechanicalFailurePanel
        failure={{ type: 'engine_failure' }}
        onChoice={noop}
      />
    );
    expect(screen.getByText('Panne moteur')).toBeInTheDocument();
    expect(screen.getByText('Redémarrage d’urgence')).toBeInTheDocument();
  });

  it('NegotiationPanel', () => {
    render(
      <NegotiationPanel encounter={{ threatLevel: 'weak' }} onChoice={noop} />
    );
    expect(screen.getByText('Négociation')).toBeInTheDocument();
    expect(screen.getByText('Contre-proposition')).toBeInTheDocument();
  });

  it('OutcomePanel', () => {
    render(
      <OutcomePanel
        outcome={{
          success: true,
          encounterType: 'pirate',
          choiceMade: 'negotiate',
          resourceChanges: { fuel: -10 },
        }}
        onClose={noop}
        onContinue={noop}
      />
    );
    expect(screen.getByText('Rencontre pirate')).toBeInTheDocument();
    expect(screen.getByText('-10 carburant')).toBeInTheDocument();
    expect(screen.getByText('Rencontre terminée.')).toBeInTheDocument();
  });

  it('PirateEncounterPanel', () => {
    render(
      <PirateEncounterPanel
        encounter={{ threatLevel: 'strong' }}
        onChoice={noop}
      />
    );
    expect(screen.getByText('Rencontre pirate')).toBeInTheDocument();
    expect(screen.getByText('Fort')).toBeInTheDocument();
  });
});
