/**
 * @fileoverview What the player sees when the ship is lost: the rescue and its
 * bill, or the captain's death in hard mode. The game has already applied
 * everything listed here.
 */

import { useRef } from 'react';
import { createPortal } from 'react-dom';

import { useGame } from '@context/GameContext.jsx';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { SHIP_LOSS_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { goodName, starName } from '@game/utils/display-names.js';
import { npcName } from '@game/utils/npc-text.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useFocusTrap } from '@hooks/useFocusTrap.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useLocale, useT } from '@hooks/useLocale.js';
import { unitList } from '@i18n/index.js';

import { Button } from '@components/Button.jsx';
import { CareerStats } from '@components/CareerStats.jsx';
import statStyles from '@components/CareerStats.module.css';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import endgameStyles from '@features/endgame/endgame.module.css';

import styles from './ShipLossScreen.module.css';

/**
 * @typedef {import('@game/state/game-state').ShipLoss} ShipLoss
 * @typedef {import('@game/state/game-state').RescueBill} RescueBill
 */

const CAUSE_KEYS = /** @type {const} */ ({
  jump: 'shipLoss.cause.jump',
  flee_pirates: 'shipLoss.cause.fleePirates',
  fight_pirates: 'shipLoss.cause.fightPirates',
  flee_customs: 'shipLoss.cause.fleeCustoms',
});

const SYSTEM_ART = {
  hull: 'failure_hull_breach',
  engine: 'failure_engine_failure',
  lifeSupport: 'failure_life_support',
};

/**
 * @param {Object} props
 * @param {ShipLoss} props.loss
 * @param {() => void} props.onContinue - After a rescue
 * @param {() => void} props.onReturnToTitle - After a death
 */
export function ShipLossScreen({ loss, onContinue, onReturnToTitle }) {
  const t = useT();
  /** @type {import('react').RefObject<HTMLDivElement>} */
  const screenRef = useRef(null);
  // The HUD and the map are still there behind it
  useFocusTrap(screenRef);
  const { rescue } = loss;
  const system = starName(loss.systemId);

  // In a portal, to be drawn over a dialog the player opened during the jump:
  // the focus trap takes the keyboard from that dialog
  return createPortal(
    <div
      id="ship-loss"
      ref={screenRef}
      className={styles.shipLoss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ship-loss-title"
    >
      <div className={styles.panel}>
        <Portrait
          src={getPortraitUrl('scene', SYSTEM_ART[loss.system])}
          className={endgameStyles.endgameHero}
        />
        <h2
          id="ship-loss-title"
          className={styles.title}
          tabIndex={-1}
          data-autofocus
        >
          {t(rescue ? 'shipLoss.rescued.title' : 'shipLoss.died.title')}
        </h2>
        <p>{t('shipLoss.system', { system: loss.system })}</p>
        <p>{t(CAUSE_KEYS[loss.cause], { system })}</p>
        {rescue ? (
          <Rescue rescue={rescue} onContinue={onContinue} />
        ) : (
          <Death system={system} onReturnToTitle={onReturnToTitle} />
        )}
      </div>
    </div>,
    document.body
  );
}

/** @param {{ rescue: RescueBill, onContinue: () => void }} props */
function Rescue({ rescue, onContinue }) {
  const t = useT();
  const list = unitList(useLocale());

  return (
    <>
      <p>{t('shipLoss.rescued.tow')}</p>
      <h3>{t('shipLoss.bill.title')}</h3>
      <div className={statStyles.statsGrid}>
        {rescue.cargo.length > 0 && (
          <Row label={t('shipLoss.bill.cargo')}>
            {rescue.cargo.map(({ good, qty }) => (
              <span key={good} className={styles.line}>
                {t('shipLoss.bill.cargoItem', { good: goodName(good), qty })}
              </span>
            ))}
          </Row>
        )}
        {rescue.failedJobs.length > 0 && (
          <Row label={t('shipLoss.bill.jobs')}>
            {rescue.failedJobs.map((job) => (
              <span key={job.id} className={styles.line}>
                {missionText(job).title}
              </span>
            ))}
          </Row>
        )}
        {rescue.credits > 0 && (
          <Row label={t('shipLoss.bill.credits')}>
            {formatCredits(rescue.credits)}
          </Row>
        )}
        {rescue.fine > 0 && (
          <Row label={t('shipLoss.bill.fine')}>
            {formatCredits(rescue.fine)}
          </Row>
        )}
        <Row label={t('shipLoss.bill.time')}>
          {t('common.days', { count: rescue.days })}
        </Row>
        {rescue.interest > 0 && (
          <Row label={t('shipLoss.bill.interest')}>
            {formatCredits(rescue.interest)}
          </Row>
        )}
        <Row label={t('shipLoss.bill.tow')}>{formatCredits(rescue.tow)}</Row>
        {rescue.stake > 0 && (
          <Row label={t('shipLoss.bill.stake')}>
            {formatCredits(rescue.stake)}
          </Row>
        )}
        <Row label={t('shipLoss.bill.debt')}>{formatCredits(rescue.debt)}</Row>
        <Row label={t('finance.panel.coleAttention')}>
          {t('shipLoss.bill.change', {
            before: rescue.heatBefore,
            after: rescue.heatAfter,
          })}
        </Row>
        {rescue.raised.length > 0 && (
          <Row
            label={t('shipLoss.bill.raised', {
              percent: SHIP_LOSS_CONFIG.RESCUED_CONDITION,
            })}
          >
            {list.format(rescue.raised.map((id) => t(`repair.system.${id}`)))}
          </Row>
        )}
      </div>
      {[
        ...new Set(
          rescue.failedJobs.flatMap(({ bannedFrom }) => bannedFrom ?? [])
        ),
      ].map((id) => (
        <p key={id}>
          {t('station.jobFailed.ban', {
            station: starName(id),
            // The ban ran while the ship was towed and patched up
            days: MISSION_CONFIG.BOARD_BAN_DAYS - rescue.days,
          })}
        </p>
      ))}
      {rescue.missedCheckIn && <p>{t('shipLoss.bill.missedCheckIn')}</p>}
      {rescue.favorLapsed && <p>{t('shipLoss.bill.favorLapsed')}</p>}
      {rescue.favorOffered && <p>{t('shipLoss.bill.favorOffered')}</p>}
      {rescue.defaultedLoans.map((id) => (
        <p key={id}>{t('shipLoss.bill.defaulted', { npc: npcName(id) })}</p>
      ))}
      <Button onClick={onContinue}>{t('endgame.epilogue.continue')}</Button>
    </>
  );
}

/** @param {{ system: string, onReturnToTitle: () => void }} props */
function Death({ system, onReturnToTitle }) {
  const t = useT();
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const captainName = useInGameEvent(EVENT_NAMES.CAPTAIN_NAME_CHANGED);

  return (
    <>
      <div className={statStyles.statsGrid}>
        {captainName && (
          <Row label={t('shipLoss.died.captain')}>{captainName}</Row>
        )}
        <Row label={t('shipLoss.died.ship')}>{shipName}</Row>
        <Row label={t('shipLoss.died.system')}>{system}</Row>
      </div>
      <CareerStats stats={useGame().getEpilogueStats()} />
      <Button onClick={onReturnToTitle}>
        {t('endgame.postCredits.returnToTitle')}
      </Button>
    </>
  );
}

/** @param {{ label: string, children: import('react').ReactNode }} props */
function Row({ label, children }) {
  return (
    <div className={statStyles.statRow}>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}
