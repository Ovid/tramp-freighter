import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BootFailure } from '@components/BootFailure.jsx';
import { setLocale } from '@i18n/index.js';

/**
 * The boot screen asks the player to report the error, so it shows it, under
 * a label in the player's language.
 */
describe('BootFailure', () => {
  it('labels the raw error in the active language', () => {
    setLocale('fr');
    render(<BootFailure error={new Error('reactor breach')} />);

    // getByText turns the no-break space before the colon into a plain one
    expect(screen.getByText('Erreur :')).toBeInTheDocument();
    expect(screen.getByText('reactor breach')).toBeInTheDocument();
  });

  // App sets the page's lang, and it never mounts when boot fails
  it('marks its text as the active language, and the raw error as English', () => {
    setLocale('fr');
    render(<BootFailure error={new Error('reactor breach')} />);

    expect(screen.getByText('Erreur :').closest('[lang]').lang).toBe('fr');
    expect(screen.getByText('reactor breach').closest('[lang]').lang).toBe(
      'en'
    );
  });
});
