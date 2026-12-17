import { describe, it, expect, afterEach } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

import { AchievementToast } from '@features/achievements/AchievementToast.jsx';
import { AchievementsList } from '@features/achievements/AchievementsList.jsx';
import { AchievementsModal } from '@features/achievements/AchievementsModal.jsx';
import { StatsSection } from '@features/achievements/StatsSection.jsx';
import { FinancePanel } from '@features/finance/FinancePanel.jsx';
import { InfoBrokerPanel } from '@features/info-broker/InfoBrokerPanel.jsx';
import { InstructionsModal } from '@features/instructions/InstructionsModal.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { ShipNamingDialog } from '@features/title-screen/ShipNamingDialog.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { setLocale } from '@i18n/index.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const renderFr = (ui, game = createRealGame()) => {
  setLocale('fr');
  return render(ui, { wrapper: createWrapper(game) });
};

describe('Ship status, finance, info broker, achievements and briefing in French', () => {
  afterEach(cleanup);

  it('ShipStatusPanel', () => {
    renderFr(<ShipStatusPanel onClose={() => {}} />);
    expect(screen.getByText('Particularités du vaisseau')).toBeInTheDocument();
    expect(screen.getByText('Support vital')).toBeInTheDocument();
  });

  it('FinancePanel', () => {
    renderFr(<FinancePanel onClose={() => {}} />);
    expect(screen.getByText('Ligne de crédit de Cole')).toBeInTheDocument();
    expect(screen.getByText('Restant dû :')).toBeInTheDocument();
  });

  it('InfoBrokerPanel, with the system name inside the title', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    const { container } = renderFr(
      <InfoBrokerPanel onClose={() => {}} />,
      game
    );
    expect(screen.getByText('Rumeurs du marché')).toBeInTheDocument();
    expect(container.querySelector('h2')).toHaveTextContent(
      'Courtier en informations - Sol'
    );
  });

  it('AchievementsModal, AchievementsList and StatsSection', () => {
    renderFr(<AchievementsModal isOpen onClose={() => {}} />);
    expect(screen.getByText('Succès et statistiques')).toBeInTheDocument();
    expect(screen.getByText('Commerce')).toBeInTheDocument();
    expect(screen.getByText('Journal de bord')).toBeInTheDocument();
    expect(screen.getByText('0 (Neutre)')).toBeInTheDocument();
  });

  it('AchievementsList alone', () => {
    renderFr(<AchievementsList />);
    expect(screen.getByText('Relations')).toBeInTheDocument();
  });

  it('StatsSection alone', () => {
    renderFr(<StatsSection />);
    expect(screen.getByText('Historique des dangers')).toBeInTheDocument();
  });

  it('AchievementToast', () => {
    const game = createRealGame();
    renderFr(<AchievementToast />, game);
    act(() =>
      game.emit(EVENT_NAMES.ACHIEVEMENT_UNLOCKED, {
        id: 'exploration_1',
        category: 'exploration',
        tier: 1,
      })
    );
    expect(screen.getByText('Succès débloqué !')).toBeInTheDocument();
  });

  it('InstructionsModal, with bold labels inside its sentences', () => {
    renderFr(
      <InstructionsModal isOpen onClose={() => {}} shipName="Rocinante" />
    );
    expect(screen.getByText('Briefing du capitaine')).toBeInTheDocument();
    const finance = screen.getByText('Finances');
    expect(finance.parentElement).toHaveTextContent(
      'Consultez le menu Finances dans n’importe quelle station'
    );
    expect(finance.tagName).toBe('STRONG');
  });

  it('ShipNamingDialog', () => {
    renderFr(<ShipNamingDialog onSubmit={() => {}} />);
    expect(screen.getByText('Baptisez votre vaisseau')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Nom du vaisseau…')).toBeInTheDocument();
  });
});
