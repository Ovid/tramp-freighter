/**
 * @fileoverview Decides whether the window is narrow enough for the phone
 * layout.
 */

import { MOBILE_BREAKPOINT_PX } from '@components/ui-config.js';

import { useMediaQuery } from './useMediaQuery.js';

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX}px)`;

export function useMobileLayout() {
  return { isMobile: useMediaQuery(MOBILE_QUERY) };
}
