import { createStarSelection } from '../src/game/engine/interaction.js';

// Lets the selection tests call one selection's methods as plain functions;
// startNewSelection() gives the next test a selection of its own
let selection = createStarSelection();

export const startNewSelection = () => {
  selection = createStarSelection();
};
export const selectStar = (...args) => selection.selectStar(...args);
export const deselectStar = () => selection.deselectStar();
export const getSelectedStar = () => selection.getSelectedStar();
export const updateCurrentSystemIndicator = (...args) =>
  selection.updateCurrentSystemIndicator(...args);
export const getCurrentSystemIndicator = () =>
  selection.getCurrentSystemIndicator();
export const getCurrentSystemStar = () => selection.getCurrentSystemStar();
export const updateSelectionRingAnimations = (...args) =>
  selection.updateSelectionRingAnimations(...args);
