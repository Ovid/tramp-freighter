import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LOCALES, setCaptainName, setLocale, t } from '@i18n/index.js';

import { CaptainFormSelect } from '@components/CaptainFormSelect.jsx';
import { CameraControls } from '@features/navigation/CameraControls.jsx';
import { ShipNamingDialog } from '@features/title-screen/ShipNamingDialog.jsx';
import { TitleScreen } from '@features/title-screen/TitleScreen.jsx';

import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const FIELD = { name: "Captain's name" };

afterEach(() => {
  cleanup();
  setLocale('en');
  setCaptainName('');
});

describe('naming the captain with the ship', () => {
  const open = () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    fireEvent.change(
      screen.getByRole('textbox', { name: "Your ship's name" }),
      {
        // Not the default, which a ship's name lost on the way would become
        target: { value: 'Persephone' },
      }
    );
    return onSubmit;
  };
  const confirm = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

  it('is optional, and says what a blank means and how long a name can be', () => {
    const onSubmit = open();
    const field = screen.getByRole('textbox', FIELD);
    expect(field).not.toBeRequired();
    expect(field).toHaveAccessibleDescription(
      'Optional, up to 12 characters. Leave blank to be addressed as Captain.'
    );
    confirm();
    expect(onSubmit).toHaveBeenCalledWith(expect.any(String), '', 'normal');
  });

  it('hands over the name beside the ship’s', () => {
    const onSubmit = open();
    fireEvent.change(screen.getByRole('textbox', FIELD), {
      target: { value: ' Reyes ' },
    });
    confirm();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.any(String),
      'Reyes',
      'normal'
    );
  });

  it('says what is wrong, on the field, and keeps what was typed', () => {
    const onSubmit = open();
    const field = screen.getByRole('textbox', FIELD);
    fireEvent.change(field, { target: { value: 'Bartholomew-Jo' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'That name is 14 characters long. Use 12 or fewer.'
    );
    expect(field).toBeInvalid();
    expect(field).toHaveFocus();
    expect(field).toHaveValue('Bartholomew-Jo');
    expect(field).toHaveAccessibleDescription(/14 characters long/);

    fireEvent.change(field, { target: { value: 'Bart' } });
    expect(screen.queryByRole('alert')).toBeNull();
    confirm();
    expect(onSubmit).toHaveBeenCalledWith('Persephone', 'Bart', 'normal');
  });

  // In a short window the message was drawn behind the Confirm bar
  it('scrolls each refusal into view', () => {
    const scrolled = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
      scrolled.push(this.getAttribute('role'));
    };
    try {
      open();
      fireEvent.change(screen.getByRole('textbox', FIELD), {
        target: { value: 'Bartholomew-Jo' },
      });
      confirm();
      confirm();
      expect(scrolled).toEqual(['alert', 'alert']);
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('leaves Enter to the input method while it is composing', () => {
    open();
    const field = screen.getByRole('textbox', FIELD);
    field.focus();
    fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    expect(field).toHaveFocus();
  });
});

describe.each([
  ['the desktop menu', false, 'Toggle settings'],
  ['the phone menu', true, 'Settings'],
])('renaming in %s', (_, mobile, toggle) => {
  const open = () => {
    const game = createRealGame();
    game.updateCaptainName('Reyes');
    render(<CameraControls />, {
      wrapper: createWrapper(game, {
        starmap: noopStarmap,
        isMobile: mobile,
      }),
    });
    fireEvent.click(screen.getByLabelText(toggle));
    return { game, field: screen.getByRole('textbox', FIELD) };
  };

  it('shows the name, saves a new one, and says so', () => {
    const { game, field } = open();
    expect(field).toHaveValue('Reyes');
    fireEvent.change(field, { target: { value: 'Okoro' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save name' }));
    expect(game.getPlayer().captainName).toBe('Okoro');
    expect(screen.getByRole('status')).toHaveTextContent('Name saved.');
  });

  it('saves on Enter, and a blank clears the name', () => {
    const { game, field } = open();
    fireEvent.change(field, { target: { value: '' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(game.getPlayer().captainName).toBe('');
    expect(field).toHaveAttribute('placeholder', 'Captain');
  });

  // An input method takes Escape to cancel one word, not the whole menu
  it.each([{ isComposing: true }, { keyCode: 229 }])(
    'stays open on the Escape that cancels a word being composed: %o',
    (init) => {
      const { field } = open();
      fireEvent.change(field, { target: { value: 'Oko' } });
      fireEvent.keyDown(field, { key: 'Escape', ...init });
      expect(screen.getByRole('textbox', FIELD)).toHaveValue('Oko');
      fireEvent.keyDown(field, { key: 'Escape' });
      expect(screen.queryByRole('textbox', FIELD)).toBeNull();
    }
  );

  it('explains a refusal in the language it switches to', () => {
    const { game, field } = open();
    fireEvent.change(field, { target: { value: 'A'.repeat(13) } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(game.getPlayer().captainName).toBe('Reyes');
    expect(screen.getByRole('alert')).toHaveTextContent('13 characters');
    act(() => setLocale('es'));
    expect(screen.getByRole('alert')).toHaveTextContent(
      t('components.captainName.tooLong', { count: 13, max: 12 })
    );
  });
});

describe('choosing a form of address', () => {
  const group = () => screen.queryByRole('radiogroup');

  it.each(Object.keys(LOCALES))('is offered in %s', async (lang) => {
    render(<CaptainFormSelect />);
    await act(async () => setLocale(lang));
    const names = within(group())
      .getAllByRole('radio')
      .map((radio) => radio.closest('label').textContent);
    expect(new Set(names).size).toBe(3);
  });

  it('is offered with the name of a new captain, not on the title screen', () => {
    const { unmount } = render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(group()).toBeNull();
    unmount();
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(group()).toBeInTheDocument();
  });

  it.each([
    [false, 'Toggle settings'],
    [true, 'Settings'],
  ])('is offered in settings (phone: %s)', (isMobile, toggle) => {
    render(<CameraControls />, {
      wrapper: createWrapper(createRealGame(), {
        starmap: noopStarmap,
        isMobile,
      }),
    });
    fireEvent.click(screen.getByLabelText(toggle));
    expect(screen.getAllByRole('radiogroup')).toHaveLength(1);
  });

  it('puts neutral first, and chosen', () => {
    render(<CaptainFormSelect />);
    act(() => setLocale('es'));
    expect(group()).toHaveAccessibleName(t('components.captainForm.label'));
    expect(group()).toHaveAccessibleDescription(
      t('components.captainForm.hint')
    );
    const [neutral, masculine, feminine] =
      within(group()).getAllByRole('radio');
    expect(neutral).toBeChecked();
    expect(masculine).not.toBeChecked();
    expect(feminine).toHaveAccessibleName(t('components.captainForm.feminine'));
  });

  it('applies at once, and stays with its language', () => {
    render(<CaptainFormSelect />);
    act(() => setLocale('es'));
    fireEvent.click(within(group()).getAllByRole('radio')[2]);
    expect(within(group()).getAllByRole('radio')[2]).toBeChecked();
    expect(t('common.captain')).toBe('Capitana');
    act(() => setLocale('fr'));
    expect(within(group()).getAllByRole('radio')[0]).toBeChecked();
    act(() => setLocale('es'));
    expect(within(group()).getAllByRole('radio')[2]).toBeChecked();
    fireEvent.click(within(group()).getAllByRole('radio')[0]);
    expect(t('common.captain')).toBe('Comandante');
  });
});
