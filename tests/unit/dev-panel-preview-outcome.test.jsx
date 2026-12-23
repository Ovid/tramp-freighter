import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DevPanelPreview } from '../../src/features/dev-admin/DevPanelPreview.jsx';
import { LOCALES, setLocale, translatorFor } from '../../src/i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('Dev Admin outcome preview', () => {
  afterEach(() => {
    cleanup();
    setLocale('en');
  });

  it.each(Object.keys(LOCALES))(
    'shows the text players see in %s',
    (locale) => {
      setLocale(locale);
      render(<DevPanelPreview onClose={() => {}} />, {
        wrapper: createWrapper(createRealGame()),
      });
      fireEvent.click(screen.getByText('Outcome'));
      expect(
        screen.getByText(
          translatorFor(locale)('game.combat.returnFire.success')
        )
      ).toBeTruthy();
    }
  );
});
