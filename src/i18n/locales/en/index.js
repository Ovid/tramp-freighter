import achievements from './achievements.js';
import app from './app.js';
import cargo from './cargo.js';
import components from './components.js';
import danger from './danger.js';
import dangerText from './danger-text.js';
import endgame from './endgame.js';
import finance from './finance.js';
import goods from './goods.js';
import hud from './hud.js';
import infoBroker from './info-broker.js';
import instructions from './instructions.js';
import jobs from './jobs.js';
import missions from './missions.js';
import navigation from './navigation.js';
import refuel from './refuel.js';
import repair from './repair.js';
import shipStatus from './ship-status.js';
import stars from './stars.js';
import station from './station.js';
import trade from './trade.js';
import ui from './ui.js';
import upgrades from './upgrades.js';

/** The source of truth: every key exists here. */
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
  ...shipStatus,
  ...finance,
  ...infoBroker,
  ...achievements,
  ...instructions,
  ...danger,
  ...dangerText,
  ...endgame,
  ...app,
};
export default EN;

/** @typedef {keyof typeof EN} MessageKey */
