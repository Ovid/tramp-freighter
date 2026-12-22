import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useT } from '@hooks/useLocale.js';
import { setLocale } from '@i18n/index.js';

function Subtitle() {
  const t = useT();
  return <p>{t('title.subtitle')}</p>;
}

describe('useT', () => {
  it('re-renders in the new language on a switch', () => {
    render(<Subtitle />);
    act(() => setLocale('fr'));
    expect(
      screen.getByText(
        'Un vieux cargo, une lourde dette et un ciel à traverser'
      )
    ).toBeInTheDocument();
  });
});
