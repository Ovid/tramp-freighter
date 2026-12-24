/**
 * @fileoverview The developer panel for editing a running game. Production
 * builds leave it out, and its text stays in English.
 */

import { useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import {
  FACTION_CONFIG,
  FAILURE_CONFIG,
  KARMA_CONFIG,
} from '@game/constants/danger.js';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { REPUTATION_BOUNDS, REPUTATION_TIERS } from '@game/constants/npcs.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { quirkText, starName, upgradeText } from '@game/utils/display-names.js';
import {
  npcName,
  npcRole,
  tierName as npcTierName,
} from '@game/utils/npc-text.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useClickOutside } from '@hooks/useClickOutside';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { CustomSelect } from '@components/CustomSelect';
import { REPUTATION_TIER_PRESETS } from '@components/ui-config.js';

import { DevPanelPreview } from './DevPanelPreview';

import styles from './DevAdminPanel.module.css';

/** @typedef {import('@game/state/game-state').NPCState} NPCState */
/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Input state that starts at `initial` and is overwritten whenever `value`
 * changes, so it follows the game while the developer can still type.
 * Adjusting state during render, not in an effect, skips a stale render.
 *
 * @template V, I
 * @param {V} value - Game value to follow
 * @param {(value: V) => I | null | undefined} toInput - Input for a value;
 *   a falsy or undefined result leaves the input as it is
 * @param {I} initial - Input before the value first changes
 * @returns {[I, import('react').Dispatch<import('react').SetStateAction<I>>]}
 */
function useMirroredInput(value, toInput, initial) {
  const [input, setInput] = useState(initial);
  const [mirrored, setMirrored] = useState(value);
  if (value !== mirrored) {
    setMirrored(value);
    const next = toInput(value);
    if (next) setInput(next);
  }
  return [input, setInput];
}

/**
 * Rep inputs for the NPCs the player has met, keyed by NPC id.
 * @param {readonly import('@game/state/game-state').NPCDefinition[]} allNpcs
 * @param {Readonly<Record<string, NPCState>>} npcStates
 */
function metNpcRepInputs(allNpcs, npcStates) {
  /** @type {Record<string, string>} */
  const inputs = {};
  allNpcs.forEach((npc) => {
    const npcState = npcStates[npc.id];
    if (npcState) inputs[npc.id] = String(npcState.rep);
  });
  return inputs;
}

/**
 * Input values when the panel opens. getPlayer/getShip guard against an
 * uninitialized game; getKarma/getFactionReps always return safe defaults.
 *
 * @param {GameCoordinator} game
 * @returns {{credits: string, debt: string, fuel: string, hull: string,
 *   engine: string, lifeSupport: string, karma: string,
 *   factions: Record<string, string>, npcReps: Record<string, string>}}
 */
function readInitialInputs(game) {
  const player = game.getPlayer();
  const ship = game.getShip();
  if (!player || !ship) {
    return {
      credits: '0',
      debt: '0',
      fuel: '100',
      hull: '100',
      engine: '100',
      lifeSupport: '100',
      karma: '0',
      factions: {
        authorities: '0',
        traders: '0',
        outlaws: '0',
        civilians: '0',
      },
      npcReps: {},
    };
  }
  const factionReps = game.getFactionReps();
  // Existing records only: getNPCState fills in NPCs the player hasn't met
  const npcStates = game.getNPCStates();
  /** @type {Record<string, string>} */
  const npcReps = {};
  game.getAllNPCs().forEach((npc) => {
    npcReps[npc.id] = String(npcStates[npc.id]?.rep ?? npc.initialRep);
  });
  return {
    credits: String(player.credits),
    debt: String(player.debt),
    fuel: String(Math.round(ship.fuel)),
    hull: String(Math.round(ship.hull)),
    engine: String(Math.round(ship.engine)),
    lifeSupport: String(Math.round(ship.lifeSupport)),
    karma: String(game.getKarma()),
    factions: {
      authorities: String(factionReps.authorities || 0),
      traders: String(factionReps.traders || 0),
      outlaws: String(factionReps.outlaws || 0),
      civilians: String(factionReps.civilians || 0),
    },
    npcReps,
  };
}

/**
 * DevAdminPanel - Development admin panel for danger system testing
 *
 * Provides comprehensive controls to modify game state for testing purposes.
 * Includes ship condition, karma, faction reputation, quirks, upgrades,
 * cargo management, and encounter triggers.
 *
 * Only rendered when dev mode is enabled (a dev build with a .dev file; see initDevMode).
 *
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function DevAdminPanel({ onClose }) {
  const ref = useRef(null);
  useClickOutside(ref, onClose);

  const game = useGame();
  const starData = useStarData();
  const allNpcs = game.getAllNPCs();

  // Subscribe to game state changes
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const debt = useInGameEvent(EVENT_NAMES.DEBT_CHANGED);
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const fuelCapacity = useInGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED);
  const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const hiddenCargoEvent = useInGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  const npcs = useInGameEvent(EVENT_NAMES.NPCS_CHANGED);
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factionReps = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  // startEncounter refuses a second encounter, and a throw from a click
  // handler reaches no error boundary
  const encounterOpen = useInGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED) !== null;

  // NPC reputation: selected NPC and input fields keyed by npcId
  const [selectedNpcId, setSelectedNpcId] = useState('');
  const [selectedTeleportSystem, setSelectedTeleportSystem] = useState('');
  const [initial] = useState(() => readInitialInputs(game));
  const [npcRepInputs, setNpcRepInputs] = useMirroredInput(
    npcs,
    (npcStates) => npcStates && metNpcRepInputs(allNpcs, npcStates),
    initial.npcReps
  );

  // Local state for input fields
  const [creditsInput, setCreditsInput] = useMirroredInput(
    credits,
    (v) => (v !== undefined ? String(v) : undefined),
    initial.credits
  );
  const [debtInput, setDebtInput] = useMirroredInput(
    debt,
    (v) => (v !== undefined ? String(v) : undefined),
    initial.debt
  );
  const [fuelInput, setFuelInput] = useMirroredInput(
    fuel,
    (v) => (v !== undefined ? String(Math.round(v)) : undefined),
    initial.fuel
  );
  const [hullInput, setHullInput] = useMirroredInput(
    shipCondition,
    (c) => c && String(Math.round(c.hull)),
    initial.hull
  );
  const [engineInput, setEngineInput] = useMirroredInput(
    shipCondition,
    (c) => c && String(Math.round(c.engine)),
    initial.engine
  );
  const [lifeSupportInput, setLifeSupportInput] = useMirroredInput(
    shipCondition,
    (c) => c && String(Math.round(c.lifeSupport)),
    initial.lifeSupport
  );
  const [karmaInput, setKarmaInput] = useMirroredInput(
    karma,
    (v) => (v !== undefined ? String(v) : undefined),
    initial.karma
  );
  const [factionInputs, setFactionInputs] = useMirroredInput(
    factionReps,
    (reps) =>
      reps &&
      Object.fromEntries(
        FACTION_CONFIG.FACTIONS.map((f) => [f, String(reps[f] || 0)])
      ),
    initial.factions
  );
  const [selectedQuirk, setSelectedQuirk] = useState('');
  const [selectedUpgrade, setSelectedUpgrade] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState(
    /** @type {import('@game/state/game-state').GoodId} */ ('grain')
  );
  const [cargoQuantity, setCargoQuantity] = useState('5');
  const [useHiddenCargo, setUseHiddenCargo] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const currentQuirks = quirks;
  const currentUpgrades = upgrades;
  const currentCargo = cargo;
  const hiddenCargo = hiddenCargoEvent;
  const hasSmugglersPanel = currentUpgrades.includes('smuggler_panels');

  // Available quirks and upgrades (excluding already installed)
  const availableQuirks = Object.entries(SHIP_CONFIG.QUIRKS).filter(
    ([id]) => !currentQuirks.includes(id)
  );
  const availableUpgrades = Object.entries(SHIP_CONFIG.UPGRADES).filter(
    ([id]) => !currentUpgrades.includes(id)
  );

  // Handlers for player resources
  const handleSetCredits = () => {
    const amount = parseInt(creditsInput);
    if (!isNaN(amount) && amount >= 0) {
      game.setCredits(amount);
    }
  };

  const handleSetDebt = () => {
    const amount = parseInt(debtInput);
    if (!isNaN(amount) && amount >= 0) {
      game.setDebt(amount);
    }
  };

  const handleSetFuel = () => {
    const amount = parseInt(fuelInput);
    if (!isNaN(amount) && amount >= 0 && amount <= fuelCapacity) {
      game.setFuel(amount);
    }
  };

  // Handlers for ship condition
  const handleSetHull = () => {
    const amount = parseInt(hullInput);
    if (!isNaN(amount) && amount >= 0 && amount <= 100) {
      const condition = game.getShipCondition();
      game.updateShipCondition(amount, condition.engine, condition.lifeSupport);
    }
  };

  const handleSetEngine = () => {
    const amount = parseInt(engineInput);
    if (!isNaN(amount) && amount >= 0 && amount <= 100) {
      const condition = game.getShipCondition();
      game.updateShipCondition(condition.hull, amount, condition.lifeSupport);
    }
  };

  const handleSetLifeSupport = () => {
    const amount = parseInt(lifeSupportInput);
    if (!isNaN(amount) && amount >= 0 && amount <= 100) {
      const condition = game.getShipCondition();
      game.updateShipCondition(condition.hull, condition.engine, amount);
    }
  };

  const handleRepairAll = () => {
    game.updateShipCondition(100, 100, 100);
    game.setFuel(fuelCapacity);
  };

  // Handlers for karma
  const handleSetKarma = () => {
    const amount = parseInt(karmaInput);
    if (
      !isNaN(amount) &&
      amount >= KARMA_CONFIG.MIN &&
      amount <= KARMA_CONFIG.MAX
    ) {
      game.setKarma(amount);
    }
  };

  /** @param {number} value */
  const handleQuickKarma = (value) => {
    game.setKarma(value);
    setKarmaInput(String(value));
  };

  // Handlers for faction reputation
  /** @param {string} faction */
  const handleSetFactionRep = (faction) => {
    // A missing input parses as NaN, which the check below turns away
    const amount = parseInt(factionInputs[faction] ?? '');
    if (
      !isNaN(amount) &&
      amount >= FACTION_CONFIG.MIN &&
      amount <= FACTION_CONFIG.MAX
    ) {
      game.setFactionRep(faction, amount);
    }
  };

  /**
   * @param {string} faction
   * @param {number} value
   */
  const handleQuickFactionRep = (faction, value) => {
    game.setFactionRep(faction, value);
    setFactionInputs((prev) => ({ ...prev, [faction]: String(value) }));
  };

  // Handlers for NPC reputation
  /** @param {string} npcId */
  const handleSetNpcRep = (npcId) => {
    // A missing input parses as NaN, which the check below turns away
    const amount = parseInt(npcRepInputs[npcId] ?? '');
    if (
      !isNaN(amount) &&
      amount >= REPUTATION_BOUNDS.MIN &&
      amount <= REPUTATION_BOUNDS.MAX
    ) {
      game.setNpcRep(npcId, amount);
    }
  };

  /**
   * @param {string} npcId
   * @param {number} value
   */
  const handleQuickNpcRep = (npcId, value) => {
    game.setNpcRep(npcId, value);
    setNpcRepInputs((prev) => ({ ...prev, [npcId]: String(value) }));
  };

  // Handlers for quirks
  const handleAddQuirk = () => {
    if (selectedQuirk) {
      game.addQuirk(selectedQuirk);
      setSelectedQuirk('');
    }
  };

  /** @param {string} quirkId */
  const handleRemoveQuirk = (quirkId) => {
    game.removeQuirk(quirkId);
  };

  // Handlers for upgrades
  const handleAddUpgrade = () => {
    if (selectedUpgrade) {
      game.addUpgrade(selectedUpgrade);
      setSelectedUpgrade('');
    }
  };

  /** @param {string} upgradeId */
  const handleRemoveUpgrade = (upgradeId) => {
    game.removeUpgrade(upgradeId);
  };

  // Handlers for cargo
  const handleAddCargo = () => {
    const qty = parseInt(cargoQuantity);
    if (!isNaN(qty) && qty > 0 && selectedCommodity) {
      const currentSystem = game.getCurrentSystem();
      const daysElapsed = game.getDaysElapsed();
      const ship = game.getShip();
      const newCargoItem = {
        good: selectedCommodity,
        qty,
        buyPrice: 50, // Default price for testing
        buySystem: currentSystem.id,
        buyDate: daysElapsed,
      };

      // The ship's own stacking rule, on a copy: the owners write the new hold
      /** @param {readonly CargoStack[]} hold */
      const addTo = (hold) => {
        const next = hold.map((c) => ({ ...c }));
        game.addToCargoArray(next, newCargoItem, qty);
        return next;
      };
      if (useHiddenCargo && hasSmugglersPanel) {
        game.updateHiddenCargo(addTo(ship.hiddenCargo || []));
      } else {
        game.updateCargo(addTo(ship.cargo));
      }
      game.markDirty();
    }
  };

  const handleClearCargo = () => {
    game.updateCargo([]);
    game.clearHiddenCargo();
    game.markDirty();
  };

  // Calculate danger state display values
  const getDangerStateDisplay = () => {
    const currentSystem = game.getCurrentSystem();
    if (currentSystem == null) return null;

    const dangerZone = game.getDangerZone(currentSystem.id);
    const pirateChance = game.calculatePirateEncounterChance(currentSystem.id);
    const inspectionChance = game.calculateInspectionChance(currentSystem.id);

    return {
      dangerZone,
      pirateChance: (pirateChance * 100).toFixed(1),
      inspectionChance: (inspectionChance * 100).toFixed(1),
      dangerFlags: game.getDangerFlags(),
    };
  };

  const dangerState = getDangerStateDisplay();

  // The jump trigger's own generator builds each payload, so the encounter
  // panels see what they see in play
  /**
   * @param {string} generator
   * @param {Parameters<GameCoordinator['buildEncounter']>[1]} [rolls]
   */
  const triggerEncounter = (generator, rolls) => {
    const data = game.buildEncounter(generator, rolls);
    if (data) game.startEncounter(data);
  };

  const handleTriggerPirate = () => triggerEncounter('pirate');

  const handleTriggerInspection = () => triggerEncounter('inspection');

  const handleTriggerMechanicalFailure = () => {
    const condition = game.getShipCondition();
    // Today's seeded roll may miss, so the failure is forced, with the
    // failing system's condition as its severity, as a rolled one has
    /** @type {import('@game/state/managers/mechanical-failure.js').MechanicalFailure} */
    const mechanicalResult =
      condition.hull < FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD
        ? { type: 'hull_breach', severity: condition.hull }
        : condition.lifeSupport <
            FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD
          ? { type: 'life_support', severity: condition.lifeSupport }
          : { type: 'engine_failure', severity: condition.engine };

    triggerEncounter('mechanical_failure', { mechanicalResult });
  };

  const handleTriggerDistressCall = () => triggerEncounter('distress_call');

  return (
    <div
      id="dev-admin-panel"
      className={styles.devAdminPanel}
      ref={ref}
      data-panel
    >
      <div className={styles.devAdminHeader}>
        <h2>🔧 Dev Admin Panel</h2>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close dev admin panel"
        >
          ×
        </button>
      </div>

      {/* Player Resources Section */}
      <div className={styles.devAdminSection}>
        <h3>Player Resources</h3>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-credits">Credits:</label>
          <input
            id="dev-admin-credits"
            type="number"
            value={creditsInput}
            onChange={(e) => setCreditsInput(e.target.value)}
            min="0"
          />
          <button onClick={handleSetCredits}>Set</button>
        </div>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-debt">Debt:</label>
          <input
            id="dev-admin-debt"
            type="number"
            value={debtInput}
            onChange={(e) => setDebtInput(e.target.value)}
            min="0"
          />
          <button onClick={handleSetDebt}>Set</button>
        </div>
      </div>

      {/* Ship Condition Section */}
      <div className={styles.devAdminSection}>
        <h3>Ship Condition</h3>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-hull">Hull (%):</label>
          <input
            id="dev-admin-hull"
            type="number"
            value={hullInput}
            onChange={(e) => setHullInput(e.target.value)}
            min="0"
            max="100"
          />
          <button onClick={handleSetHull}>Set</button>
        </div>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-engine">Engine (%):</label>
          <input
            id="dev-admin-engine"
            type="number"
            value={engineInput}
            onChange={(e) => setEngineInput(e.target.value)}
            min="0"
            max="100"
          />
          <button onClick={handleSetEngine}>Set</button>
        </div>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-life-support">Life Support (%):</label>
          <input
            id="dev-admin-life-support"
            type="number"
            value={lifeSupportInput}
            onChange={(e) => setLifeSupportInput(e.target.value)}
            min="0"
            max="100"
          />
          <button onClick={handleSetLifeSupport}>Set</button>
        </div>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-fuel">Fuel:</label>
          <input
            id="dev-admin-fuel"
            type="number"
            value={fuelInput}
            onChange={(e) => setFuelInput(e.target.value)}
            min="0"
            max={fuelCapacity}
          />
          <button onClick={handleSetFuel}>Set</button>
        </div>
        <button className={styles.devAdminActionBtn} onClick={handleRepairAll}>
          Repair All Systems to 100%
        </button>
      </div>

      {/* Karma Section */}
      <div className={styles.devAdminSection}>
        <h3>Karma</h3>
        <div className={styles.devAdminControl}>
          <label htmlFor="dev-admin-karma">Karma:</label>
          <input
            id="dev-admin-karma"
            type="number"
            value={karmaInput}
            onChange={(e) => setKarmaInput(e.target.value)}
            min="-100"
            max="100"
          />
          <button onClick={handleSetKarma}>Set</button>
        </div>
        <div className={styles.devAdminQuickButtons}>
          <button onClick={() => handleQuickKarma(KARMA_CONFIG.MIN)}>
            -100
          </button>
          <button onClick={() => handleQuickKarma(0)}>0</button>
          <button onClick={() => handleQuickKarma(KARMA_CONFIG.MAX)}>
            +100
          </button>
        </div>
      </div>

      {/* Faction Reputation Section */}
      <div className={styles.devAdminSection}>
        <h3>Faction Reputation</h3>
        {FACTION_CONFIG.FACTIONS.map((faction) => (
          <div key={faction} className={styles.devAdminFactionRow}>
            <div className={styles.devAdminControl}>
              <label>{faction}:</label>
              <input
                type="number"
                value={factionInputs[faction]}
                onChange={(e) =>
                  setFactionInputs((prev) => ({
                    ...prev,
                    [faction]: e.target.value,
                  }))
                }
                min="-100"
                max="100"
              />
              <button onClick={() => handleSetFactionRep(faction)}>Set</button>
            </div>
            <div className={styles.devAdminQuickButtons}>
              <button
                onClick={() =>
                  handleQuickFactionRep(faction, FACTION_CONFIG.MIN)
                }
              >
                -100
              </button>
              <button onClick={() => handleQuickFactionRep(faction, 0)}>
                0
              </button>
              <button
                onClick={() =>
                  handleQuickFactionRep(faction, FACTION_CONFIG.MAX)
                }
              >
                +100
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* NPC Reputation Section */}
      <div className={styles.devAdminSection}>
        <h3>NPC Reputation</h3>
        <div className={styles.devAdminControl}>
          <CustomSelect
            variant="dev-admin"
            value={selectedNpcId}
            onChange={(val) => setSelectedNpcId(val)}
            placeholder="Select NPC..."
            aria-label="NPC"
            options={[...allNpcs]
              .sort((a, b) =>
                npcName(a.id).localeCompare(npcName(b.id), undefined, {
                  sensitivity: 'base',
                })
              )
              .map((npc) => ({
                value: npc.id,
                label: `${npcName(npc.id)} — ${npcRole(npc.id)}`,
              }))}
          />
        </div>
        {selectedNpcId &&
          (() => {
            const npc = allNpcs.find((n) => n.id === selectedNpcId);
            // The select lists only allNpcs, so a miss is a bug
            if (!npc) throw new Error(`Unknown NPC ${selectedNpcId}`);
            const rep = parseInt(npcRepInputs[selectedNpcId] ?? '') || 0;
            const current = Object.values(REPUTATION_TIERS).find(
              (t) => rep >= t.min && rep <= t.max
            );
            const tierLabel = current ? npcTierName(current) : 'Unknown';
            return (
              <div className={styles.devAdminFactionRow}>
                <div className={styles.devAdminNpcLabel}>
                  {npcName(npc.id)}{' '}
                  <span className={styles.devAdminNpcTier}>
                    {rep} ({tierLabel})
                  </span>
                </div>
                <div className={styles.devAdminControl}>
                  <input
                    type="number"
                    value={npcRepInputs[selectedNpcId] || '0'}
                    onChange={(e) =>
                      setNpcRepInputs((prev) => ({
                        ...prev,
                        [selectedNpcId]: e.target.value,
                      }))
                    }
                    min="-100"
                    max="100"
                  />
                  <button onClick={() => handleSetNpcRep(selectedNpcId)}>
                    Set
                  </button>
                </div>
                <div className={`${styles.devAdminQuickButtons} ${styles.npc}`}>
                  {Object.entries(REPUTATION_TIERS).map(([tierKey, tier]) => (
                    <button
                      key={tierKey}
                      onClick={() =>
                        handleQuickNpcRep(
                          selectedNpcId,
                          // The presets are built from REPUTATION_TIERS' keys
                          /** @type {number} */ (
                            REPUTATION_TIER_PRESETS[tierKey]
                          )
                        )
                      }
                    >
                      {npcTierName(tier)}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
      </div>

      {/* Teleport Section */}
      <div className={styles.devAdminSection}>
        <h3>Teleport</h3>
        <div className={styles.devAdminControl}>
          <CustomSelect
            variant="dev-admin"
            value={selectedTeleportSystem}
            onChange={(val) => setSelectedTeleportSystem(val)}
            placeholder="Select star..."
            aria-label="Teleport destination"
            options={[...starData]
              .filter(
                (s) => s.r === 1 || s.id === ENDGAME_CONFIG.DELTA_PAVONIS_ID
              )
              .sort((a, b) =>
                starName(a.id).localeCompare(starName(b.id), undefined, {
                  sensitivity: 'base',
                })
              )
              .map((star) => ({
                value: String(star.id),
                label: `${starName(star.id)}${star.id === ENDGAME_CONFIG.DELTA_PAVONIS_ID ? ' (endgame)' : ''}`,
              }))}
          />
          <button
            onClick={() => {
              if (selectedTeleportSystem !== '') {
                game.devTeleport(Number(selectedTeleportSystem));
              }
            }}
          >
            Go
          </button>
        </div>
      </div>

      {/* Ship Quirks Section */}
      <div className={styles.devAdminSection}>
        <h3>Ship Quirks</h3>
        <div className={styles.devAdminList}>
          {currentQuirks.map((quirkId) => {
            const quirk = game.getQuirkDefinition(quirkId);
            return (
              <div key={quirkId} className={styles.devAdminListItem}>
                <span
                  title={[
                    quirkText(quirkId).description,
                    ...formatShipEffects(quirk?.effects),
                  ]
                    .filter(Boolean)
                    .join('\n')}
                >
                  {quirkText(quirkId).name}
                </span>
                <button onClick={() => handleRemoveQuirk(quirkId)}>×</button>
              </div>
            );
          })}
          {currentQuirks.length === 0 && (
            <div className={styles.devAdminEmpty}>No quirks installed</div>
          )}
        </div>
        {availableQuirks.length > 0 && (
          <div className={styles.devAdminControl}>
            <CustomSelect
              variant="dev-admin"
              value={selectedQuirk}
              onChange={(val) => setSelectedQuirk(val)}
              placeholder="Select quirk..."
              aria-label="Quirk"
              options={availableQuirks.map(([quirkId]) => ({
                value: quirkId,
                label: quirkText(quirkId).name,
              }))}
            />
            <button onClick={handleAddQuirk} disabled={!selectedQuirk}>
              Add
            </button>
          </div>
        )}
      </div>

      {/* Ship Upgrades Section */}
      <div className={styles.devAdminSection}>
        <h3>Ship Upgrades</h3>
        <div className={styles.devAdminList}>
          {currentUpgrades.map((upgradeId) => {
            const upgrade = getUpgradeDefinition(upgradeId);
            return (
              <div key={upgradeId} className={styles.devAdminListItem}>
                <span
                  title={[
                    upgradeText(upgradeId).description,
                    ...formatShipEffects(upgrade?.effects),
                  ]
                    .filter(Boolean)
                    .join('\n')}
                >
                  {upgradeText(upgradeId).name}
                </span>
                <button onClick={() => handleRemoveUpgrade(upgradeId)}>
                  ×
                </button>
              </div>
            );
          })}
          {currentUpgrades.length === 0 && (
            <div className={styles.devAdminEmpty}>No upgrades installed</div>
          )}
        </div>
        {availableUpgrades.length > 0 && (
          <div className={styles.devAdminControl}>
            <CustomSelect
              variant="dev-admin"
              value={selectedUpgrade}
              onChange={(val) => setSelectedUpgrade(val)}
              placeholder="Select upgrade..."
              aria-label="Upgrade"
              options={availableUpgrades.map(([upgradeId]) => ({
                value: upgradeId,
                label: upgradeText(upgradeId).name,
              }))}
            />
            <button onClick={handleAddUpgrade} disabled={!selectedUpgrade}>
              Add
            </button>
          </div>
        )}
      </div>

      {/* Cargo Management Section */}
      <div className={styles.devAdminSection}>
        <h3>Cargo Management</h3>
        <div className={styles.devAdminCargoDisplay}>
          <div className={styles.devAdminCargoHeader}>Regular Cargo:</div>
          {currentCargo.length > 0 ? (
            currentCargo.map((item, idx) => (
              <div key={idx} className={styles.devAdminCargoItem}>
                {item.good}: {item.qty} @ {formatCredits(item.buyPrice ?? 0)}
              </div>
            ))
          ) : (
            <div className={styles.devAdminEmpty}>Empty</div>
          )}
          {hasSmugglersPanel && (
            <>
              <div className={styles.devAdminCargoHeader}>Hidden Cargo:</div>
              {hiddenCargo.length > 0 ? (
                hiddenCargo.map((item, idx) => (
                  <div
                    key={idx}
                    className={`${styles.devAdminCargoItem} ${styles.hidden}`}
                  >
                    {item.good}: {item.qty} @{' '}
                    {formatCredits(item.buyPrice ?? 0)}
                  </div>
                ))
              ) : (
                <div className={styles.devAdminEmpty}>Empty</div>
              )}
            </>
          )}
        </div>
        <div className={styles.devAdminControl}>
          <CustomSelect
            variant="dev-admin"
            value={selectedCommodity}
            // The options are COMMODITY_TYPES, so the value is one of them
            onChange={(val) =>
              setSelectedCommodity(
                /** @type {import('@game/state/game-state').GoodId} */ (val)
              )
            }
            aria-label="Commodity"
            options={COMMODITY_TYPES.map((type) => ({
              value: type,
              label: type,
            }))}
          />
          <input
            type="number"
            value={cargoQuantity}
            onChange={(e) => setCargoQuantity(e.target.value)}
            min="1"
            max="50"
            style={{ width: '60px' }}
            aria-label="Cargo quantity"
          />
          <button onClick={handleAddCargo} aria-label="Add cargo">
            Add
          </button>
        </div>
        {hasSmugglersPanel && (
          <div className={styles.devAdminCheckbox}>
            <label>
              <input
                type="checkbox"
                checked={useHiddenCargo}
                onChange={(e) => setUseHiddenCargo(e.target.checked)}
              />
              Add to hidden cargo
            </label>
          </div>
        )}
        <button
          className={`${styles.devAdminActionBtn} ${styles.danger}`}
          onClick={handleClearCargo}
        >
          Clear All Cargo
        </button>
      </div>

      {/* Encounter Triggers Section */}
      <div className={styles.devAdminSection}>
        <h3>Trigger Encounters</h3>
        {encounterOpen && (
          <div className={styles.devAdminEmpty}>Encounter open</div>
        )}
        <div className={styles.devAdminEncounterButtons}>
          <button onClick={handleTriggerPirate} disabled={encounterOpen}>
            🏴‍☠️ Pirate
          </button>
          <button onClick={handleTriggerInspection} disabled={encounterOpen}>
            🔍 Inspection
          </button>
          <button
            onClick={handleTriggerMechanicalFailure}
            disabled={encounterOpen}
          >
            ⚙️ Mech Failure
          </button>
          <button onClick={handleTriggerDistressCall} disabled={encounterOpen}>
            🆘 Distress Call
          </button>
        </div>
      </div>

      {/* Danger State Display Section */}
      {dangerState && (
        <div className={styles.devAdminSection}>
          <h3>Danger State</h3>
          <div className={styles.devAdminStateDisplay}>
            <div className={styles.devAdminStateRow}>
              <span>Danger Zone:</span>
              <span className={styles[`zone-${dangerState.dangerZone}`]}>
                {dangerState.dangerZone}
              </span>
            </div>
            <div className={styles.devAdminStateRow}>
              <span>Pirate Chance:</span>
              <span>{dangerState.pirateChance}%</span>
            </div>
            <div className={styles.devAdminStateRow}>
              <span>Inspection Chance:</span>
              <span>{dangerState.inspectionChance}%</span>
            </div>
            {Object.keys(dangerState.dangerFlags).length > 0 && (
              <div className={styles.devAdminFlags}>
                <span>Flags:</span>
                <span>
                  {Object.entries(dangerState.dangerFlags)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Endgame Section */}
      <div className={styles.devAdminSection}>
        <h3>Endgame</h3>
        <div className={styles.devAdminEncounterButtons}>
          <button
            onClick={() =>
              game.emit(EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED, Date.now())
            }
          >
            Preview Epilogue
          </button>
        </div>
      </div>

      {/* Panel Preview Section */}
      <div className={styles.devAdminSection}>
        <h3>Panel Preview</h3>
        <div className={styles.devAdminEncounterButtons}>
          <button onClick={() => setShowPreview(true)}>
            Preview All Panels
          </button>
        </div>
      </div>

      <div className={styles.devAdminWarning}>
        ⚠ Dev Mode Only - Not visible in production
      </div>

      {showPreview && <DevPanelPreview onClose={() => setShowPreview(false)} />}
    </div>
  );
}
