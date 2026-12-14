import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { NPC_BENEFITS_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  formatCargoDisplayName,
  pluralizeUnit,
} from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent.js';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import modalStyles from '@components/styles/modal.module.css';
import { formatStackQtyAndPrice } from '@features/cargo/cargoUtils.js';

import {
  buildSelections,
  remainingLimit,
  rowMax,
  selectedTotal,
  setRowQty,
  totalUnits,
} from './cargoStorageUtils.js';

import styles from './CargoStoragePicker.module.css';

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

/**
 * Lets the player choose which cargo to store with, or retrieve from, an NPC.
 * Only collects selections: DialoguePanel passes them to the dialogue engine,
 * which runs the store or retrieve.
 *
 * @param {Object} props
 * @param {'store'|'retrieve'} props.mode
 * @param {string} props.npcId
 * @param {string} props.npcName - Display name from npc-data
 * @param {(selections: { stackIndex: number, qty: number }[]) => void} props.onConfirm
 * @param {() => void} props.onCancel
 */
export function CargoStoragePicker({
  mode,
  npcId,
  npcName,
  onConfirm,
  onCancel,
}) {
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED) ?? [];
  const npcs = useInGameEvent(EVENT_NAMES.NPCS_CHANGED) ?? {};
  const [quantities, setQuantities] = useState(
    /** @type {import('./cargoStorageUtils.js').Quantities} */ ({})
  );

  const isStore = mode === 'store';
  const verb = isStore ? 'Store' : 'Retrieve';
  const storedCargo = npcs[npcId]?.storedCargo ?? [];
  const storedUnits = totalUnits(storedCargo);
  const stacks = isStore ? cargo : storedCargo;
  const limit = isStore
    ? remainingLimit(NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT, storedUnits)
    : remainingLimit(game.getCargoRemaining(), 0);
  const selected = selectedTotal(quantities);
  /** @param {CargoStack} stack */
  const canMove = (stack) => !(isStore && stack.missionId);

  let emptyMessage = null;
  if (isStore && (limit === 0 || !stacks.some(canMove))) {
    emptyMessage = 'No cargo you can store';
  } else if (!isStore && limit === 0) {
    emptyMessage = 'No room in your hold';
  }

  /**
   * @param {number} index
   * @param {CargoStack} stack
   * @param {number} qty
   */
  const change = (index, stack, qty) =>
    setQuantities((current) =>
      setRowQty(current, index, qty, rowMax(stack, index, current, limit))
    );

  return (
    <div className={styles.cargoStoragePicker}>
      {emptyMessage ? (
        <p className={styles.cargoEmpty}>{emptyMessage}</p>
      ) : (
        <div className={styles.cargoList}>
          {stacks.map((stack, index) => {
            const name = formatCargoDisplayName(stack.good);
            const price = stack.buyPrice ?? 0;
            const label = `${name} bought at ${price.toLocaleString()} credits`;
            const qty = quantities[index] ?? 0;
            const max = rowMax(stack, index, quantities, limit);
            return (
              <div key={index} className={styles.cargoStack}>
                <div className={styles.stackInfo}>
                  <div className={styles.stackName}>
                    <GoodIcon good={stack.good} />
                    {name}
                  </div>
                  <div className={styles.stackDetails}>
                    {formatStackQtyAndPrice(stack)}
                  </div>
                </div>
                {canMove(stack) ? (
                  <div
                    className={`${styles.stackActions} ${styles.pickerControls}`}
                  >
                    <button
                      type="button"
                      aria-label={`${verb} one less ${label}`}
                      disabled={qty === 0}
                      onClick={() => change(index, stack, qty - 1)}
                    >
                      −
                    </button>
                    <span className={styles.pickerQty}>{qty}</span>
                    <button
                      type="button"
                      aria-label={`${verb} one more ${label}`}
                      disabled={qty >= max}
                      onClick={() => change(index, stack, qty + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={`${verb} as many ${label} as fit`}
                      disabled={qty >= max}
                      onClick={() => change(index, stack, max)}
                    >
                      Max
                    </button>
                  </div>
                ) : (
                  <span>Job Cargo (cannot be stored)</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className={styles.cargoStorageFooter}>
        <p aria-live="polite">
          {isStore
            ? `Selected: ${selected} / ${limit} (${storedUnits} already stored)`
            : `Selected: ${selected} / ${limit} (hold space)`}
        </p>
        {isStore && (
          <p className={styles.cargoStorageWarning}>
            {`Storing uses ${npcName}'s favor: no more storage or loans from them for ${NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS} days.`}
          </p>
        )}
        <div className={modalStyles.modalActions}>
          <button
            type="button"
            className={modalStyles.modalCancel}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className={modalStyles.modalConfirm}
            disabled={selected === 0}
            onClick={() => onConfirm(buildSelections(quantities))}
          >
            {`${verb} ${pluralizeUnit(selected)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
