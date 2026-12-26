import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';

import { firstClickOnly } from '../../src/components/first-click.js';
import { CustomSelect } from '../../src/components/CustomSelect.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { FinancePanel } from '../../src/features/finance/FinancePanel.jsx';
import { NarrativeEventPanel } from '../../src/features/narrative/NarrativeEventPanel.jsx';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { clickAt, createWrapper } from '../react-test-utils.jsx';
import { createRealGame, showNarrative } from '../test-utils.js';

const button = (name) => screen.getByRole('button', { name });
const QUICK = { after: 100 };

// jsdom lays nothing out, so every element would be at 0,0 with no size
const placeAt = (element, left, right) => {
  element.getBoundingClientRect = () => new DOMRect(left, 0, right - left, 20);
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('a quick second click that lands on another button', () => {
  // Shows `after` once `first` has been pressed, with or without `first`
  function Swap({ keepFirst = false, children }) {
    const [pressed, setPressed] = useState(false);
    return (
      <>
        {(keepFirst || !pressed) && (
          <button key="first" onClick={() => setPressed(true)}>
            First
          </button>
        )}
        {pressed && children}
      </>
    );
  }

  it('does nothing when the first button has gone', () => {
    const act = vi.fn();
    render(
      <Swap>
        <button onClick={act}>Second</button>
      </Swap>
    );

    clickAt(button('First'));
    clickAt(button('Second'), QUICK);
    expect(act).not.toHaveBeenCalled();

    clickAt(button('Second'));
    expect(act).toHaveBeenCalledTimes(1);
  });

  it('does not follow a link or send a form', () => {
    const submit = vi.fn((e) => e.preventDefault());
    render(
      <Swap>
        <form onSubmit={submit}>
          <button>Send</button>
        </form>
      </Swap>
    );

    clickAt(button('First'));
    clickAt(button('Send'), QUICK);

    expect(submit).not.toHaveBeenCalled();
  });

  it('does nothing when the button covers the first', () => {
    const act = vi.fn();
    render(
      <Swap keepFirst>
        <button onClick={act}>Cover</button>
      </Swap>
    );
    placeAt(button('First'), 0, 50);

    clickAt(button('First'), { x: 10 });
    clickAt(button('Cover'), { ...QUICK, x: 12 });

    expect(act).not.toHaveBeenCalled();
  });

  it('does nothing when the first button has moved', () => {
    const act = vi.fn();
    render(
      <>
        <button>First</button>
        <button onClick={act}>Second</button>
      </>
    );
    placeAt(button('First'), 0, 20);
    clickAt(button('First'), { x: 10 });
    placeAt(button('First'), 100, 120);

    clickAt(button('Second'), { ...QUICK, x: 25 });

    expect(act).not.toHaveBeenCalled();
  });

  it('does nothing when the first click closed what it landed on', () => {
    const act = vi.fn();
    function Backdrop() {
      const [open, setOpen] = useState(true);
      return (
        <>
          {open && (
            <div
              data-testid="backdrop"
              role="presentation"
              onClick={() => setOpen(false)}
            />
          )}
          <button onClick={act}>Under</button>
        </>
      );
    }
    render(<Backdrop />);

    clickAt(screen.getByTestId('backdrop'));
    clickAt(button('Under'), QUICK);

    expect(act).not.toHaveBeenCalled();
  });
});

describe('quick clicks that are meant', () => {
  it('press one button again and again, even as it moves', () => {
    const act = vi.fn();
    render(<button onClick={act}>More</button>);

    clickAt(button('More'));
    placeAt(button('More'), 0, 20);
    clickAt(button('More'), QUICK);
    clickAt(button('More'), QUICK);

    expect(act).toHaveBeenCalledTimes(3);
  });

  it('go back and forth between neighbors that stay where they are', () => {
    render(
      <>
        <button onClick={() => presses.push('less')}>Less</button>
        <button onClick={() => presses.push('more')}>More</button>
      </>
    );
    placeAt(button('Less'), 0, 20);
    placeAt(button('More'), 20, 40);

    clickAt(button('Less'), { x: 15 });
    clickAt(button('More'), { ...QUICK, x: 25 });
    clickAt(button('More'), { ...QUICK, x: 25 });
    clickAt(button('Less'), { ...QUICK, x: 15 });

    expect(presses).toEqual(['less', 'more', 'more', 'less']);
  });

  it('go to a neighbor when the first shrinks back as the pointer leaves', () => {
    const act = vi.fn();
    render(
      <>
        <button>First</button>
        <button onClick={act}>Second</button>
      </>
    );
    placeAt(button('First'), 0, 22);
    clickAt(button('First'), { x: 15 });
    placeAt(button('First'), 1, 21);

    clickAt(button('Second'), { ...QUICK, x: 30 });

    expect(act).toHaveBeenCalledTimes(1);
  });

  it('press a button after just missing it', () => {
    const act = vi.fn();
    render(
      <div data-testid="around">
        <button onClick={act}>Small</button>
      </div>
    );

    clickAt(screen.getByTestId('around'));
    clickAt(button('Small'), QUICK);

    expect(act).toHaveBeenCalledTimes(1);
  });

  // The map fills the screen behind every button
  function Map({ opens }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <canvas data-testid="map" onClick={() => opens && setOpen(true)} />
        <button onClick={() => presses.push('there')}>There</button>
        {open && <button onClick={() => presses.push('new')}>New</button>}
      </>
    );
  }
  let presses;
  beforeEach(() => {
    presses = [];
  });

  it('press a button over the map after missing it', () => {
    render(<Map />);
    clickAt(screen.getByTestId('map'));
    clickAt(button('There'), QUICK);
    expect(presses).toEqual(['there']);
  });

  it('but not one that a click on the map opened', () => {
    render(<Map opens />);
    clickAt(screen.getByTestId('map'));
    clickAt(button('New'), QUICK);
    expect(presses).toEqual([]);
  });

  it('reach the map just after one on text over it', () => {
    const select = vi.fn();
    render(
      <>
        <p>Credits</p>
        <canvas data-testid="map" onClick={select} />
      </>
    );

    clickAt(screen.getByText('Credits'));
    for (let i = 0; i < 3; i++) clickAt(screen.getByTestId('map'), QUICK);

    expect(select).toHaveBeenCalledTimes(3);
  });

  // The browser follows a click on a label with one of its own on the checkbox
  it('switch a checkbox by its label', () => {
    render(
      <label>
        <span>Sound</span>
        <input type="checkbox" />
      </label>
    );
    const checkbox = screen.getByRole('checkbox');

    clickAt(screen.getByText('Sound'));
    expect(checkbox.checked).toBe(true);

    // That click can carry a pointer's count, and must count as the same press
    clickAt(checkbox, { after: 0 });
    expect(checkbox.checked).toBe(false);
  });

  it('come from the keyboard', () => {
    const act = vi.fn();
    render(
      <Fresh>
        <button onClick={act}>Second</button>
      </Fresh>
    );
    clickAt(button('First'));
    fireEvent.click(button('Second'), { detail: 0 });

    expect(act).toHaveBeenCalledTimes(1);
  });

  function Fresh({ children }) {
    const [pressed, setPressed] = useState(false);
    return pressed ? (
      children
    ) : (
      <button key="first" onClick={() => setPressed(true)}>
        First
      </button>
    );
  }
});

