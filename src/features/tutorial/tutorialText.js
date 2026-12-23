/** @typedef {import('@i18n/locales/en/index.js').MessageKey} MessageKey */

/**
 * The tutorial's text for a step, one message key per paragraph. The step is
 * what the player has to do; the rest is where they are, so the text never
 * names a button they can't get to from there.
 *
 * @param {Object} where
 * @param {import('@game/state/game-state').TutorialStepId} where.step
 * @param {boolean} where.atStation - The docked screen is showing, not the
 *   map opened from it
 * @param {boolean} where.isMobile
 * @param {'current'|'connected'|'other'|null} where.panel - The system panel
 *   on screen: this system's, one a wormhole leads to, or another's
 * @param {boolean} where.hasMap - The star map works. The achievements and
 *   settings buttons are drawn with it
 * @param {boolean} where.atSol
 * @returns {MessageKey[]}
 */
export function tutorialMessages(where) {
  const messages = allMessages(where);
  // Behind a phone's closed bar, say only how to get there: the rest shows on
  // arrival, and all of it at once would fill the map. Where medicine is
  // allowed can't wait: opening the list of systems shrinks the box.
  return messages[0] === 'tutorial.openBar' ||
    messages[0] === 'tutorial.closePanel'
    ? messages.filter((key, i) => i < 2 || key === 'tutorial.pickMedicine')
    : messages;
}

/**
 * @param {Parameters<typeof tutorialMessages>[0]} where
 * @returns {MessageKey[]}
 */
function allMessages({ step, atStation, isMobile, panel, hasMap, atSol }) {
  // On a phone Dock and System Info are inside the closed bar, which an open
  // system panel disables
  /** @type {MessageKey[]} */
  const bar = isMobile
    ? [panel ? 'tutorial.closePanel' : 'tutorial.openBar']
    : [];
  /** @type {MessageKey[]} */
  const dockFirst = atStation ? [] : [...bar, 'tutorial.dockFirst'];
  /** @type {MessageKey[]} */
  let findSystem = [...bar, 'tutorial.systemInfo'];
  if (atStation) findSystem = ['tutorial.openMap'];
  else if (panel === 'current') findSystem = ['tutorial.pickFromList'];
  switch (step) {
    case 'dock':
      return [...bar, 'tutorial.dock'];
    case 'finance':
      return [...dockFirst, 'tutorial.finance'];
    case 'buy':
      return [
        ...dockFirst,
        'tutorial.buy',
        ...(atSol ? /** @type {const} */ (['tutorial.buyMedicine']) : []),
        'tutorial.buyRestricted',
      ];
    case 'pick':
      return [
        ...findSystem,
        // At the station too: on a phone the list of systems shrinks the box
        ...(atSol ? /** @type {const} */ (['tutorial.pickMedicine']) : []),
        ...(atStation ? [] : /** @type {const} */ (['tutorial.pickPanel'])),
      ];
    case 'jump':
      return panel === 'connected' ? ['tutorial.jump'] : findSystem;
    case 'sell':
      return [...dockFirst, 'tutorial.sell'];
    case 'wrap_up':
      if (!hasMap) return ['tutorial.wrapUp'];
      // On a phone the docked screen and a system panel cover both buttons
      return isMobile && (atStation || panel)
        ? ['tutorial.wrapUp', 'tutorial.wrapUpButtons', 'tutorial.wrapUpOnMap']
        : ['tutorial.wrapUp', 'tutorial.wrapUpButtons'];
  }
}
