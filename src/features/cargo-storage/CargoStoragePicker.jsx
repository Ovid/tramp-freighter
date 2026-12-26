/**
 * @fileoverview The cargo picker that a dialogue opens when an NPC stores or
 * returns cargo.
 */

import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { TRADE_DISPLAY_EVENTS } from '@game/state/managers/trading.js';
import { totalUnits } from '@game/utils/cargo-space.js';
import { goodName } from '@game/utils/display-names.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent.js';
import { useT } from '@hooks/useLocale.js';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import modalStyles from '@components/styles/modal.module.css';
import { formatStackQtyAndPrice } from '@features/cargo/cargoUtils.js';

import {
  buildSelections,
  remainingLimit,
  rowMax,
  selectedTotal,
  setRowQty,
} from './cargoStorageUtils.js';

import styles from './CargoStoragePicker.module.css';

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

/**
 * Only collects selections: DialoguePanel passes them to the dialogue engine,
 * which runs the store or retrieve.
 *
 * @param {Object} props
 * @param {'store'|'retrieve'} props.mode
 * @param {string} props.npcId
 * @param {string} props.npcName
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
  const t = useT();
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const npcs = useInGameEvent(EVENT_NAMES.NPCS_CHANGED);
  // The room left in the hold also moves with passengers and upgrades
  useGameEvents(TRADE_DISPLAY_EVENTS);
  const [quantities, setQuantities] = useState(
    /** @type {import('./cargoStorageUtils.js').Quantities} */ ({})
  );

  const isStore = mode === 'store';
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
    emptyMessage = t('cargo.storage.emptyStore');
  } else if (!isStore && limit === 0) {
    emptyMessage = t('cargo.storage.emptyRetrieve');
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
            const name = goodName(stack.good);
            const labelParams = {
              mode,
              good: name,
              price: stack.buyPrice ?? 0,
            };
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
                      aria-label={t('cargo.storage.oneLess', labelParams)}
                      disabled={qty === 0}
                      onClick={() => change(index, stack, qty - 1)}
                    >
                      −
                    </button>
                    <span className={styles.pickerQty}>{qty}</span>
                    <button
                      type="button"
                      aria-label={t('cargo.storage.oneMore', labelParams)}
                      disabled={qty >= max}
                      onClick={() => change(index, stack, qty + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={t('cargo.storage.asManyAsFit', labelParams)}
                      disabled={qty >= max}
                      onClick={() => change(index, stack, max)}
                    >
                      {t('cargo.storage.max')}
                    </button>
                  </div>
                ) : (
                  <span>{t('cargo.storage.jobCargo')}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className={styles.cargoStorageFooter}>
        <p aria-live="polite">
          {isStore
            ? t('cargo.storage.selectedStore', {
                selected,
                limit,
                stored: storedUnits,
              })
            : t('cargo.storage.selectedRetrieve', { selected, limit })}
        </p>
        {isStore && (
          <p className={styles.cargoStorageWarning}>
            {t('cargo.storage.favorWarning', {
              npc: npcName,
              days: NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS,
            })}
          </p>
        )}
        <div className={modalStyles.modalActions}>
          <button
            type="button"
            className={modalStyles.modalCancel}
            onClick={onCancel}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className={modalStyles.modalConfirm}
            disabled={selected === 0}
            onClick={() => onConfirm(buildSelections(quantities))}
          >
            {t('cargo.storage.confirm', { mode, count: selected })}
          </button>
        </div>
      </div>
    </div>
  );
}