describe('borrowing and paying', () => {
  let game;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'finance' });
    game.updateCredits(5000);
    render(<FinancePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
  });

  it.each([
    ['Borrow', /^Borrow/],
    ['Pay', /^Pay ₡/],
  ])('%s acts once for a double-click', (_name, label) => {
    const press = () => screen.getAllByRole('button', { name: label })[0];
    const { debt } = game.getPlayer();
    const amount = Number(press().textContent.replace(/\(.*|\D/g, ''));

    clickAt(press());
    const after = game.getPlayer().debt;
    expect(Math.abs(after - debt)).toBe(amount);
    clickAt(press(), QUICK);

    expect(game.getPlayer().debt).toBe(after);
  });
});

// The first press after a miss starts a run of its own, for the buttons with a
// guard as well
describe('a near miss', () => {
  let game;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'near-miss' });
    game.updateCredits(5000);
  });
  const show = (panel) => render(panel, { wrapper: createWrapper(game) });

  it('leaves every quick press of Buy 1 working', () => {
    show(<TradePanel onClose={() => {}} />);
    const buy = () => screen.getAllByRole('button', { name: /^Buy 1\b/ })[0];
    const held = () => game.getShip().cargo.reduce((n, s) => n + s.qty, 0);
    const before = held();

    clickAt(document.body);
    clickAt(buy(), QUICK);
    clickAt(buy(), QUICK);

    expect(held()).toBe(before + 2);
  });

  it('leaves Pay paying once for a double-click', () => {
    const pay = vi.spyOn(game, 'makeDebtPayment');
    show(<FinancePanel onClose={() => {}} />);
    const press = () => screen.getAllByRole('button', { name: /^Pay ₡/ })[0];

    clickAt(document.body);
    clickAt(press(), QUICK);
    clickAt(press(), QUICK);

    expect(pay).toHaveBeenCalledTimes(1);
  });

  it('between two presses of Pay leaves it paying once', () => {
    const pay = vi.spyOn(game, 'makeDebtPayment');
    show(<FinancePanel onClose={() => {}} />);
    const press = () => screen.getAllByRole('button', { name: /^Pay ₡/ })[0];
    placeAt(press(), 0, 150);

    clickAt(press(), { x: 145 });
    clickAt(document.body, { ...QUICK, x: 155 });
    clickAt(press(), { ...QUICK, x: 145 });

    expect(pay).toHaveBeenCalledTimes(1);
  });
});

