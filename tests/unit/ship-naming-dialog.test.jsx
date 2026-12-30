import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { t } from '@i18n/index.js';
import {
  getStations3d,
  setStations3d,
} from '../../src/features/station-3d/station-3d-setting.js';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog.jsx';

const field = (name) => screen.getByRole('textbox', { name });
const SHIP = "Your ship's name";
const nameShip = (value) =>
  fireEvent.change(field(SHIP), { target: { value } });

describe('ShipNamingDialog', () => {
  // Its backdrop only blocks the pointer; Tab must not reach the page behind.
  it('keeps Tab inside the dialog', () => {
    render(
      <>
        <button>Behind</button>
        <ShipNamingDialog onSubmit={vi.fn()} />
      </>
    );
    const dialog = screen.getByRole('dialog');

    screen.getByText('Behind').focus();
    fireEvent.keyDown(document.activeElement, { key: 'Tab' });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  // The one place a new player is told who they are before the tutorial
  it('says why the player is out here, and reads it out on opening', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      `You've hauled cargo for years, and you're tired. All you want is enough credits to retire somewhere quiet. But your ship is old, and you owe Marcus Cole ₡${NEW_GAME_DEFAULTS.STARTING_DEBT.toLocaleString('en')}, with interest ticking.`
    );
  });

  // Enter in the ship's name starts the game, and the mode can't be changed
  it('takes the player to the mode before the names', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    const normal = screen.getByRole('radio', { name: 'Normal' });
    expect(normal).toHaveFocus();
    for (const name of screen.getAllByRole('textbox')) {
      expect(
        normal.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    }
  });

  it('waits for a fresh Enter in the ship field, not one still held', () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    nameShip('Rocinante');
    fireEvent.keyDown(field(SHIP), { key: 'Enter', repeat: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyUp(field(SHIP), { key: 'Enter' });
    fireEvent.keyDown(field(SHIP), { key: 'Enter' });
    expect(onSubmit.mock.calls).toEqual([['Rocinante', '', 'normal']]);
  });

  // The ship can't be renamed later, so nothing may start the game past it
  it("goes on to the ship's name on Enter in the captain's", () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    nameShip('Rocinante');
    const captain = field("Captain's name");
    fireEvent.keyDown(captain, { key: 'Enter', repeat: true });
    expect(field(SHIP)).not.toHaveFocus();
    fireEvent.keyUp(captain, { key: 'Enter' });
    fireEvent.keyDown(captain, { key: 'Enter' });
    expect(field(SHIP)).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  // A name already filled in looks settled, so a player may not try to change it
  it("leaves the ship's name blank, and says what a blank means", () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    expect(field(SHIP)).toHaveValue('');
    expect(field(SHIP)).toHaveAttribute('placeholder', 'Rocinante');
    expect(field(SHIP)).toHaveAccessibleDescription(
      'Optional, up to 18 characters. Leave blank to call it Rocinante.'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onSubmit.mock.calls).toEqual([['Rocinante', '', 'normal']]);
  });

  it('refuses a name that is too long, and never cuts it', () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    const long = 'Serendipity of Space';
    expect(field(SHIP)).not.toHaveAttribute('maxlength');
    nameShip(long);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'That name is 20 characters long. Use 18 or fewer.'
    );
    expect(field(SHIP)).toBeInvalid();
    expect(field(SHIP)).toHaveFocus();
    expect(field(SHIP)).toHaveValue(long);

    nameShip('Serendipity');
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onSubmit.mock.calls).toEqual([['Serendipity', '', 'normal']]);
  });

  it.each(['\u200B', '\u2800', '\u3164', 'A\u202EB'])(
    'refuses hidden characters: %j',
    (hidden) => {
      const onSubmit = vi.fn();
      render(<ShipNamingDialog onSubmit={onSubmit} />);
      nameShip(hidden);
      fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
      expect(onSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole('alert')).toHaveTextContent(
        t('components.captainName.invalid')
      );
    }
  );

  it('is titled for the whole new game, not only the ship', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: 'New Game' })).toBeVisible();
  });

  it('addresses the player neutrally until they choose otherwise', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(screen.getByRole('radio', { name: 'Neutral' })).toBeChecked();
  });

  // Chinese and Japanese are typed through an input method, where Enter accepts
  // a word. Safari reports that Enter only by its old key code.
  it.each([{ isComposing: true }, { keyCode: 229 }])(
    'does not submit on the Enter that accepts a typed word: %o',
    (init) => {
      const onSubmit = vi.fn();
      render(<ShipNamingDialog onSubmit={onSubmit} />);
      nameShip('Rocinante');
      fireEvent.keyDown(field(SHIP), {
        key: 'Enter',
        ...init,
      });
      expect(onSubmit).not.toHaveBeenCalled();
    }
  );

  // A browser scrolls to the field that takes focus, past the story
  it('opens at the top on a small screen, with a field focused', () => {
    const focus = vi
      .spyOn(HTMLInputElement.prototype, 'focus')
      .mockImplementation(function () {
        this.closest('.modal-content').scrollTop = 300;
      });
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(focus).toHaveBeenCalled();
    focus.mockRestore();
    expect(
      screen.getByRole('dialog').querySelector('.modal-content').scrollTop
    ).toBe(0);
  });

  it('offers the experimental 3D stations, off until chosen', () => {
    setStations3d(false);
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    const box = screen.getByRole('checkbox', {
      name: '3D stations (experimental)',
    });
    expect(box).not.toBeChecked();
    fireEvent.click(box);
    expect(box).toBeChecked();
    expect(getStations3d()).toBe(true);
  });
});
