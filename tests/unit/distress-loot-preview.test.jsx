import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';
import { DISTRESS_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

describe('Distress call loot preview', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('names the parts looting gives, not random goods', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <GameProvider game={createRealGame()}>
        <DistressCallPanel
          distressCall={{ description: 'Help!', type: 'civilian_distress' }}
          onChoice={() => {}}
        />
      </GameProvider>
    );

    expect(screen.queryByText('Random goods')).toBeNull();
    expect(
      screen.getByText(`${DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY} parts`)
    ).toBeInTheDocument();
  });
});
