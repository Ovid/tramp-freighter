import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { InstructionsModal } from '@features/instructions/InstructionsModal.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { MARCUS_COLE_DIALOGUE } from '@game/data/dialogue-trees.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { t } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, createTestGame } from '../test-utils.js';

// "Mission" reads like a game-UI term and breaks the fourth wall; in the
// fiction a freighter captain takes paying jobs off a dockside board
describe('Jobs, not missions, in player-facing text', () => {
  afterEach(() => {
    cleanup();
  });

  it('the station menu offers the Job Board', () => {
    const game = createRealGame();
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByRole('button', { name: 'Job Board' })).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });

  it('a missed deadline is reported as a failed job', () => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'late_001',
      type: 'delivery',
      missionCargo: { good: 'registered_freight', quantity: 5 },
      requirements: { destination: 7 },
    });
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText('Job Failed')).toBeTruthy();
    expect(screen.queryByText(/Mission/)).toBeNull();
  });

  it('the trade panel labels cargo carried for a job', () => {
    const game = createRealGame();
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'run_a' },
    ];
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText('Job Cargo')).toBeTruthy();
    expect(screen.queryByText(/Mission/)).toBeNull();
  });

  it('Cole sends the player to their active jobs', () => {
    const { comply, comply_demand } = MARCUS_COLE_DIALOGUE;
    const lines = [
      t(comply.textKey),
      comply_demand.text(REPUTATION_BOUNDS.NEUTRAL_MIN),
      comply_demand.text(REPUTATION_BOUNDS.NEUTRAL_MIN - 1),
    ];

    for (const line of lines) {
      expect(line).toContain('Check your active jobs');
      expect(line).not.toMatch(/mission/i);
    }
  });

  it("the game's refusals talk about jobs", () => {
    const manager = createTestGame().missionManager;
    const missions = manager.capabilities.getOwnState();
    const here = manager.capabilities.getCurrentSystem();
    const job = (id, extra) => ({
      id,
      type: 'delivery',
      requirements: { destination: here },
      ...extra,
    });

    missions.active = [
      job('lost_cargo', { missionCargo: { good: 'parts', quantity: 1 } }),
      job('fixed', { abandonable: false }),
    ];
    const reasons = [
      manager.validateAcceptMission('lost_cargo').reason,
      manager.completeMission('lost_cargo').reason,
      manager.completeMission('missing').reason,
      manager.abandonMission('fixed').reason,
    ];
    missions.active = Array.from(
      { length: MISSION_CONFIG.MAX_ACTIVE },
      (_, i) => job(`full_${i}`)
    );
    reasons.push(manager.validateAcceptMission('one_more').reason);

    for (const reason of reasons) {
      expect(reason).toMatch(/\bjobs?\b/i);
      expect(reason).not.toMatch(/mission/i);
    }
  });

  it('the board panel is headed Job Board', () => {
    const game = createRealGame();
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByRole('heading', { name: 'Job Board' })).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });

  it("the Captain's Briefing points players to the Job Board", () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);

    expect(screen.getByText('Job Board')).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });
});
