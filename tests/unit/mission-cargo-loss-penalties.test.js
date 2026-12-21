import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { COLE_DEBT_CONFIG } from '../../src/game/constants/npcs.js';
import { missionText } from '@game/mission-text.js';
import { createTestGame } from '../test-utils.js';

describe('MissionManager.failMissionsDueToCargoLoss – faction penalties', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does nothing when no active missions have missionCargo', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'intel_1',
        type: 'intel',
        requirements: { targets: [5], deadline: 10 },
        rewards: { credits: 100 },
        penalties: { failure: {} },
      },
    ];

    const modifySpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

    gsm.failMissionsDueToCargoLoss();

    expect(state.missions.active).toHaveLength(1);
    expect(state.missions.failed).toHaveLength(0);
    expect(modifySpy).not.toHaveBeenCalled();
  });

  // Issue #50: losing regular cargo must not fail a mission whose cargo
  // is safely in the hidden compartment
  it('keeps missions whose cargo is in the hidden compartment', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_1',
        type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        penalties: { failure: {} },
      },
    ];
    state.ship.cargo = [];
    state.ship.hiddenCargo = [
      {
        good: 'unmarked_crates',
        qty: 5,
        buyPrice: 0,
        missionId: 'cargo_run_1',
      },
    ];

    gsm.failMissionsDueToCargoLoss();

    expect(state.missions.active).toHaveLength(1);
    expect(state.missions.failed).toHaveLength(0);
  });

  it('keeps missions whose cargo is still in the hold', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_1',
        type: 'delivery',
        missionCargo: {
          good: 'registered_freight',
          quantity: 5,
        },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 200 },
        penalties: { failure: { faction: { traders: -2 } } },
      },
    ];
    state.ship.cargo = [
      {
        good: 'registered_freight',
        qty: 5,
        buyPrice: 0,
        missionId: 'cargo_run_1',
      },
    ];

    const modifySpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

    gsm.failMissionsDueToCargoLoss();

    expect(state.missions.active).toHaveLength(1);
    expect(state.missions.active[0].id).toBe('cargo_run_1');
    expect(state.missions.failed).toHaveLength(0);
    expect(modifySpy).not.toHaveBeenCalled();
  });

  it('fails missions whose cargo is missing from the hold', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_2',
        type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 300 },
        penalties: { failure: { faction: { outlaws: -3 } } },
      },
    ];
    // Cargo hold is empty — mission cargo is missing
    state.ship.cargo = [];

    gsm.failMissionsDueToCargoLoss();

    expect(state.missions.active).toHaveLength(0);
    expect(state.missions.failed).toContain('cargo_run_2');
  });

  it('applies faction reputation penalties from mission.penalties.failure.faction', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_3',
        type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 300 },
        penalties: { failure: { faction: { traders: -2, outlaws: -5 } } },
      },
    ];
    state.ship.cargo = [];

    const modifySpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

    gsm.failMissionsDueToCargoLoss();

    expect(modifySpy).toHaveBeenCalledTimes(2);
    expect(modifySpy).toHaveBeenCalledWith(
      'traders',
      -2,
      'mission_cargo_confiscated'
    );
    expect(modifySpy).toHaveBeenCalledWith(
      'outlaws',
      -5,
      'mission_cargo_confiscated'
    );
  });

  it('does not crash when mission has no penalties object', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_4',
        type: 'delivery',
        missionCargo: {
          good: 'registered_freight',
          quantity: 3,
        },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 100 },
        // No penalties property at all
      },
    ];
    state.ship.cargo = [];

    const modifySpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

    expect(() => gsm.failMissionsDueToCargoLoss()).not.toThrow();

    expect(state.missions.active).toHaveLength(0);
    expect(state.missions.failed).toContain('cargo_run_4');
    expect(modifySpy).not.toHaveBeenCalled();
  });

  it('handles mix of cargo and non-cargo missions correctly', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cargo_run_5',
        type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 300 },
        penalties: { failure: { faction: { outlaws: -3 } } },
      },
      {
        id: 'intel_2',
        type: 'intel',
        requirements: { targets: [5], deadline: 10 },
        rewards: { credits: 100 },
        penalties: { failure: {} },
      },
      {
        id: 'cargo_run_6',
        type: 'delivery',
        missionCargo: {
          good: 'registered_freight',
          quantity: 3,
        },
        requirements: { destination: 5, deadline: 10 },
        rewards: { credits: 200 },
        penalties: { failure: { faction: { traders: -1 } } },
      },
    ];
    // Only cargo_run_6 has its cargo in the hold; cargo_run_5 does not
    state.ship.cargo = [
      {
        good: 'registered_freight',
        qty: 3,
        buyPrice: 0,
        missionId: 'cargo_run_6',
      },
    ];

    const modifySpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

    gsm.failMissionsDueToCargoLoss();

    // cargo_run_5 should be failed (missing cargo)
    expect(state.missions.failed).toContain('cargo_run_5');
    // cargo_run_6 and intel_2 should remain active
    const activeIds = state.missions.active.map((m) => m.id);
    expect(activeIds).toContain('intel_2');
    expect(activeIds).toContain('cargo_run_6');
    expect(activeIds).not.toContain('cargo_run_5');
    expect(state.missions.active).toHaveLength(2);

    // Only cargo_run_5's penalties should be applied
    expect(modifySpy).toHaveBeenCalledTimes(1);
    expect(modifySpy).toHaveBeenCalledWith(
      'outlaws',
      -3,
      'mission_cargo_confiscated'
    );
  });

  it('costs Cole rep when a Cole job loses its package', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cole_courier_1',
        type: 'delivery',
        source: 'cole',
        missionCargo: { good: 'sealed_package', quantity: 1 },
      },
    ];
    state.ship.cargo = [];
    const coleSpy = vi.spyOn(gsm.debtManager, 'modifyColeRep');

    gsm.failMissionsDueToCargoLoss();

    expect(coleSpy).toHaveBeenCalledWith(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
  });

  it("lists a mandatory Cole job's Cole rep and heat cost as it applies them", () => {
    gsm.state.missions.active = [
      {
        id: 'cole_courier_2',
        type: 'delivery',
        source: 'cole',
        templateId: 'cole_courier',
        mandatory: true,
        missionCargo: { good: 'sealed_package', quantity: 1 },
      },
    ];
    gsm.state.ship.cargo = [];
    const coleRep = () => gsm.getNPCRep(COLE_DEBT_CONFIG.COLE_NPC_ID);
    const heat = () => gsm.debtManager.getFinance().heat;
    const [repBefore, heatBefore] = [coleRep(), heat()];

    const [failed] = gsm.failMissionsDueToCargoLoss();

    expect(failed.cole).toEqual({
      rep: coleRep() - repBefore,
      heat: heat() - heatBefore,
    });
    expect(failed.cole.rep).toBe(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
    expect(failed.cole.heat).toBe(COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
  });
});

