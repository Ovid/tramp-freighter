/**
 * @fileoverview Tells components whether the phone layout is in use, so only
 * App has to measure the window.
 */

import { createContext, useContext, useMemo } from 'react';

const MobileContext = createContext(
  /** @type {{isMobile: boolean}|null} */ (null)
);

/**
 * @param {object} props
 * @param {boolean} props.isMobile
 * @param {import('react').ReactNode} props.children
 */
export function MobileProvider({ isMobile, children }) {
  const value = useMemo(() => ({ isMobile }), [isMobile]);
  return (
    <MobileContext.Provider value={value}>{children}</MobileContext.Provider>
  );
}

export function useMobile() {
  const context = useContext(MobileContext);
  if (!context) {
    throw new Error('useMobile must be used within MobileProvider');
  }
  return context;
}
