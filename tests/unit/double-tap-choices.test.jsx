import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { ConfirmModal } from '../../src/components/Modal.jsx';
import { CargoManifestPanel } from '../../src/features/cargo/CargoManifestPanel.jsx';
import { DangerWarningDialog } from '../../src/features/danger/DangerWarningDialog.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { NarrativeEventPanel } from '../../src/features/narrative/NarrativeEventPanel.jsx';
import { Epilogue } from '../../src/features/endgame/Epilogue.jsx';
import { PavonisRun } from '../../src/features/endgame/PavonisRun.jsx';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog.jsx';
import { Tutorial } from '../../src/features/tutorial/Tutorial.jsx';
import { UpgradesPanel } from '../../src/features/upgrades/UpgradesPanel.jsx';
import { clickAt, createWrapper, doubleTap } from '../react-test-utils.jsx';
import { createRealGame, showNarrative } from '../test-utils.js';

// jsdom has no Element.animate
beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

let game;
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  game = createRealGame({ seed: 'double-tap' });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const show = (panel) => render(panel, { wrapper: createWrapper(game) });

// The second would replace the first before the player has read it
it('buys one rumor', () => {
  game.updateCredits(5000);
  const buy = vi.spyOn(game, 'purchaseRumor');
  // Past the guard that lasts one frame
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((done) => {
    done();
    return 0;
  });
  show(<InfoBrokerPanel onClose={() => {}} />);

  doubleTap(() => screen.getByRole('button', { name: /^Buy Rumor/ }));

  expect(buy).toHaveBeenCalledTimes(1);
});

const story = (choices) => ({
  id: 'test_story',
  category: 'narrative',
  cooldown: null,
  content: { text: ['A story.'], choices },
});

it('makes no choice in a story that the first tap opened', () => {
  const event = showNarrative(
    game,
    story([{ text: 'Go on', effects: null, flags: null, next: null }])
  );
  const onClose = vi.fn();
  show(<NarrativeEventPanel event={event} onClose={onClose} />);

  clickAt(document.body);
  clickAt(screen.getByRole('button', { name: 'Go on' }), { after: 100 });
  expect(onClose).not.toHaveBeenCalled();

  clickAt(screen.getByRole('button', { name: 'Go on' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('makes one choice in a conversation', async () => {
  const choose = vi.spyOn(game, 'selectDialogueChoice');
  show(<DialoguePanel npcId="kim_tau_ceti" onClose={() => {}} />);
  await screen.findByText('Dr. Sarah Kim');

  doubleTap(
    () => document.querySelector('.choices-list button') ?? document.body
  );

  expect(choose).toHaveBeenCalledTimes(1);
});

// A small window can put the confirm button right where the button that asked
// for it was
it.each([
  [
    'a confirm dialog',
    'OK',
    (onConfirm) => (
      <ConfirmModal
        isOpen
        message="Sure?"
        onConfirm={onConfirm}
        onCancel={() => {}}
      />
    ),
  ],
  [
    'the jump warning',
    /Proceed$/,
    (onConfirm) => (
      <DangerWarningDialog
        destinationSystemId={7}
        destinationSystemName="Sirius"
        onProceed={onConfirm}
        onCancel={() => {}}
      />
    ),
  ],
  [
    'naming the ship',
    'Confirm',
    (onConfirm) => <ShipNamingDialog onSubmit={onConfirm} />,
  ],
])('%s takes no second tap', (_name, label, dialog) => {
  const onConfirm = vi.fn();
  show(dialog(onConfirm));
  const confirm = screen.getByRole('button', { name: label });

  clickAt(document.body);
  clickAt(confirm, { after: 100 });
  expect(onConfirm).not.toHaveBeenCalled();

  clickAt(confirm);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it('buys no upgrade for a double-tap on Purchase', () => {
  game.updateCredits(200000);
  const buy = vi.spyOn(game, 'purchaseUpgrade');
  show(<UpgradesPanel onClose={() => {}} />);

  clickAt(screen.getAllByRole('button', { name: 'Purchase' })[0]);
  const confirm = screen.getByRole('button', { name: 'Confirm Purchase' });
  clickAt(confirm, { after: 100 });
  expect(buy).not.toHaveBeenCalled();

  clickAt(confirm);
  expect(buy).toHaveBeenCalledTimes(1);
});

it('jettisons nothing for a double-tap on Jettison', () => {
  game.updateCargo([
    { good: 'grain', qty: 3, buyPrice: 10, buySystem: 0, buyDate: 0 },
  ]);
  show(<CargoManifestPanel onClose={() => {}} />);
  const held = () => game.getShip().cargo.map((s) => s.qty);

  clickAt(screen.getByRole('button', { name: 'Jettison Grain' }));
  const confirm = screen.getByRole('button', { name: 'Confirm jettison' });
  clickAt(confirm, { after: 100 });
  expect(held()).toEqual([3]);

  clickAt(confirm);
  expect(held()).toEqual([2]);
});

it('does not start the Pavonis run for a tap that opened it', () => {
  show(<PavonisRun onComplete={() => {}} onCancel={() => {}} />);
  const [confirm] = screen.getAllByRole('button');

  clickAt(document.body);
  clickAt(confirm, { after: 100 });

  expect(confirm).toBeInTheDocument();
});

it('turns one page of the tutorial', () => {
  game.startTutorial();
  show(
    <Tutorial
      atStation={false}
      viewingSystemId={null}
      stationPanelOpen={false}
    />
  );
  const pageOf = () =>
    Number(screen.getAllByText(/\d+ of \d+/)[0].textContent.match(/\d+/)[0]);
  const next = () => screen.getByRole('button', { name: 'Next step' });

  const start = pageOf();
  doubleTap(next);
  expect(pageOf()).toBe(start + 1);

  clickAt(next());
  expect(pageOf()).toBe(start + 2);
});

it('turns one page of the Pavonis run', () => {
  show(<PavonisRun onComplete={() => {}} onCancel={() => {}} />);
  const page = () => document.querySelector('.jump-text')?.textContent;
  clickAt(screen.getAllByRole('button')[0]);
  const first = page();

  clickAt(screen.getByRole('button'));
  const second = page();
  expect(second).not.toBe(first);

  clickAt(screen.getByRole('button'), { after: 100 });
  expect(page()).toBe(second);
});

it('stays on the stats page for a double-tap on the epilogue', () => {
  show(<Epilogue onCreditsComplete={() => {}} />);

  doubleTap(() => screen.getByRole('button'));

  expect(screen.getByRole('button', { name: /credits/i })).toBeEnabled();
});
