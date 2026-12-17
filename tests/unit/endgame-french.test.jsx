import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { setLocale } from '@i18n/index.js';
import { EndCredits } from '@features/endgame/EndCredits.jsx';
import { Epilogue } from '@features/endgame/Epilogue.jsx';
import { PavonisRun } from '@features/endgame/PavonisRun.jsx';
import { PostCreditsStation } from '@features/endgame/PostCreditsStation.jsx';
import { creditsSections } from '@features/endgame/credits-data.js';

import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

// jsdom has no Element.animate
beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

describe('Endgame screens in French', () => {
  it('EndCredits shows its credits and controls in French', () => {
    setLocale('fr');
    render(<EndCredits onCreditsComplete={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(screen.getByText('DISTRIBUTION')).toBeInTheDocument();
    expect(screen.getByText('dans son propre rôle')).toBeInTheDocument();
    expect(screen.getByLabelText('Passer le générique')).toBeInTheDocument();
  });

  it('creditsSections builds its lines in the active language', () => {
    setLocale('fr');
    const thankYou = creditsSections().find((s) => s.type === 'thankyou');
    expect(thankYou).toEqual({
      type: 'thankyou',
      lines: ['MERCI D’AVOIR JOUÉ'],
    });
  });

  it('Epilogue shows its headings in French', () => {
    setLocale('fr');
    render(<Epilogue onCreditsComplete={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(screen.getByText('ÉPILOGUE')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Continuer'));
    expect(screen.getByText('STATISTIQUES DU VOYAGE')).toBeInTheDocument();
    expect(screen.getByText('Sauts effectués :')).toBeInTheDocument();
  });

  it('PavonisRun asks in French', () => {
    setLocale('fr');
    render(<PavonisRun onComplete={() => {}} onCancel={() => {}} />);
    expect(screen.getByText('POINT DE NON-RETOUR')).toBeInTheDocument();
    fireEvent.click(screen.getByText('OUI, ALLONS-Y'));
    expect(screen.getByText('Continuer')).toBeInTheDocument();
  });

  it('PostCreditsStation names the colony in French', () => {
    setLocale('fr');
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(createRealGame()) }
    );
    expect(screen.getByText('Colonie de Delta du Paon')).toBeInTheDocument();
    expect(screen.getByText('Retour à l’écran titre')).toBeInTheDocument();
  });
});
