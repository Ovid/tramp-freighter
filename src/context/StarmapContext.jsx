/**
 * @fileoverview Lets components outside the star map select and deselect stars
 * on it.
 */

import { createContext, useContext } from 'react';

/**
 * Context for starmap interaction methods.
 *
 * Provides methods for components to interact with the THREE.js starmap
 * without direct coupling or global window pollution.
 *
 * Methods:
 * - selectStarById(systemId): Select a star by system ID
 * - deselectStar(): Deselect the currently selected star
 */
/** @typedef {{selectStarById: (systemId: number) => void, deselectStar: () => void}} StarmapApi */

const StarmapContext = createContext(/** @type {StarmapApi|null} */ (null));

/**
 * Hook to access starmap interaction methods.
 *
 * @returns {StarmapApi} Starmap interaction methods
 * @throws {Error} If used outside of StarmapProvider
 */
export function useStarmap() {
  const context = useContext(StarmapContext);
  if (!context) {
    throw new Error('useStarmap must be used within a StarmapProvider');
  }
  return context;
}

/**
 * Provider component for starmap interaction methods.
 *
 * @param {object} props
 * @param {StarmapApi} props.value - Starmap interaction methods
 * @param {import('react').ReactNode} props.children - Child components
 */
export function StarmapProvider({ value, children }) {
  return (
    <StarmapContext.Provider value={value}>{children}</StarmapContext.Provider>
  );
}
