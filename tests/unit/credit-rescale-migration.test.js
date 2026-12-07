import { describe, it, expect } from 'vitest';
import { migrateFromV5ToV6 } from '@game/state/state-validators.js';

// Built as a function because the migration changes the save in place
const v5Save = () => ({
  meta: { version: '5.0.0' },
  player: {
    credits: 500,
    debt: 10000,
    finance: {
      totalBorrowed: 300,
      totalRepaid: 1200,
      lastCheckpointRepaid: 100,
      pendingFavor: { mission: { rewards: { credits: 40 } }, mandatory: false },
    },
  },
  ship: {
    cargo: [{ good: 'grain', qty: 5, buyPrice: 12 }],
    hiddenCargo: [{ good: 'parts', qty: 2, buyPrice: 31 }],
  },
  npcs: {
    lender: {
      loanAmount: 500,
      storedCargo: [{ good: 'ore', qty: 3, buyPrice: 14 }],
    },
    other: { loanAmount: null, storedCargo: [] },
  },
  world: {
    priceKnowledge: {
      0: { lastVisit: 3, prices: { grain: 11, ore: 16 }, source: 'visited' },
      4: { lastVisit: 0, prices: null, source: 'orbit' },
    },
    currentSystemPrices: { grain: 11 },
    marketConditions: { 0: { grain: -7 } },
  },
  missions: {
    active: [{ rewards: { credits: 250, karma: 1 } }],
    board: [{ rewards: { credits: 300 } }, { rewards: {} }],
  },
  stats: { creditsEarned: 4000, jumpsCompleted: 9 },
});

describe('migrateFromV5ToV6', () => {
  it('multiplies every saved credit amount by 10', () => {
    const s = migrateFromV5ToV6(v5Save());

    expect(s.meta.version).toBe('6.0.0');
    expect(s.player?.credits).toBe(5000);
    expect(s.player?.debt).toBe(100000);
    expect(s.player?.finance).toMatchObject({
      totalBorrowed: 3000,
      totalRepaid: 12000,
      lastCheckpointRepaid: 1000,
    });
    expect(s.player?.finance?.pendingFavor?.mission?.rewards?.credits).toBe(
      400
    );
    expect(s.ship?.cargo?.[0]?.buyPrice).toBe(120);
    expect(s.ship?.hiddenCargo?.[0]?.buyPrice).toBe(310);
    expect(s.npcs?.lender?.loanAmount).toBe(5000);
    expect(s.npcs?.lender?.storedCargo?.[0]?.buyPrice).toBe(140);
    expect(s.world?.priceKnowledge?.[0]?.prices).toEqual({
      grain: 110,
      ore: 160,
    });
    expect(s.world?.currentSystemPrices).toEqual({ grain: 110 });
    expect(s.missions?.active?.[0]?.rewards).toEqual({
      credits: 2500,
      karma: 1,
    });
    expect(s.missions?.board?.[0]?.rewards?.credits).toBe(3000);
    expect(s.stats?.creditsEarned).toBe(40000);
  });

  it('leaves non-credit values and absent fields alone', () => {
    const s = migrateFromV5ToV6(v5Save());

    expect(s.ship?.cargo?.[0]?.qty).toBe(5);
    expect(s.npcs?.other?.loanAmount).toBeNull();
    expect(s.world?.priceKnowledge?.[4]?.prices).toBeNull();
    expect(s.world?.marketConditions).toEqual({ 0: { grain: -7 } });
    expect(s.missions?.board?.[1]?.rewards).toEqual({});
    expect(s.stats?.jumpsCompleted).toBe(9);

    // Most real saves have finance but no favor on offer
    const noFavor = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      player: { finance: { totalRepaid: 100, pendingFavor: null } },
    });
    expect(noFavor.player?.finance?.totalRepaid).toBe(1000);
    expect(noFavor.player?.finance?.pendingFavor).toBeNull();
  });

  it('migrates a sparse save without throwing or inventing sections', () => {
    const s = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      player: { credits: 7 },
    });

    expect(s.player).toEqual({ credits: 70 });
    expect(s).not.toHaveProperty('missions');
    expect(s.meta.version).toBe('6.0.0');
  });

  it('scales a legacy purchasePrice the validator has not renamed yet', () => {
    const s = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      ship: { cargo: [{ good: 'grain', qty: 1, purchasePrice: 9 }] },
    });

    expect(s.ship?.cargo?.[0]).toMatchObject({ purchasePrice: 90 });
  });

  it('skips NPC storage that is not a list, leaving it for validation to refuse', () => {
    const notAList = { good: 'ore', qty: 3, buyPrice: 14 };
    const s = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      npcs: { lender: { storedCargo: notAList } },
    });

    expect(s.npcs?.lender?.storedCargo).toEqual({
      good: 'ore',
      qty: 3,
      buyPrice: 14,
    });
  });
});
