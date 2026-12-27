import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog.jsx';

const field = (name) => screen.getByRole('textbox', { name });
const nameShip = (value) =>
  fireEvent.change(field('Ship name'), { target: { value } });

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
    expect(screen.getByText('What will you call her?')).toBeInTheDocument();
  });

  it('focuses its first field, which is in sight on a small screen', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    expect(screen.getAllByRole('textbox')[0]).toHaveFocus();
  });

  it('waits for a fresh Enter in the ship field, not one still held', () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    nameShip('Rocinante');
    fireEvent.keyDown(field('Ship name'), { key: 'Enter', repeat: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyUp(field('Ship name'), { key: 'Enter' });
    fireEvent.keyDown(field('Ship name'), { key: 'Enter' });
    expect(onSubmit.mock.calls).toEqual([['Rocinante', '']]);
  });

  // The ship can't be renamed later, so nothing may start the game past it
  it("goes on to the ship's name on Enter in the captain's", () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    nameShip('Rocinante');
    const captain = field("Captain's name");
    fireEvent.keyDown(captain, { key: 'Enter', repeat: true });
    expect(field('Ship name')).not.toHaveFocus();
    fireEvent.keyUp(captain, { key: 'Enter' });
    fireEvent.keyDown(captain, { key: 'Enter' });
    expect(field('Ship name')).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('says that the ship needs a name, until it gets one', () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    const confirm = () =>
      fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(field('Ship name')).toBeValid();
    confirm();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your ship needs a name. Type one, or pick a suggestion.'
    );
    expect(field('Ship name')).toBeInvalid();
    expect(field('Ship name')).toHaveFocus();
    expect(field('Ship name')).toHaveAccessibleDescription(/needs a name/);

    nameShip('R');
    expect(screen.queryByRole('alert')).toBeNull();

    nameShip(' ');
    confirm();
    fireEvent.click(screen.getByRole('button', { name: 'Serendipity' }));
    expect(screen.queryByRole('alert')).toBeNull();
    confirm();
    expect(onSubmit.mock.calls).toEqual([['Serendipity', '']]);
  });

  // Chinese and Japanese are typed through an input method, where Enter accepts
  // a word. Safari reports that Enter only by its old key code.
  it.each([{ isComposing: true }, { keyCode: 229 }])(
    'does not submit on the Enter that accepts a typed word: %o',
    (init) => {
      const onSubmit = vi.fn();
      render(<ShipNamingDialog onSubmit={onSubmit} />);
      nameShip('Rocinante');
      fireEvent.keyDown(field('Ship name'), {
        key: 'Enter',
        ...init,
      });
      expect(onSubmit).not.toHaveBeenCalled();
    }
  );

  // A browser scrolls to the field that takes focus, past the story
  it('opens at the top on a small screen, with the name field focused', () => {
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
});
