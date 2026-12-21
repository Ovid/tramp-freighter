/**
 * Property: a panel's "can I do this?" check agrees with the action
 *
 * Panels turn buttons on and off with the game's check, so the action must
 * succeed exactly when its check says yes. If not, a button is on for a
 * click the game refuses, or off for one it would allow.
 *
 * Validates: docs/plans/2026-12-13-rules-into-code-design.md#rule-a-check-agrees-with-its-action
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  COLE_DEBT_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '../../src/game/constants/npcs.js';
import {
  COMMODITY_TYPES,
  INTELLIGENCE_CONFIG,
} from '../../src/game/constants/economy.js';
import {
  DISTRESS_CONFIG,
  FAILURE_CONFIG,
  INSPECTION_CONFIG,
  PIRATE_PHASE_CHOICES,
} from '../../src/game/constants/danger.js';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import {
  MISSION_CONFIG,
  TANAKA_SUPPLY_CONFIG,
} from '../../src/game/constants/missions.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import {
  createRealGame,
  createTestGame,
  placeAtNPC,
  setQuestStage,
  TEST_STAR_DATA,
} from '../test-utils.js';
import { GameCoordinator } from '../../src/game/state/game-coordinator.js';

const SYSTEMS = ['hull', 'engine', 'lifeSupport'];

// Half critical, so the emergency patch and cannibalize paths are common
const arbCondition = fc.oneof(
  fc.integer({ min: 0, max: 20 }),
  fc.integer({ min: 21, max: 100 })
);
const arbShip = fc.record({
  hull: arbCondition,
  engine: arbCondition,
  lifeSupport: arbCondition,
  credits: fc.integer({ min: 0, max: 30000 }),
  discount: fc.constantFrom(0, 0.1, 0.15),
});

/**
 * Stands in for an NPC at the station giving `discount` on every service,
 * so the managers' own discount lookup finds it.
 *
 * @param {GameCoordinator} game
 * @param {number} discount
 */
function offerDiscount(game, discount) {
  game.getBestServiceDiscount = () => ({
    discount,
    npcName: discount > 0 ? 'Test NPC' : null,
  });
}

function gameWith({ hull, engine, lifeSupport, credits, discount }) {
  const game = createTestGame();
  Object.assign(game.state.ship, { hull, engine, lifeSupport });
  game.state.player.credits = credits;
  offerDiscount(game, discount);
  return game;
}

// Actions differ in what reason they give on success, so only a refusal's
// reason is compared, and only when the check gives one
function expectAgreement(check, result) {
  expect(result.success).toBe(check.valid);
  if (!check.valid && check.reason !== undefined) {
    expect(result.reason).toBe(check.reason);
  }
}

/** A check that returns { available, reason }, as the NPC favors do */
const fromAvailable = ({ available, reason }) => ({ valid: available, reason });
/** A check that returns a bare boolean */
const fromBoolean = (valid) => ({ valid });

/**
 * Asserts that `run` gives an action result agreeing with its check for
 * every generated input. Fails as well if the inputs never reach an allowed
 * or never reach a refused outcome, since the comparison then proves little.
 *
 * @param {Array} arbitraries - fast-check arbitraries for `run`'s arguments
 * @param {function(...*): {check: Object, result: Object}} run
 */
function assertAgreement(arbitraries, run) {
  const seen = { allowed: 0, refused: 0 };
  fc.assert(
    fc.property(...arbitraries, (...args) => {
      const { check, result } = run(...args);
      expectAgreement(check, result);
      seen[check.valid ? 'allowed' : 'refused'] += 1;
    }),
    { numRuns: 300 }
  );
  expect(seen.allowed).toBeGreaterThan(0);
  expect(seen.refused).toBeGreaterThan(0);
}

