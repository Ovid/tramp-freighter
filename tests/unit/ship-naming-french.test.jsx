import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShipNamingDialog } from '@features/title-screen/ShipNamingDialog.jsx';
import { setLocale } from '@i18n/index.js';

describe('Ship naming in French', () => {
  afterEach(() => {
    cleanup();
    act(() => setLocale('en'));
  });

  it('suggests French names, and a pick fills the field', () => {
    act(() => setLocale('fr'));
    render(<ShipNamingDialog onSubmit={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Coup de chance' }));

    expect(
      screen.getByRole('textbox', { name: 'Nom du vaisseau' })
    ).toHaveValue('Coup de chance');
    expect(screen.queryByText('Lucky Break')).not.toBeInTheDocument();
  });
});
