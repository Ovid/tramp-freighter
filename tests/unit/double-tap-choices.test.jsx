import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { NarrativeEventPanel } from '../../src/features/narrative/NarrativeEventPanel.jsx';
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
