/**
 * @fileoverview Chooses the tutorial's words for a step and for where the
 * player is.
 */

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
 * @param {boolean} where.compactHud - The HUD is the phone's bar on a wider
 *   window
 * @param {boolean} where.stationPanelOpen
 * @param {'current'|'connected'|'other'|null} where.panel - The system panel
 *   on screen: this system's, one a wormhole leads to, or another's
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
function allMessages({
  step,
  atStation,
  isMobile,
  compactHud,
  stationPanelOpen,
  panel,
  atSol,
}) {
  // Dock and Routes are inside the closed bar on a phone, and on a narrow
  // window at the station. An open panel disables the bar.
  /** @type {MessageKey[]} */
  const bar =
    isMobile || compactHud
      ? [panel || stationPanelOpen ? 'tutorial.closePanel' : 'tutorial.openBar']
      : [];
  /** @type {MessageKey[]} */
  const dockFirst = atStation ? [] : [...bar, 'tutorial.dockFirst'];
  // Beside the full HUD, a station panel or this box can cover Routes. Closing
  // the panel uncovers it: the box moves too.
  /** @type {MessageKey[]} */
  const uncoverRoutes =
    stationPanelOpen && !bar.length ? ['tutorial.closePanelFirst'] : bar;
  /** @type {MessageKey[]} */
  const findSystem =
    panel === 'current'
      ? ['tutorial.pickFromList']
      : [...uncoverRoutes, 'tutorial.systemInfo'];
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
      // On a phone the docked screen and a system panel cover both buttons,
      // and a station panel covers Undock
      if (isMobile && atStation) {
        return [
          'tutorial.wrapUp',
          ...(stationPanelOpen
            ? /** @type {const} */ (['tutorial.closePanelFirst'])
            : []),
          'tutorial.wrapUpUndock',
        ];
      }
      return isMobile && panel
        ? ['tutorial.wrapUp', 'tutorial.wrapUpOnMap']
        : ['tutorial.wrapUp'];
  }
}
