import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';

import { setCaptainName, setLocale, t } from '@i18n/index.js';
import { AchievementToast } from '@features/achievements/AchievementToast.jsx';
import { AchievementsList } from '@features/achievements/AchievementsList.jsx';
import { Epilogue } from '@features/endgame/Epilogue.jsx';
import { questStageName } from '@game/data/quest-definitions.js';
import { EVENT_NAMES } from '@game/event-names.js';

import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

describe('Story content in French', () => {
  it('the achievement toast names the achievement in French', () => {
    setLocale('fr');
    const game = createRealGame();
    render(<AchievementToast />, { wrapper: createWrapper(game) });
    act(() => {
      game.emit(EVENT_NAMES.ACHIEVEMENT_UNLOCKED, {
        id: 'danger_4',
        category: 'danger',
        tier: 4,
      });
    });
    expect(screen.getByText('Increvable')).toBeInTheDocument();
  });

  it('the achievements list shows names and descriptions in French', () => {
    setLocale('fr');
    const game = createRealGame();
    render(<AchievementsList />, { wrapper: createWrapper(game) });
    expect(screen.getByText('Premiers pas')).toBeInTheDocument();
    expect(
      screen.getByText('Visiter 5 systèmes stellaires')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Obtenir le statut « De confiance » auprès de 1 PNJ')
    ).toBeInTheDocument();
  });

  it('the epilogue tells its story in French', () => {
    setLocale('fr');
    render(<Epilogue onCreditsComplete={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(
      screen.getByText(/^Delta du Paon emplit votre hublot/)
    ).toBeInTheDocument();
  });

  // The words after the dash describe the captain, and a person is not a crew
  it.each(['', 'Reyes'])('the epilogue remembers one trader (%j)', (name) => {
    setLocale('fr');
    setCaptainName(name);
    try {
      expect(t('epilogue.reputation.remembered')).toContain(
        '— quelqu’un du métier qui tenait parole'
      );
    } finally {
      setCaptainName('');
    }
  });

  it('quest stage names are in French', () => {
    setLocale('fr');
    expect(questStageName('tanaka', 1)).toBe('Essai en conditions réelles');
  });
});
