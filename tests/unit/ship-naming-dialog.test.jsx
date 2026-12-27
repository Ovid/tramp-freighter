import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog.jsx';

const FIELDS = ["Captain's name", 'Ship name'];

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

  it.each(FIELDS)(
    'waits for a fresh Enter in %s, not one still held from New Game',
    (name) => {
      const onSubmit = vi.fn();
      render(<ShipNamingDialog onSubmit={onSubmit} />);
      const field = screen.getByRole('textbox', { name });
      fireEvent.keyDown(field, { key: 'Enter', repeat: true });
      expect(onSubmit).not.toHaveBeenCalled();
      fireEvent.keyUp(field, { key: 'Enter' });
      fireEvent.keyDown(field, { key: 'Enter' });
      expect(onSubmit).toHaveBeenCalledOnce();
    }
  );

  // Chinese and Japanese are typed through an input method, where Enter accepts
  // a word. Safari reports that Enter only by its old key code.
  it.each([{ isComposing: true }, { keyCode: 229 }])(
    'does not submit on the Enter that accepts a typed word: %o',
    (init) => {
      const onSubmit = vi.fn();
      render(<ShipNamingDialog onSubmit={onSubmit} />);
      fireEvent.keyDown(screen.getByRole('textbox', { name: 'Ship name' }), {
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
