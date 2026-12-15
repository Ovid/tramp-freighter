import goods from './goods.js';
import missions from './missions.js';
import stars from './stars.js';
import ui from './ui.js';

/** The source of truth: every key exists here. */
const EN = { ...ui, ...stars, ...goods, ...missions };
export default EN;

/** @typedef {keyof typeof EN} MessageKey */
