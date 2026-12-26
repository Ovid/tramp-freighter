/**
 * @fileoverview Words a job from its ids, for every screen and notice that
 * names one.
 */

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { starName } from '@game/utils/display-names.js';
import { isIllegalMissionGood } from '@game/utils/restricted-goods.js';
import { keyOf, t, unitList } from '@i18n/index.js';
import { translateKeyed } from '@i18n/keyed-text.js';

/** @typedef {import('@game/state/game-state').MissionTextFields} MissionTextFields */

/**
 * Returns the fields missionText reads, for a record that outlives the mission
 * (a failure notice, a failed job).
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
 * Returns a mission's title and description in the active language, built from
 * its ids: a save never holds them. Throws on a mission that is not a Cole
 * favor and has neither a named passenger nor cargo.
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
 * Returns a mission's title as keyed text, for a message translated when it is
 * drawn (the Job Board's "Accepted: ..."), so it follows a language switch.
 * Throws as missionText does.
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
 * Returns the good a mission carries. Only a save from before missionCargo
 * holds a trade delivery, which names its good in requirements.cargo.
 * @param {MissionTextFields} mission
 */
function cargoGood(mission) {
  return mission.missionCargo?.good ?? mission.requirements.cargo;
}

/**
 * Returns the passenger's name in the active language. Throws as
 * passengerNameText does, and on a name id no catalog has.
 * @param {MissionTextFields} mission
 */
export function passengerName(mission) {
  const name = passengerNameText(mission);
  return typeof name === 'string'
    ? name
    : translateKeyed(name.key, name.params);
}

/**
 * Returns the passenger's name as keyed text, for text that is translated when
 * it is drawn: a generated one from its ids, a Cole favor's from the template.
 * A name an older save holds as text is returned as it is. Throws if a
 * generated passenger has neither.
 * @param {MissionTextFields} mission
 * @returns {string | import('@i18n/keyed-text.js').KeyedText}
 */
export function passengerNameText(mission) {
  if (mission.source === 'cole') {
    return {
      key: keyOf('mission.cole', `${mission.templateId}.passengerName`),
    };
  }
  const { firstName, lastName, name } = mission.passenger ?? {};
  if (firstName !== undefined && lastName !== undefined) {
    const { EAST_ASIAN_NAMES } = PASSENGER_CONFIG;
    const isEastAsian =
      EAST_ASIAN_NAMES.includes(firstName) &&
      EAST_ASIAN_NAMES.includes(lastName);
    return {
      key: isEastAsian ? 'passenger.fullName.eastAsian' : 'passenger.fullName',
      params: {
        first: { key: keyOf('passenger.firstName', firstName) },
        last: { key: keyOf('passenger.lastName', lastName) },
      },
    };
  }
  if (name === undefined)
    throw new Error('A passenger job has no passenger name');
  return name;
}

/**
 * Returns what the passenger says on the board. Throws if a generated passenger
 * has no saved line.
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
 * Returns a failed job's title with what failing it costs, such as "Crates to
 * Sol (-2 Traders reputation)", or for one of Cole's favors "Package (-5 Cole
 * reputation, +15 heat)". Changes of zero are left out.
 *
 * @param {import('@game/state/game-state').MissionTextFields} job
 * @param {Record<string, number>} factionChanges - Applied change per faction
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
