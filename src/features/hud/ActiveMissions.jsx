/**
 * @fileoverview The HUD's list of jobs in progress and the Tanaka quest, where
 * a job can be abandoned.
 */

import { useState } from 'react';

import { useGame } from '@context/GameContext';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { ABANDON_PREVIEW_EVENTS } from '@game/state/managers/mission.js';
import { TANAKA_MISSION_DISPLAY_EVENTS } from '@game/state/managers/quest-manager.js';
import { totalUnits } from '@game/utils/cargo-space.js';
import { goodName, starName } from '@game/utils/display-names.js';
import { daysUntilDeadline } from '@game/utils/mission-deadlines.js';
import { npcName } from '@game/utils/npc-text.js';
import { isIllegalMissionCargo } from '@game/utils/restricted-goods.js';
import { capitalizeFirst, formatCredits } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';
import { getLocale } from '@i18n/index.js';

import { ConfirmModal } from '@components/Modal';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';

import styles from './ActiveMissions.module.css';

/**
 * Returns null for a job that asks for no cargo. Cargo with a `missionId`
 * doesn't count as held.
 *
 * @param {import('@game/state/game-state').Mission} mission
 * @param {readonly import('@game/state/game-state').CargoStack[]} cargo
 */
function getCargoProgress(mission, cargo) {
  if (!mission.requirements?.cargo || !mission.requirements?.quantity) {
    return null;
  }
  const held = totalUnits(
    cargo.filter((c) => c.good === mission.requirements.cargo && !c.missionId)
  );
  return {
    good: mission.requirements.cargo,
    held,
    needed: mission.requirements.quantity,
    complete: held >= mission.requirements.quantity,
  };
}

export function ActiveMissions() {
  const t = useT();
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const daysElapsed = useInGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const [missionToAbandon, setMissionToAbandon] = useState(
    /** @type {import('@game/state/game-state').Mission|null} */ (null)
  );
  const game = useGame();
  const starData = useStarData();

  useGameEvents(ABANDON_PREVIEW_EVENTS);
  useGameEvents(TANAKA_MISSION_DISPLAY_EVENTS);
  const tanakaMission = game.getTanakaMissionDisplay();

  if (!missions.active.length && !tanakaMission) return null;

  const handleAbandonConfirm = () => {
    if (missionToAbandon) {
      game.abandonMission(missionToAbandon.id);
      setMissionToAbandon(null);
    }
  };

  const abandonMessage = (() => {
    if (!missionToAbandon) return '';
    const preview = game.previewAbandonMission(missionToAbandon.id);
    if (!preview) return '';
    const terms = [];
    if (preview.fee > 0) {
      terms.push(
        t('hud.activeMissions.abandon.fee', { fee: formatCredits(preview.fee) })
      );
    }
    const { bannedFrom } = preview;
    if (bannedFrom !== null && starData.some((s) => s.id === bannedFrom)) {
      terms.push(
        t('hud.activeMissions.abandon.ban', {
          giver: starName(bannedFrom),
          days: MISSION_CONFIG.BOARD_BAN_DAYS,
        })
      );
    }
    const directionOf = (/** @type {number} */ amount) =>
      amount < 0 ? 'drops' : 'rises';
    for (const [faction, amount] of Object.entries(preview.faction)) {
      if (amount === 0) continue;
      terms.push(
        t('hud.activeMissions.abandon.faction', {
          faction,
          direction: directionOf(amount),
          amount: Math.abs(amount),
        })
      );
    }
    for (const [npcId, amount] of Object.entries(preview.rep)) {
      const npc = game.getAllNPCs().find((n) => n.id === npcId);
      if (!npc || amount === 0) continue;
      terms.push(
        t('hud.activeMissions.abandon.npc', {
          name: npcName(npc.id),
          direction: directionOf(amount),
          amount: Math.abs(amount),
        })
      );
    }
    if (preview.karma !== 0) {
      terms.push(
        t('hud.activeMissions.abandon.karma', {
          direction: directionOf(preview.karma),
          amount: Math.abs(preview.karma),
        })
      );
    }
    const question = t('hud.activeMissions.abandon.question', {
      title: missionText(missionToAbandon).title,
    });
    if (!terms.length) return question;
    // These terms are whole clauses: English keeps the comma before "and"
    // even for two, which Intl.ListFormat drops
    const list =
      terms.length === 2
        ? t('hud.activeMissions.abandon.twoTerms', {
            first: terms[0],
            second: terms[1],
          })
        : new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(
            terms
          );
    return t('hud.activeMissions.abandon.message', {
      question,
      terms: capitalizeFirst(list),
    });
  })();

  return (
    <div className={styles.activeMissionsHud}>
      <h2>{t('hud.activeMissions.heading')}</h2>
      {tanakaMission && (
        <div className={styles.missionHudItem}>
          <span className={styles.missionHudQuestLabel}>
            {t('hud.activeMissions.quest')}
          </span>
          <div className={styles.missionHudTitle}>{tanakaMission.title}</div>
          {tanakaMission.progress && (
            <div className={styles.missionHudCargo}>
              {tanakaMission.progress}
            </div>
          )}
          <div className={styles.missionHudDeadline}>
            {t('hud.activeMissions.ongoing')}
          </div>
        </div>
      )}
      {missions.active.map((mission) => {
        const daysRemaining = daysUntilDeadline(mission, daysElapsed);
        const isUrgent = daysRemaining <= 2;
        const cargoProgress = getCargoProgress(mission, cargo);

        return (
          <div
            key={mission.id}
            className={`${styles.missionHudItem}${isUrgent ? ` ${styles.urgent}` : ''}`}
          >
            <div className={styles.missionHudTitle}>
              {missionText(mission).title}
            </div>
            <div className={styles.missionHudDestination}>
              {t('hud.activeMissions.destination', {
                destination: starName(mission.requirements.destination),
              })}
            </div>
            {cargo.some(
              (c) => c.missionId === mission.id && isIllegalMissionCargo(c)
            ) && (
              <div className={styles.missionHudRumor}>
                {t('hud.activeMissions.rumors')}
              </div>
            )}
            {cargoProgress && (
              <div
                className={`${styles.missionHudCargo}${cargoProgress.complete ? ` ${styles.complete}` : ''}`}
              >
                <GoodIcon good={cargoProgress.good} />
                {t('hud.activeMissions.cargoProgress', {
                  held: cargoProgress.held,
                  needed: cargoProgress.needed,
                  good: goodName(cargoProgress.good),
                })}
                {cargoProgress.complete ? ' \u2713' : ''}
              </div>
            )}
            <div className={styles.missionHudDeadline}>
              {daysRemaining > 0
                ? t('hud.activeMissions.daysRemaining', { days: daysRemaining })
                : daysRemaining === 0
                  ? t('hud.activeMissions.dueToday')
                  : t('hud.activeMissions.expired')}
            </div>
            {mission.abandonable !== false && (
              <button
                className={styles.missionAbandonBtn}
                onClick={() => setMissionToAbandon(mission)}
              >
                {t('hud.activeMissions.abandon.confirm')}
              </button>
            )}
          </div>
        );
      })}
      <ConfirmModal
        isOpen={Boolean(missionToAbandon)}
        onConfirm={handleAbandonConfirm}
        onCancel={() => setMissionToAbandon(null)}
        title={t('hud.activeMissions.abandon.title')}
        message={abandonMessage}
        confirmText={t('hud.activeMissions.abandon.confirm')}
        cancelText={t('hud.activeMissions.abandon.keep')}
      />
    </div>
  );
}
