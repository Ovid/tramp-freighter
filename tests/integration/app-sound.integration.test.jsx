import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';
import { createRealGame } from '../test-utils.js';

const INSPECTION = {
  type: 'inspection',
  encounter: {
    id: 'i',
    type: 'inspection',
    systemId: 0,
    severity: 'routine',
  },
};

const SILENT = {
  click: false,
  jump: false,
  docking: false,
  alert: false,
  background: false,
};

const sourcesAt = (frequency) =>
  FakeAudioContext.instances
    .flatMap((context) => context.sources)
    .filter((source) => source.frequency === frequency);
const docks = () => sourcesAt(95).length;
const undocks = () => sourcesAt(80).length;
// An alert is three calls
const alerts = () => sourcesAt(622).length / 3;

let game;

/**
 * Renders the app and presses Continue. The app is loaded afresh, so its
 * sound module is this test's own and has read this test's settings.
 *
 * @param {object} [options]
 * @param {(saved: object) => void} [options.prepare] - changes the game that
 *   is saved, which starts out docked
 * @param {object} [options.settings] - stored sound settings
 */
async function continueGame({ prepare, settings } = {}) {
  const saved = createRealGame();
  prepare?.(saved);
  saved.saveGame();
  if (settings) {
    localStorage.setItem('trampFreighterSound', JSON.stringify(settings));
  }
  const [
    { default: App },
    { GameProvider },
    { NotificationProvider },
    { GameCoordinator },
    { STAR_DATA },
    { WORMHOLE_DATA },
  ] = await loadWithFakeAudio(() =>
    Promise.all([
      import('@/App.jsx'),
      import('@context/GameContext.jsx'),
      import('@context/NotificationContext.jsx'),
      import('@game/state/game-coordinator.js'),
      import('@game/data/star-data.js'),
      import('@game/data/wormhole-data.js'),
    ])
  );
  game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  render(
    <GameProvider game={game}>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </GameProvider>
  );
  fireEvent.click(await screen.findByText('Continue Game'));
}

describe('sound in the app', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the starmap's boundary reports its failure
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    // Or its delayed save would replace the next test's
    game.flushSave();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // Only a finished game is still docked after Continue
  it.each([
    ['resumes a docked game', (saved) => saved.enterPostCredits(), true],
    ['puts a game saved in dock into orbit', undefined, false],
  ])(
    'plays no docking sound when Continue %s',
    async (_name, prepare, docked) => {
      await continueGame({ prepare });
      expect(game.isDocked()).toBe(docked);
      expect(docks() + undocks()).toBe(0);
      act(() => game.dock());
      expect(docks()).toBe(1);
    }
  );

  it('alerts when Continue returns to an open encounter', async () => {
    await continueGame({
      prepare: (saved) => saved.startEncounter(INSPECTION),
    });
    await screen.findByText('Customs Inspection');
    expect(alerts()).toBe(1);
  });

  it('alerts again for a second encounter opened over the last outcome', async () => {
    await continueGame();
    act(() => game.startEncounter(INSPECTION));
    expect(alerts()).toBe(1);
    fireEvent.click(await screen.findByText('Cooperate'));
    await screen.findByText('Encounter Outcome');
    act(() => game.startEncounter(INSPECTION));
    await screen.findByText('Customs Inspection');
    expect(alerts()).toBe(2);
  });

  // The second row shows that the first could fail
  it.each([
    ['makes no sound when every switch is off', SILENT, 0],
    ['makes one context for clicks alone', { ...SILENT, click: true }, 1],
  ])('%s', async (_name, settings, contexts) => {
    await continueGame({ settings });
    act(() => {
      game.undock();
      game.dock();
      game.startEncounter(INSPECTION);
    });
    fireEvent.click(await screen.findByText('Cooperate'));
    expect(FakeAudioContext.instances).toHaveLength(contexts);
  });
});
