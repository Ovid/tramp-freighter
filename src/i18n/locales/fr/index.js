import goods from './goods.js';
import missions from './missions.js';
import stars from './stars.js';
import ui from './ui.js';

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = { ...ui, ...stars, ...goods, ...missions };
export default FR;