// The first press on the neighbor may be the end of a sloppy double-tap, but the
// ones after it are not
describe('moving quickly to a neighboring button with a guard', () => {
  let game;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'neighbor' });
    game.updateCredits(50000);
  });
  const show = (panel) => render(panel, { wrapper: createWrapper(game) });
  const nth = (name, i = 0) => screen.getAllByRole('button', { name })[i];

  it('loses only the first press of Buy 1', () => {
    game.updateCargo([]);
    show(<TradePanel onClose={() => {}} />);
    placeAt(nth(/^Buy 10\b/), 68, 145);
    placeAt(nth(/^Buy 1$/), 0, 60);

    clickAt(nth(/^Buy 10\b/), { x: 75 });
    for (let i = 0; i < 5; i++) clickAt(nth(/^Buy 1$/), { ...QUICK, x: 50 });

    expect(game.getShip().cargo.reduce((n, s) => n + s.qty, 0)).toBe(14);
  });

  it('pays once with the neighbor of Pay, however often it is pressed', () => {
    game.state.player.debt = 20000;
    const pay = vi.spyOn(game, 'makeDebtPayment');
    show(<FinancePanel onClose={() => {}} />);
    placeAt(nth(/^Pay ₡/), 0, 150);
    placeAt(nth(/^Pay ₡/, 1), 160, 310);

    clickAt(nth(/^Pay ₡/), { x: 145 });
    for (let i = 0; i < 3; i++) {
      clickAt(nth(/^Pay ₡/, 1), { ...QUICK, x: 165 });
    }

    expect(pay).toHaveBeenCalledTimes(2);
  });

  it('does not pay everything for a double-tap that slips from Pay', () => {
    const pay = vi.spyOn(game, 'makeDebtPayment');
    show(<FinancePanel onClose={() => {}} />);
    placeAt(nth(/^Pay ₡/), 0, 150);
    placeAt(nth(/^Pay All/), 160, 310);

    clickAt(nth(/^Pay ₡/), { x: 145 });
    clickAt(nth(/^Pay All/), { ...QUICK, x: 165 });

    expect(pay).toHaveBeenCalledTimes(1);
  });

  // React gives the next stack the buttons of the one that sold out
  it.each([
    ['Sell All to Sell 1', 3, /^Sell All/, /^Sell 1$/, 2],
    ['Sell 1 to Sell All', 1, /^Sell 1$/, /^Sell All/, undefined],
  ])(
    'sells none of the next stack for quick clicks that slip from %s',
    (_name, qty, from, to, leftAfterPause) => {
      const stack = (good, units) => ({
        good,
        qty: units,
        buyPrice: 10,
        buySystem: 34,
        buyDate: 0,
      });
      game.updateCargo([stack('grain', qty), stack('ore', 3)]);
      show(<TradePanel onClose={() => {}} />);
      placeAt(nth(from), 0, 60);
      placeAt(nth(to), 68, 140);

      clickAt(nth(from), { x: 58 });
      for (let i = 0; i < 3; i++) clickAt(nth(to), { ...QUICK, x: 70 });
      expect(game.getShip().cargo.map((s) => s.qty)).toEqual([3]);

      clickAt(nth(to), { x: 70 });
      expect(game.getShip().cargo[0]?.qty).toBe(leftAfterPause);
    }
  );

  it('picks no reply that the first click brought up', () => {
    const LIU = 'liu_wolf359';
    game.state.player.currentSystem = 5;
    show(<DialoguePanel npcId={LIU} onClose={() => {}} />);
    act(() => game.startDialogue(LIU, 'gambling_talk'));
    const choices = () =>
      screen.getAllByRole('button').filter((b) => b.textContent !== '×');
    placeAt(choices()[0], 0, 60);
    placeAt(choices()[1], 68, 140);

    clickAt(choices()[1], { x: 70 });
    for (let i = 0; i < 3; i++) clickAt(choices()[0], { ...QUICK, x: 58 });
    expect(game.getDialogueState().currentNodeId).toBe('odds_discussion');

    clickAt(choices()[0], { x: 58 });
    expect(game.getDialogueState().currentNodeId).toBe('greeting');
  });

  it('makes no story choice that the first click brought up', () => {
    const choice = (text, next = null) => ({
      text,
      effects: null,
      flags: null,
      next,
    });
    const story = (id, choices) => ({
      id,
      category: 'narrative',
      cooldown: null,
      content: { text: [id], choices },
    });
    game.eventEngineManager.registerEvent(
      story('step_two', [choice('Stay'), choice('Leave')])
    );
    const event = showNarrative(
      game,
      story('step_one', [choice('Listen', 'step_two'), choice('Refuse')])
    );
    const onClose = vi.fn();
    show(<NarrativeEventPanel event={event} onClose={onClose} />);
    placeAt(button('Listen'), 0, 60);
    placeAt(button('Refuse'), 68, 140);

    clickAt(button('Listen'), { x: 58 });
    for (let i = 0; i < 3; i++) clickAt(button('Leave'), { ...QUICK, x: 70 });
    expect(onClose).not.toHaveBeenCalled();

    clickAt(button('Leave'), { x: 70 });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// The run opened the dialog, so its text is no harmless miss
it('three quick clicks across a dialog that the first opened confirm nothing', () => {
  const confirm = vi.fn();
  function Opener() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Purchase</button>
        {open && (
          <>
            <p>Sure?</p>
            <button onClick={firstClickOnly(confirm)}>Confirm</button>
          </>
        )}
      </>
    );
  }
  render(<Opener />);
  placeAt(button('Purchase'), 0, 10);

  clickAt(button('Purchase'), { x: 5 });
  clickAt(screen.getByText('Sure?'), { ...QUICK, x: 15 });
  clickAt(button('Confirm'), { ...QUICK, x: 25 });
  clickAt(button('Confirm'), { ...QUICK, x: 25 });
  expect(confirm).not.toHaveBeenCalled();

  clickAt(button('Confirm'), { x: 25 });
  expect(confirm).toHaveBeenCalledTimes(1);
});

