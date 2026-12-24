/**
 * @fileoverview Words a job from its ids, for every screen and notice that
 * names one.
 */

import { starName } from '@game/utils/display-names.js';
import { isIllegalMissionGood } from '@game/utils/restricted-goods.js';
import { keyOf, t, unitList } from '@i18n/index.js';
import { translateKeyed } from '@i18n/keyed-text.js';

/**
 * A failure notice and a failed job copy these fields, so their text can be
 * rebuilt too.
 * @typedef {import('@game/state/game-state').MissionTextFields} MissionTextFields
 */

/**
 * The fields missionText reads, copied from a mission into a record that
 * outlives it (a failure notice, a failed job).
 * @param {MissionTextFields} mission
 * @returns {MissionTextFields}
 */
export function missionTextFields(mission) {
  const { type, source, templateId, missionCargo, passenger, requirements } =
    mission;
  return {
    type,
    ...(source !== undefined && { source }),
    ...(templateId !== undefined && { templateId }),
    ...(missionCargo && { missionCargo }),
    ...(passenger && { passenger }),
    requirements,
  };
}

/**
 * A mission's title and description in the active language, built from
 * its ids: a save never holds them.
 * @param {MissionTextFields} mission
 * @returns {{ title: string, description: string }}
 */
export function missionText(mission) {
  const { key, params: titleParams } = missionTitleText(mission);
  const title = translateKeyed(key, titleParams);
  const destination = starName(mission.requirements.destination);
  if (mission.source === 'cole') {
    const id = /** @type {string} */ (mission.templateId);
    return {
      title,
      description: t(keyOf('mission.cole', `${id}.description`)),
    };
  }
  if (mission.passenger) {
    const params = { name: passengerName(mission), destination };
    return {
      title,
      description: t('mission.passenger.description', params),
    };
  }
  const good = cargoGood(mission);
  if (good) {
    return {
      title,
      description: t(
        isIllegalMissionGood(good)
          ? 'mission.cargo.illegalDescription'
          : 'mission.cargo.description'
      ),
    };
  }
  throw new Error(`No text for mission type ${mission.type}`);
}

/**
 * A mission's title as keyed text, for a message translated when it is drawn
 * (the Job Board's "Accepted: …"), so it follows a language switch.
 * @param {MissionTextFields} mission
 * @returns {import('@i18n/keyed-text.js').KeyedText}
 */
export function missionTitleText(mission) {
  if (mission.source === 'cole') {
    return { key: keyOf('mission.cole', `${mission.templateId}.title`) };
  }
  const destination = { key: keyOf('star', mission.requirements.destination) };
  if (mission.passenger) {
    return {
      key: 'mission.passenger.title',
      params: { name: passengerNameText(mission), destination },
    };
  }
  const good = cargoGood(mission);
  if (good) {
    return {
      key: 'mission.cargo.title',
      params: { good: { key: keyOf('good', good) }, destination },
    };
  }
  throw new Error(`No text for mission type ${mission.type}`);
}

/**
 * A trade delivery (requirements.cargo) is no longer generated, but a save
 * from before missionCargo can still hold one
 * @param {MissionTextFields} mission
 */
function cargoGood(mission) {
  return mission.missionCargo?.good ?? mission.requirements.cargo;
}

/**
 * The passenger's name: a generated one is saved, a Cole favor's is a
 * character from the template.
 * @param {MissionTextFields} mission
 */
export function passengerName(mission) {
  const name = passengerNameText(mission);
  return typeof name === 'string' ? name : t(name.key);
}

/**
 * The passenger's name as passengerName gives it, but a Cole favor's as its
 * catalog key, for text that is translated when it is drawn.
 * @param {MissionTextFields} mission
 * @returns {string | import('@i18n/keyed-text.js').KeyedText}
 */
export function passengerNameText(mission) {
  if (mission.source === 'cole') {
    return {
      key: keyOf('mission.cole', `${mission.templateId}.passengerName`),
    };
  }
  const name = mission.passenger?.name;
  if (name === undefined)
    throw new Error('A passenger job has no passenger name');
  return name;
}

/**
 * The passenger's line on the board.
 * @param {MissionTextFields} mission
 */
export function passengerLine(mission) {
  if (mission.source === 'cole') {
    return t(keyOf('mission.cole', `${mission.templateId}.passengerLine`));
  }
  const passenger = mission.passenger;
  if (passenger?.line === undefined) {
    throw new Error('A passenger job has no passenger line');
  }
  return t(keyOf('passenger', `${passenger.type}.line.${passenger.line}`));
}

/**
 * A failed job's title with what failing it costs, as the encounter previews
 * and outcomes show it: "Crates to Sol (-2 Traders reputation)", or for one
 * of Cole's favors "Package (-5 Cole reputation, +15 heat)". Changes of zero
 * are left out.
 *
 * @param {import('@game/state/game-state').MissionTextFields} job
 * @param {Record<string, number>} factionChanges - Faction to applied change
 * @param {import('@game/state/game-state').ColeFavorFailureCost} [cole]
 * @returns {string}
 */
export function formatFailedJob(job, factionChanges, cole) {
  const { title } = missionText(job);
  const costs = [
    ...Object.entries(factionChanges).map(([faction, change]) => ({
      change,
      what: () => t('game.ship.failedJob.factionRep', { change, faction }),
    })),
    {
      change: cole?.rep ?? 0,
      what: () => t('game.ship.failedJob.coleRep', { change: cole?.rep }),
    },
    {
      change: cole?.heat ?? 0,
      what: () => t('game.ship.failedJob.heat', { change: cole?.heat }),
    },
  ]
    .filter(({ change }) => change !== 0)
    .map(({ what }) => what());
  if (costs.length === 0) return title;
  return t('game.ship.failedJob.withCosts', {
    title,
    costs: unitList().format(costs),
  });
}