describe('job cargo must be aboard in full', () => {
  let gsm;

  const job = () => ({
    id: 'job_1',
    type: 'delivery',
    missionCargo: { good: 'unmarked_crates', quantity: 7 },
    requirements: { destination: gsm.state.player.currentSystem, deadline: 10 },
    rewards: { credits: 200 },
    penalties: { failure: {} },
  });

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks completion when the job is short', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 6, buyPrice: 0, missionId: 'job_1' },
    ];

    expect(
      gsm.missionManager.completionBlocker(gsm.state.missions.active[0])
    ).not.toBeNull();
  });

  it('allows a full job split between the hold and the hidden compartment', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 4, buyPrice: 0, missionId: 'job_1' },
    ];
    gsm.state.ship.hiddenCargo = [
      { good: 'unmarked_crates', qty: 3, buyPrice: 0, missionId: 'job_1' },
    ];

    expect(
      gsm.missionManager.completionBlocker(gsm.state.missions.active[0])
    ).toBeNull();
  });

  it('fails a job Dump Cargo leaves short and lists it', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
    ];

    const result = gsm.applyEncounterOutcome({
      costs: { cargoPercent: 50, includeJobCargo: true },
    });

    expect(result.failedJobs.map((job) => missionText(job).title)).toEqual([
      'Cargo Run: Unmarked Crates to Sol',
    ]);
    expect(gsm.state.missions.active).toHaveLength(0);
    expect(gsm.state.ship.cargo).toEqual([]);
  });
});

describe('MissionManager.failMissionsDueToCargoLoss – save and notice', () => {
  let gsm;

  beforeEach(() => {
    gsm = createTestGame();
    gsm.state.missions.active = [
      {
        id: 'cargo_run_1',
        type: 'delivery',
        destination: { systemId: 31 },
        requirements: { destination: 31, deadline: 10 },
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        penalties: { failure: {} },
      },
    ];
    gsm.state.ship.cargo = [];
    gsm.state.ship.hiddenCargo = [];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('marks the save dirty', () => {
    const markDirty = vi.spyOn(gsm, 'markDirty');
    gsm.failMissionsDueToCargoLoss();
    expect(markDirty).toHaveBeenCalled();
  });

  it('queues a station notice that says the cargo was lost', () => {
    gsm.failMissionsDueToCargoLoss();
    const notices = gsm.state.missions.pendingFailureNotices;
    expect(notices).toEqual([
      expect.objectContaining({ id: 'cargo_run_1', cargoLost: true }),
    ]);
    expect(missionText(notices[0]).title).toBe(
      'Cargo Run: Unmarked Crates to Tau Ceti'
    );
  });
});
