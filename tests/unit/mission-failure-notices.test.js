import { describe, it, expect, beforeEach } from 'vitest';
import { missionText } from '@game/mission-text.js';
import { createTestGame, acceptJob } from '../test-utils.js';

describe('dismissMissionFailureNotice', () => {
  let gsm;

  beforeEach(() => {
    gsm = createTestGame();
    gsm.state.missions.pendingFailureNotices = [
      {
        id: 'mission_1',
        type: 'delivery',
        missionCargo: { good: 'grain', quantity: 5 },
        requirements: { destination: 31 },
      },
      {
        id: 'mission_2',
        type: 'delivery',
        missionCargo: { good: 'ore', quantity: 5 },
        requirements: { destination: 4 },
      },
    ];
  });

  it('removes the notice with the given id', () => {
    gsm.dismissMissionFailureNotice('mission_1');

    const notices = gsm.state.missions.pendingFailureNotices;
    expect(notices).toHaveLength(1);
    expect(notices[0].id).toBe('mission_2');
  });

  it('emits missionsChanged after dismissal', () => {
    let emitted = null;
    gsm.subscribe('missionsChanged', (data) => {
      emitted = data;
    });

    gsm.dismissMissionFailureNotice('mission_1');

    expect(emitted).not.toBeNull();
    expect(emitted.pendingFailureNotices).toHaveLength(1);
  });

  it('does nothing when id not found', () => {
    gsm.dismissMissionFailureNotice('nonexistent');

    expect(gsm.state.missions.pendingFailureNotices).toHaveLength(2);
  });
});

describe('checkMissionDeadlines: pendingFailureNotices', () => {
  let gsm;

  beforeEach(() => {
    gsm = createTestGame();
  });

  it('pushes a notice when a mission expires', () => {
    const mission = {
      id: 'expired_mission',
      type: 'delivery',
      missionCargo: { good: 'unmarked_crates', quantity: 5 },
      destination: { systemId: 4 },
      requirements: { destination: 4, deadline: 3 },
      rewards: { credits: 500 },
      penalties: {},
    };
    acceptJob(gsm, mission);
    gsm.updateTime(4);

    const notices = gsm.state.missions.pendingFailureNotices;
    expect(notices).toHaveLength(1);
    expect(notices[0].id).toBe('expired_mission');
    expect(missionText(notices[0]).title).toBe(
      "Cargo Run: Unmarked Crates to Barnard's Star"
    );
    expect(notices[0].requirements.destination).toBe(4);
  });

  it('records the fee the missed deadline charged', () => {
    gsm.state.player.credits = 1000;
    acceptJob(gsm, {
      id: 'late_fee',
      type: 'delivery',
      missionCargo: { good: 'grain', quantity: 5 },
      requirements: { destination: 4, deadline: 3 },
      rewards: { credits: 500 },
      penalties: {},
    });
    gsm.updateTime(4);

    expect(gsm.state.missions.pendingFailureNotices[0].fee).toBe(50);
  });

  // A save holds ids; the notice's text is built from them when shown
  it('keeps no display text on the notice', () => {
    const mission = {
      id: 'no_dest_mission',
      type: 'delivery',
      missionCargo: { good: 'grain', quantity: 5 },
      requirements: { destination: 4, deadline: 2 },
      rewards: { credits: 200 },
      penalties: {},
    };
    acceptJob(gsm, mission);
    gsm.updateTime(3);

    const notices = gsm.state.missions.pendingFailureNotices;
    expect(notices).toHaveLength(1);
    expect(notices[0]).not.toHaveProperty('title');
    expect(notices[0]).not.toHaveProperty('destination');
    expect(missionText(notices[0]).title).toBe(
      "Cargo Run: Grain to Barnard's Star"
    );
  });

  // The notice is where the player learns which board is now closed
  it('names the giving station whose board the failure banned', () => {
    acceptJob(gsm, {
      id: 'banned_mission',
      type: 'delivery',
      missionCargo: { good: 'grain', quantity: 5 },
      giverSystem: 1,
      requirements: { destination: 4, deadline: 2 },
      rewards: { credits: 200 },
      penalties: {},
    });
    gsm.updateTime(3);

    expect(gsm.state.missions.pendingFailureNotices[0].bannedFrom).toBe(1);
  });
});

describe('failKidnappedPassengerJob: pendingFailureNotices', () => {
  const kidnap = (overrides) => {
    const gsm = createTestGame();
    acceptJob(gsm, {
      id: 'taken_mission',
      type: 'passenger',
      passenger: { type: 'wealthy', name: 'Ada', satisfaction: 50 },
      giverSystem: 1,
      requirements: { destination: 4, deadline: 20 },
      rewards: { credits: 200 },
      penalties: {},
      ...overrides,
    });
    gsm.failKidnappedPassengerJob('taken_mission');
    return gsm.state.missions.pendingFailureNotices;
  };

  it('names the giving station whose board the kidnapping closed', () => {
    expect(kidnap()).toEqual([
      expect.objectContaining({
        id: 'taken_mission',
        bannedFrom: 1,
        kidnapped: true,
      }),
    ]);
  });

  // The encounter's outcome already said the passenger was taken
  it('queues nothing when no board closed', () => {
    expect(kidnap({ source: 'cole', templateId: 'cole_passenger' })).toEqual(
      []
    );
  });
});