describe('a held Enter', () => {
  // A browser presses the focused button for each Enter it is not stopped from
  // handling, repeats included
  const enter = (options) => {
    const { activeElement } = document;
    if (fireEvent.keyDown(activeElement, { key: 'Enter', ...options })) {
      fireEvent.click(activeElement, { detail: 0 });
    }
  };

  it('presses a button once, and a fresh press works again', () => {
    const act = vi.fn();
    render(<button onClick={act}>Pay</button>);
    button('Pay').focus();

    enter();
    enter({ repeat: true });
    enter({ repeat: true });
    expect(act).toHaveBeenCalledTimes(1);

    fireEvent.keyUp(button('Pay'), { key: 'Enter' });
    enter();
    expect(act).toHaveBeenCalledTimes(2);
  });

  it('opens a dropdown without picking from it', () => {
    const onChange = vi.fn();
    render(
      <CustomSelect
        value="a"
        onChange={onChange}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />
    );
    const trigger = screen.getByRole('combobox');
    trigger.focus();

    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.keyDown(trigger, { key: 'Enter', repeat: true });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('leaves other held keys alone', () => {
    const onKeyDown = vi.fn();
    render(<input onKeyDown={onKeyDown} />);
    const field = screen.getByRole('textbox');
    for (const key of ['a', ' ', 'ArrowLeft', 'Backspace']) {
      expect(fireEvent.keyDown(field, { key, repeat: true })).toBe(true);
    }
    expect(onKeyDown).toHaveBeenCalledTimes(4);
  });
});
