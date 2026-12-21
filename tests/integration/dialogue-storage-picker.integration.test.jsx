import { useEffect } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { npcName } from '../../src/game/utils/npc-text.js';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import {
  NotificationProvider,
  useNotificationContext,
} from '../../src/context/NotificationContext.jsx';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { setLocale, translatorFor } from '../../src/i18n/index.js';

const NPC_ID = 'rodriguez_procyon';
// The dialogue panel is a dialog too, so the picker is found by its title
const PICKER = { name: /^(Store cargo with|Retrieve cargo from) / };
const NPC_NAME = npcName(NPC_ID);

describe('DialoguePanel cargo storage picker', () => {
  let game;
  let npcState;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    placeAtNPC(game, NPC_ID);
    npcState = game.npcManager.ensureNPCState(NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.FRIENDLY_MIN;
    npcState.lastFavorDay = null;
    npcState.storedCargo = [];
    game.updateCargo([{ good: 'grain', qty: 5, buyPrice: 10 }]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderPanel = () =>
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <DialoguePanel npcId={NPC_ID} onClose={vi.fn()} />
        </NotificationProvider>
      </GameProvider>
    );

  const openStorePicker = async () => {
    renderPanel();
    fireEvent.click(
      await screen.findByText('Can you store some cargo for me?')
    );
    fireEvent.click(await screen.findByText('That would be a huge help.'));
    return screen.findByRole('dialog', {
      name: `Store cargo with ${NPC_NAME}`,
    });
  };

  it('opens the picker in a named dialog without advancing', async () => {
    const repBefore = npcState.rep;
    expect(await openStorePicker()).toBeInTheDocument();
    expect(game.getDialogueState().currentNodeId).toBe('request_storage');
    expect(npcState.rep).toBe(repBefore);
  });
  it('Cancel stays on the same node and grants nothing', async () => {
    await openStorePicker();
    const repBefore = npcState.rep;
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', PICKER)).not.toBeInTheDocument()
    );
    expect(game.getDialogueState().currentNodeId).toBe('request_storage');
    expect(npcState.rep).toBe(repBefore);
    expect(npcState.lastFavorDay).toBeNull();
  });
  it('Confirm stores, shows the message, then advances with repGain', async () => {
    await openStorePicker();
    const repBefore = npcState.rep;
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Store one more Grain bought at 10 credits',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Store 1 unit' }));

    expect(
      await screen.findByText(`Stored 1 unit with ${NPC_NAME}`, {
        exact: false,
      })
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('dialog', PICKER)).not.toBeInTheDocument()
    );
    expect(game.getDialogueState().currentNodeId).toBe('greeting');
    expect(npcState.rep).toBe(repBefore + 2);
    expect(npcState.storedCargo).toEqual([
      { good: 'grain', qty: 1, buyPrice: 10 },
    ]);
  });
  it('a failure keeps the modal open and shows the message', async () => {
    await openStorePicker();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Store one more Grain bought at 10 credits',
      })
    );
    // The favor gets used up while the picker is open
    npcState.lastFavorDay = game.getState().player.daysElapsed;
    fireEvent.click(screen.getByRole('button', { name: 'Store 1 unit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Favor used recently/
    );
    expect(screen.getByRole('dialog', PICKER)).toBeInTheDocument();
    expect(game.getDialogueState().currentNodeId).toBe('request_storage');
  });
  it('retrieving shows the retrieve message', async () => {
    npcState.storedCargo = [{ good: 'ore', qty: 3, buyPrice: 20 }];
    renderPanel();
    fireEvent.click(
      await screen.findByText('I want to retrieve my stored cargo.')
    );
    fireEvent.click(await screen.findByText('Let me choose what to take.'));
    await screen.findByRole('dialog', {
      name: `Retrieve cargo from ${NPC_NAME}`,
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retrieve as many Ore bought at 20 credits as fit',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retrieve 3 units' }));

    expect(
      await screen.findByText(`Retrieved 3 units from ${NPC_NAME}`, {
        exact: false,
      })
    ).toBeInTheDocument();
    expect(npcState.storedCargo).toEqual([]);
  });
  it('a failure without a message still shows an error', async () => {
    await openStorePicker();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(game, 'selectDialogueChoice').mockImplementation(() => {
      throw new Error('boom');
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Store one more Grain bought at 10 credits',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Store 1 unit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.'
    );
    expect(screen.getByRole('dialog', PICKER)).toBeInTheDocument();
  });
  it('that error follows a language switch', async () => {
    await openStorePicker();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(game, 'selectDialogueChoice').mockImplementation(() => {
      throw new Error('boom');
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Store one more Grain bought at 10 credits',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Store 1 unit' }));
    await screen.findByRole('alert');
    act(() => setLocale('fr'));

    try {
      expect(screen.getByRole('alert').textContent).toBe(
        translatorFor('fr')('app.dialogue.pickerFailed')
      );
    } finally {
      act(() => setLocale('en'));
    }
  });
  it('closes the picker when the dialogue switches to another NPC', async () => {
    const { rerender } = renderPanel();
    fireEvent.click(
      await screen.findByText('Can you store some cargo for me?')
    );
    fireEvent.click(await screen.findByText('That would be a huge help.'));
    await screen.findByRole('dialog', PICKER);

    rerender(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <DialoguePanel npcId="kim_tau_ceti" onClose={vi.fn()} />
        </NotificationProvider>
      </GameProvider>
    );

    await waitFor(() =>
      expect(game.getDialogueState().currentNpcId).toBe('kim_tau_ceti')
    );
    expect(screen.queryByRole('dialog', PICKER)).not.toBeInTheDocument();
  });
  it('Escape closes the picker and keeps the dialogue on the same node', async () => {
    await openStorePicker();
    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() =>
      expect(screen.queryByRole('dialog', PICKER)).not.toBeInTheDocument()
    );
    expect(game.getDialogueState().currentNodeId).toBe('request_storage');
    expect(screen.getByText('That would be a huge help.')).toBeInTheDocument();
  });
  it('a parent re-render with a new onClose does not restart the dialogue', async () => {
    // Mirrors App: it reads the notification context and passes an inline
    // onClose, so every toast re-renders it with a new function
    let notificationCtx;
    function NotificationReadingParent() {
      const ctx = useNotificationContext();
      useEffect(() => {
        notificationCtx = ctx;
      });
      return <DialoguePanel npcId={NPC_ID} onClose={() => {}} />;
    }
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationReadingParent />
        </NotificationProvider>
      </GameProvider>
    );
    fireEvent.click(
      await screen.findByText('Can you store some cargo for me?')
    );
    fireEvent.click(await screen.findByText('That would be a huge help.'));
    await screen.findByRole('dialog', PICKER);

    await act(async () => {
      notificationCtx.showSuccess('Unrelated toast');
    });

    expect(screen.getByRole('dialog', PICKER)).toBeInTheDocument();
    expect(game.getDialogueState().currentNodeId).toBe('request_storage');
  });
});
