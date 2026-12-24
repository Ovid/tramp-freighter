/**
 * @fileoverview Lets components outside the star map select and deselect stars
 * on it.
 */

import { createContext, useContext } from 'react';

/** @typedef {{selectStarById: (systemId: number) => void, deselectStar: () => void}} StarmapApi */

const StarmapContext = createContext(/** @type {StarmapApi|null} */ (null));

/**
 * @returns {StarmapApi}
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
 * @param {object} props
 * @param {StarmapApi} props.value
 * @param {import('react').ReactNode} props.children
 */
export function StarmapProvider({ value, children }) {
  return (
    <StarmapContext.Provider value={value}>{children}</StarmapContext.Provider>
  );
}
