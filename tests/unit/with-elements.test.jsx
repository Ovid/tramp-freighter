import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { setLocale, translatorFor } from '@i18n/index.js';
import { withElements } from '@i18n/with-elements.jsx';

describe('withElements', () => {
  it('puts each element where the message places its parameter', () => {
    const t = translatorFor('en');
    render(
      <p>
        {withElements(t, 'danger.combat.fleeFailedDamage', {
          damage: <strong>-20%</strong>,
        })}
      </p>
    );
    expect(screen.getByText('-20%').tagName).toBe('STRONG');
    expect(screen.getByText(/^Hull took/).textContent).toMatch(
      /^Hull took -20% damage during the failed escape attempt/
    );
  });

  it('follows the order of the French sentence', () => {
    setLocale('fr');
    const t = translatorFor('fr');
    render(
      <p>
        {withElements(t, 'repair.panel.npcDiscount', {
          npc: <strong>Wei</strong>,
          percent: <strong>15 %</strong>,
        })}
      </p>
    );
    expect(screen.getByText(/vous accorde une remise de/).textContent).toBe(
      'Wei vous accorde une remise de 15 % sur les réparations.'
    );
  });
});
