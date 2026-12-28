/**
 * @fileoverview The English catalog, assembled from its parts. It is the
 * source of truth: every key exists here.
 */

import achievements from './achievements.js';
import app from './app.js';
import cargo from './cargo.js';
import components from './components.js';
import danger from './danger.js';
import dangerText from './danger-text.js';
import dialogue from './dialogue.js';
import dialogueCole from './dialogue-cole.js';
import dialogueStation from './dialogue-station.js';
import dialogueTanaka from './dialogue-tanaka.js';
import dialogueTraders from './dialogue-traders.js';
import endgame from './endgame.js';
import finance from './finance.js';
import gameEncounters from './game-encounters.js';
import gameNpc from './game-npc.js';
import gameShip from './game-ship.js';
import goods from './goods.js';
import hud from './hud.js';
import infoBroker from './info-broker.js';
import instructions from './instructions.js';
import jobs from './jobs.js';
import matrix from './matrix.js';
import missions from './missions.js';
import narrative from './narrative.js';
import navigation from './navigation.js';
import npcs from './npcs.js';
import refuel from './refuel.js';
import regions from './regions.js';
import repair from './repair.js';
import shipLoss from './ship-loss.js';
import shipStatus from './ship-status.js';
import sound from './sound.js';
import stars from './stars.js';
import station from './station.js';
import story from './story.js';
import trade from './trade.js';
import tutorial from './tutorial.js';
import ui from './ui.js';
import upgrades from './upgrades.js';

const EN = {
  ...ui,
  ...stars,
  ...goods,
  ...missions,
  ...components,
  ...hud,
  ...navigation,
  ...station,
  ...trade,
  ...cargo,
  ...jobs,
  ...refuel,
  ...repair,
  ...upgrades,
  ...shipLoss,
  ...shipStatus,
  ...finance,
  ...infoBroker,
  ...achievements,
  ...instructions,
  ...tutorial,
  ...sound,
  ...matrix,
  ...danger,
  ...dangerText,
  ...endgame,
  ...app,
  ...dialogue,
  ...dialogueTraders,
  ...dialogueCole,
  ...dialogueStation,
  ...dialogueTanaka,
  ...gameShip,
  ...gameNpc,
  ...gameEncounters,
  ...narrative,
  ...story,
  ...npcs,
  ...regions,
};
export default EN;

/** @typedef {keyof typeof EN} MessageKey */