describe('Property: check matches action', () => {
  it('validateRepair agrees with repairShipSystem', () => {
    assertAgreement(
      [arbShip, fc.constantFrom(...SYSTEMS), fc.integer({ min: -5, max: 105 })],
      (ship, system, amount) => {
        const game = gameWith(ship);
        return {
          check: game.validateRepair(system, amount),
          result: game.repairShipSystem(system, amount),
        };
      }
    );
  });

  it('validateRepairAll agrees with repairAll', () => {
    assertAgreement([arbShip], (ship) => {
      const game = gameWith(ship);
      return {
        check: game.validateRepairAll(),
        result: game.repairAll(),
      };
    });
  });

  it('validateEmergencyPatch agrees with applyEmergencyPatch', () => {
    assertAgreement([arbShip, fc.constantFrom(...SYSTEMS)], (ship, system) => {
      const game = gameWith(ship);
      return {
        check: game.validateEmergencyPatch(system),
        result: game.applyEmergencyPatch(system),
      };
    });
  });

  // Mostly one donation per system, as the panel sends; sometimes any list,
  // to reach the repeated-donor and self-donation refusals
  const arbDonations = fc.oneof(
    {
      weight: 4,
      arbitrary: fc.subarray(SYSTEMS, { minLength: 1 }).chain((systems) =>
        fc.tuple(
          ...systems.map((system) =>
            fc.record({
              system: fc.constant(system),
              amount: fc.integer({ min: -2, max: 40 }),
            })
          )
        )
      ),
    },
    {
      weight: 1,
      arbitrary: fc.array(
        fc.record({
          system: fc.constantFrom(...SYSTEMS),
          amount: fc.integer({ min: -5, max: 80 }),
        }),
        { maxLength: 3 }
      ),
    }
  );

  // Random donations rarely add up, so half the cases give every donor the
  // most the game's plan allows
  it('validateCannibalize agrees with cannibalizeSystem', () => {
    assertAgreement(
      [arbShip, fc.constantFrom(...SYSTEMS), arbDonations, fc.boolean()],
      (ship, target, randomDonations, followPlan) => {
        const game = gameWith(ship);
        const plan = game.getCannibalizePlan(target);
        const donations =
          followPlan && plan
            ? plan.donors
                .filter(({ max }) => max > 0)
                .map(({ system, max }) => ({ system, amount: max }))
            : randomDonations;
        return {
          check: game.validateCannibalize(target, donations),
          result: game.cannibalizeSystem(target, donations),
        };
      }
    );
  });

  it('a cannibalize plan is accepted at its limits and refused below them', () => {
    fc.assert(
      fc.property(arbShip, fc.constantFrom(...SYSTEMS), (ship, target) => {
        const game = gameWith(ship);
        const plan = game.getCannibalizePlan(target);
        fc.pre(plan !== null);
        const all = plan.donors
          .filter(({ max }) => max > 0)
          .map(({ system, max }) => ({ system, amount: max }));
        expect(game.validateCannibalize(target, all).valid).toBe(true);

        const short = plan.donors.map(({ system }) => ({ system, amount: 0 }));
        short[0].amount = plan.required - 1;
        expect(
          game.validateCannibalize(
            target,
            short.filter((d) => d.amount > 0)
          ).valid
        ).toBe(false);
      }),
      { numRuns: 300 }
    );
  });

  // The action a panel triggers is chooseEncounterOption on the open
  // encounter. An encounter result's `success` is how the encounter went (a
  // bribe can fail), so a refusal is the separate `refused` field
  const asAction = (outcome) => ({
    success: !outcome.refused,
    reason: outcome.reason,
  });

  it('validateCombatChoice agrees with chooseEncounterOption in combat', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: 4 }),
        fc.constantFrom(...PIRATE_PHASE_CHOICES.combat),
      ],
      (qty, choice) => {
        const game = createTestGame();
        // One unit loses nothing at the dump percentage, so the hold is
        // "empty" for dumping at 0 and 1
        game.state.ship.cargo =
          qty > 0 ? [{ good: 'grain', qty, buyPrice: 10 }] : [];
        game.startEncounter({
          type: 'pirate',
          encounter: {
            id: 'p',
            type: 'pirate',
            systemId: 0,
            threatLevel: 'moderate',
          },
        });
        game.chooseEncounterOption('fight');
        return {
          check: game.validateCombatChoice(choice),
          result: asAction(game.chooseEncounterOption(choice)),
        };
      }
    );
  });
  // Each generator includes another encounter type's choice: the check
  // must refuse it, as the action does, rather than let the action throw
  it('validateInspectionChoice agrees with chooseEncounterOption', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: INSPECTION_CONFIG.BRIBE.COST * 2 }),
        fc.constantFrom('cooperate', 'bribe', 'flee', 'loot'),
      ],
      (credits, choice) => {
        const game = createTestGame();
        game.state.player.credits = credits;
        game.startEncounter({
          type: 'inspection',
          encounter: {
            id: 'i',
            type: 'inspection',
            systemId: 0,
            severity: 'routine',
          },
        });
        return {
          check: game.validateInspectionChoice(choice),
          result: asAction(game.chooseEncounterOption(choice)),
        };
      }
    );
  });

  it('validateMechanicalFailureChoice agrees with chooseEncounterOption', () => {
    const cost = FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST;
    assertAgreement(
      [
        fc.integer({ min: 0, max: cost * 2 }),
        fc.constantFrom(
          'emergency_restart',
          'call_for_help',
          'jury_rig',
          'acknowledge'
        ),
      ],
      (credits, choice) => {
        const game = createTestGame();
        game.state.player.credits = credits;
        game.startEncounter({
          type: 'mechanical_failure',
          encounter: {
            id: 'f',
            type: 'engine_failure',
            systemId: 0,
            severity: 10,
            luckyNegated: false,
          },
        });
        return {
          check: game.validateMechanicalFailureChoice('engine_failure', choice),
          result: asAction(game.chooseEncounterOption(choice)),
        };
      }
    );
  });

  it('validateDistressChoice agrees with chooseEncounterOption', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: DISTRESS_CONFIG.RESPOND.FUEL_COST * 2 }),
        fc.integer({
          min: 0,
          max: DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST * 2,
        }),
        fc.constantFrom('respond', 'ignore', 'loot', 'bribe'),
      ],
      (fuel, lifeSupport, choice) => {
        const game = createTestGame();
        Object.assign(game.state.ship, { fuel, lifeSupport });
        game.startEncounter({
          type: 'distress_call',
          encounter: {
            id: 'd',
            type: 'civilian_distress',
            description: '',
            options: ['respond', 'ignore', 'loot'],
          },
        });
        return {
          check: game.validateDistressChoice(choice),
          result: asAction(game.chooseEncounterOption(choice)),
        };
      }
    );
  });

  // makePayment shrinks a payment to fit rather than refusing it, so the
  // check's yes means "pays exactly this", and its no means "would not"
  it('validateDebtPayment is yes exactly when makeDebtPayment pays in full', () => {
    const seen = { allowed: 0, refused: 0 };
    fc.assert(
      fc.property(
        fc.constantFrom(...COLE_DEBT_CONFIG.PAYMENT_TIERS),
        fc.integer({ min: 0, max: 20000 }),
        fc.integer({ min: 0, max: 15000 }),
        fc.boolean(),
        (amount, credits, debt, early) => {
          const game = createTestGame();
          game.state.player.credits = credits;
          game.state.player.debt = debt;
          game.state.player.finance.lastBorrowDay = early
            ? game.state.player.daysElapsed
            : null;
          const full = Math.min(amount, debt);
          const fee = game.getDebtPaymentFee(full);

          const check = game.validateDebtPayment(amount);
          const result = game.makeDebtPayment(amount);
          const paidInFull =
            result.success &&
            debt - game.state.player.debt === full &&
            credits - game.state.player.credits === full + fee;

          expect(paidInFull).toBe(check.valid);
          seen[check.valid ? 'allowed' : 'refused'] += 1;
        }
      ),
      { numRuns: 300 }
    );
    expect(seen.allowed).toBeGreaterThan(0);
    expect(seen.refused).toBeGreaterThan(0);
  });

  it('validateAcceptMission agrees with acceptMission', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: MISSION_CONFIG.MAX_ACTIVE }),
        fc.boolean(),
        fc.boolean(),
        fc.constantFrom('delivery', 'cargo_run', 'passenger'),
        fc.integer({ min: 1, max: 60 }),
        fc.boolean(),
      ],
      (activeCount, tanakaActive, duplicate, type, space, listed) => {
        const game = createTestGame();
        const mission = {
          id: 'board_mission',
          type: type === 'passenger' ? 'passenger' : 'delivery',
          requirements: { deadline: 10, destination: 4, cargoSpace: space },
          ...(type === 'cargo_run' && {
            missionCargo: { good: 'ore', quantity: space },
          }),
        };
        game.state.missions.active = Array.from(
          { length: activeCount },
          (_, i) => ({ id: duplicate && i === 0 ? mission.id : `m_${i}` })
        );
        if (tanakaActive) {
          game.state.quests.tanaka = {
            stage: 1,
            data: { _rewardsClaimedStage: 0 },
            startedDay: 0,
            completedDay: null,
          };
        }
        if (listed) game.state.missions.board.push(mission);
        return {
          check: game.validateAcceptMission(mission.id),
          result: game.acceptMission(mission.id),
        };
      }
    );
  });

  it('validateUpgradePurchase agrees with purchaseUpgrade', () => {
    const ids = Object.keys(SHIP_CONFIG.UPGRADES);
    const maxCost = Math.max(...ids.map((id) => SHIP_CONFIG.UPGRADES[id].cost));
    assertAgreement(
      [
        fc.constantFrom(...ids, 'not_an_upgrade'),
        fc.integer({ min: 0, max: maxCost * 2 }),
        fc.boolean(),
      ],
      (upgradeId, credits, installed) => {
        const game = createTestGame();
        game.state.player.credits = credits;
        if (installed && SHIP_CONFIG.UPGRADES[upgradeId]) {
          game.state.ship.upgrades.push(upgradeId);
        }
        return {
          check: game.validateUpgradePurchase(upgradeId),
          result: game.purchaseUpgrade(upgradeId),
        };
      }
    );
  });

  it('validateRumorPurchase agrees with purchaseRumor', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: INTELLIGENCE_CONFIG.PRICES.RUMOR * 2 }),
        fc.constantFrom(0, 0.1, 0.15),
      ],
      (credits, discount) => {
        const game = createTestGame();
        game.state.player.credits = credits;
        offerDiscount(game, discount);
        return {
          check: game.validateRumorPurchase(),
          result: game.purchaseRumor(),
        };
      }
    );
  });

  it('validateIntelligencePurchase agrees with purchaseIntelligence', () => {
    assertAgreement(
      [
        fc.constantFrom(...TEST_STAR_DATA.map((s) => s.id), 99999),
        fc.integer({ min: 0, max: 3000 }),
        fc.constantFrom(0, 0.1, 0.15),
        fc.boolean(),
      ],
      (systemId, credits, discount, current) => {
        const game = createTestGame();
        game.state.player.credits = credits;
        offerDiscount(game, discount);
        if (current) {
          game.state.world.priceKnowledge[systemId] = {
            lastVisit: 0,
            prices: {},
            source: INTELLIGENCE_CONFIG.SOURCES.VISITED,
          };
        }
        return {
          check: game.validateIntelligencePurchase(systemId),
          result: game.purchaseIntelligence(systemId),
        };
      }
    );
  });

  // Weighted toward real stacks and small quantities so most cases reach
  // the later checks; the rest cover bad indices, bad quantities, mission
  // cargo and a good with no market price (job goods are never traded)
  const arbGood = fc.oneof(
    { weight: 9, arbitrary: fc.constantFrom(...COMMODITY_TYPES) },
    { weight: 1, arbitrary: fc.constant('registered_freight') }
  );
  const arbHold = fc.record({
    credits: fc.integer({ min: 0, max: 30000 }),
    cargo: fc.array(
      fc.record({
        good: arbGood,
        qty: fc.integer({ min: 1, max: 30 }),
        mission: fc.constantFrom(false, false, false, true),
      }),
      { minLength: 1, maxLength: 3 }
    ),
    hidden: fc.array(
      fc.record({ good: arbGood, qty: fc.integer({ min: 1, max: 4 }) }),
      { minLength: 1, maxLength: 2 }
    ),
    smugglerPanels: fc.constantFrom(true, true, true, false),
  });

  function gameWithHold({ credits, cargo, hidden, smugglerPanels }) {
    const game = createTestGame();
    game.state.player.credits = credits;
    const stack = ({ good, qty, mission }) => ({
      good,
      qty,
      buyPrice: 10,
      ...(mission ? { missionId: 'm1' } : {}),
    });
    game.state.ship.cargo = cargo.map(stack);
    game.state.ship.hiddenCargo = hidden.map(stack);
    if (smugglerPanels) game.state.ship.upgrades.push('smuggler_panels');
    return game;
  }

  const arbQty = fc.oneof(
    { weight: 4, arbitrary: fc.integer({ min: 1, max: 12 }) },
    { weight: 1, arbitrary: fc.integer({ min: -2, max: 60 }) }
  );
  const arbIndex = fc.oneof(
    { weight: 4, arbitrary: fc.integer({ min: 0, max: 1 }) },
    { weight: 1, arbitrary: fc.constantFrom(-1, 5) }
  );

  it('validateBuy agrees with buyGood', () => {
    assertAgreement([arbHold, arbGood, arbQty], (hold, good, qty) => {
      const game = gameWithHold(hold);
      return {
        check: game.validateBuy(good, qty),
        result: game.buyGood(good, qty),
      };
    });
  });

  it('getMaxBuyQuantity is the largest quantity validateBuy accepts', () => {
    fc.assert(
      fc.property(arbHold, arbGood, (hold, good) => {
        const game = gameWithHold(hold);
        const max = game.getMaxBuyQuantity(good);
        if (max > 0) expect(game.validateBuy(good, max).valid).toBe(true);
        expect(game.validateBuy(good, max + 1).valid).toBe(false);
      }),
      { numRuns: 300 }
    );
  });

  it('validateSell agrees with sellGood', () => {
    assertAgreement([arbHold, arbIndex, arbQty], (hold, index, qty) => {
      const game = gameWithHold(hold);
      return {
        check: game.validateSell(index, qty),
        result: game.sellGood(index, qty),
      };
    });
  });

  it('validateMoveToHidden agrees with moveToHiddenCargo', () => {
    assertAgreement([arbHold, arbIndex, arbQty], (hold, index, qty) => {
      const game = gameWithHold(hold);
      return {
        check: game.validateMoveToHidden(index, qty),
        result: game.moveToHiddenCargo(index, qty),
      };
    });
  });

  it('validateMoveToRegular agrees with moveToRegularCargo', () => {
    assertAgreement([arbHold, arbIndex, arbQty], (hold, index, qty) => {
      const game = gameWithHold(hold);
      return {
        check: game.validateMoveToRegular(index, qty),
        result: game.moveToRegularCargo(index, qty),
      };
    });
  });

  it('validateRefuel agrees with refuel', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: -5, max: 110 }),
        fc.integer({ min: 0, max: 2000 }),
        fc.constantFrom(0, 0.1, 0.15, 0.2),
      ],
      (fuel, amount, credits, discount) => {
        const game = createTestGame();
        game.state.ship.fuel = fuel;
        game.state.player.credits = credits;
        offerDiscount(game, discount);
        return {
          check: game.validateRefuel(amount),
          result: game.refuel(amount),
        };
      }
    );
  });

  const arbFavor = fc.record({
    // Half Trusted or better, or a loan is too rare to be seen allowed
    rep: fc.oneof(
      fc.integer({ min: REPUTATION_BOUNDS.MIN, max: REPUTATION_BOUNDS.MAX }),
      fc.integer({
        min: REPUTATION_BOUNDS.TRUSTED_MIN,
        max: REPUTATION_BOUNDS.MAX,
      })
    ),
    here: fc.boolean(),
    met: fc.boolean(),
    // null, or how many days ago the last favor was
    favorDaysAgo: fc.option(
      fc.integer({ min: 0, max: NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS * 2 })
    ),
    loanOut: fc.boolean(),
    stored: fc.integer({
      min: 0,
      max: NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT,
    }),
  });
  const FAVOR_NPC = 'chen_barnards';

  function gameForFavor({ rep, here, met, favorDaysAgo, loanOut, stored }) {
    const game = createTestGame();
    game.state.player.daysElapsed = 100;
    if (here) placeAtNPC(game, FAVOR_NPC);
    if (met) {
      const npc = game.npcManager.ensureNPCState(FAVOR_NPC);
      npc.rep = rep;
      npc.lastFavorDay = favorDaysAgo === null ? null : 100 - favorDaysAgo;
      npc.loanAmount = loanOut
        ? NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
        : null;
      npc.storedCargo =
        stored > 0 ? [{ good: 'grain', qty: stored, buyPrice: 10 }] : [];
    }
    game.state.ship.cargo = [{ good: 'ore', qty: 5, buyPrice: 10 }];
    return game;
  }

  it('canRequestFavor(loan) agrees with requestLoan', () => {
    assertAgreement([arbFavor], (favor) => {
      const game = gameForFavor(favor);
      return {
        check: fromAvailable(game.canRequestFavor(FAVOR_NPC, 'loan')),
        result: game.requestLoan(FAVOR_NPC),
      };
    });
  });

  // storeCargo also refuses a bad selection; the check covers only the
  // favor itself, so the selection here is always one valid unit
  it('canRequestFavor(storage) agrees with storeCargo for a valid selection', () => {
    assertAgreement([arbFavor], (favor) => {
      const game = gameForFavor(favor);
      return {
        check: fromAvailable(game.canRequestFavor(FAVOR_NPC, 'storage')),
        result: game.storeCargo(FAVOR_NPC, [{ stackIndex: 0, qty: 1 }]),
      };
    });
  });

  // The check is about the NPC; an undamaged hull, including 0%, is refused
  // by the action alone, so only real damage is drawn here
  it('canGetFreeRepair agrees with applyFreeRepair', () => {
    assertAgreement(
      [arbFavor, fc.boolean(), fc.integer({ min: 1, max: 100 })],
      (favor, repairedToday, damage) => {
        const game = gameForFavor(favor);
        game.state.ship.hull = SHIP_CONFIG.CONDITION_BOUNDS.MAX - damage;
        if (repairedToday && favor.met) {
          game.npcManager.ensureNPCState(FAVOR_NPC).lastFreeRepairDay =
            game.state.player.daysElapsed;
        }
        return {
          check: fromAvailable(game.canGetFreeRepair(FAVOR_NPC)),
          result: game.applyFreeRepair(FAVOR_NPC, damage),
        };
      }
    );
  });

  it('canGetTip agrees with takeTip', () => {
    assertAgreement(
      [
        arbFavor,
        fc.option(
          fc.integer({ min: 0, max: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS * 2 })
        ),
      ],
      (favor, tipDaysAgo) => {
        const game = gameForFavor({ ...favor, met: true });
        game.npcManager.ensureNPCState(FAVOR_NPC).lastTipDay =
          tipDaysAgo === null ? null : 100 - tipDaysAgo;
        const check = fromAvailable(game.canGetTip(FAVOR_NPC));
        const tip = game.takeTip(FAVOR_NPC);
        // takeTip gives the tip or null, with no reason
        return {
          check: { valid: check.valid },
          result: { success: tip !== null },
        };
      }
    );
  });

  it('canContributeSupply agrees with contributeSupply', () => {
    assertAgreement(
      [
        fc.boolean(),
        fc.boolean(),
        fc.option(
          fc.integer({ min: 0, max: TANAKA_SUPPLY_CONFIG.COOLDOWN_DAYS * 2 })
        ),
        fc.constantFrom(...TANAKA_SUPPLY_CONFIG.GOODS, 'grain'),
        fc.integer({ min: 0, max: TANAKA_SUPPLY_CONFIG.QUANTITY * 2 }),
      ],
      (atTanaka, met, supplyDaysAgo, good, qty) => {
        const game = createTestGame();
        game.state.player.daysElapsed = 100;
        if (atTanaka)
          game.state.player.currentSystem = ENDGAME_CONFIG.TANAKA_SYSTEM;
        if (met) game.setNarrativeFlag('tanaka_met');
        game.questManager.ensureQuestState('tanaka').data.lastSupplyDay =
          supplyDaysAgo === null ? null : 100 - supplyDaysAgo;
        game.state.ship.cargo = qty > 0 ? [{ good, qty, buyPrice: 10 }] : [];
        return {
          check: fromBoolean(game.canContributeSupply()),
          result: game.contributeSupply(),
        };
      }
    );
  });

  it('canAdvanceQuest agrees with advanceQuest', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: ENDGAME_CONFIG.VICTORY_STAGE - 1 }),
        fc.boolean(),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: ENDGAME_CONFIG.VICTORY_CREDITS * 2 }),
        fc.constantFrom(0, 1000),
        // Old saves can carry a completedDay, which advanceQuest refuses.
        // Only a null one can be allowed, and few inputs pass every
        // requirement, so null comes up half the time or some seeds
        // never reach an allowed case
        fc.option(fc.integer({ min: 1, max: 100 }), { freq: 2 }),
      ],
      (stage, claimed, rep, hull, engine, credits, debt, completedDay) => {
        const game = createTestGame();
        setQuestStage(game, 'tanaka', stage);
        game.questManager.ensureQuestState('tanaka').completedDay =
          completedDay;
        if (claimed) {
          game.questManager.ensureQuestState(
            'tanaka'
          ).data._rewardsClaimedStage = stage;
        }
        game.npcManager.ensureNPCState('tanaka_barnards').rep = rep;
        Object.assign(game.state.ship, { hull, engine });
        game.state.player.credits = credits;
        game.state.player.debt = debt;
        return {
          check: fromBoolean(game.canAdvanceQuest('tanaka')),
          result: game.advanceQuest('tanaka'),
        };
      }
    );
  });

  it('canOfferColeFavor agrees with resolveColeFavor(accept)', () => {
    assertAgreement(
      [
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: MISSION_CONFIG.MAX_ACTIVE }),
      ],
      (pending, atDestination, activeJobs) => {
        const game = createRealGame({ seed: 'cole-favor-agreement' });
        const mission = game.debtManager.generateFavorMission();
        if (pending) {
          game.debtManager.getFinance().pendingFavor = {
            mission,
            mandatory: false,
          };
        }
        if (atDestination) {
          game.state.player.currentSystem = mission.requirements.destination;
        }
        for (let i = 0; i < activeJobs; i++) {
          game.state.missions.active.push({
            id: `job_${i}`,
            type: 'delivery',
            requirements: { destination: 1, deadline: 99 },
          });
        }
        const check = fromBoolean(game.canOfferColeFavor());
        const reason = game.resolveColeFavor('accept');
        return { check, result: { success: reason === null, reason } };
      }
    );
  });
});

// Named like checks, but no action is gated on them alone
const EXEMPT = {
  validateAndGetNPCData: 'a lookup that throws on an unknown id, not a gate',
  canStartQuestStage:
    "one stage's requirements; canAdvanceQuest, which is pinned, is the advanceQuest gate and calls it",
};

describe('every check is pinned', () => {
  it('each validate*/can* method on GameCoordinator appears here as game.<name>(', () => {
    const source = readFileSync(new URL(import.meta.url), 'utf8');
    // [A-Z] after the prefix, so cannibalizeSystem is not a check
    const checks = Object.getOwnPropertyNames(GameCoordinator.prototype).filter(
      (name) => /^(validate|can)[A-Z]/.test(name)
    );
    const unpinned = checks.filter(
      (name) => !(name in EXEMPT) && !source.includes(`game.${name}(`)
    );
    expect(unpinned).toEqual([]);
  });
});
