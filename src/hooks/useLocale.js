/** @fileoverview The active language and its translator, for components. */

import { useSyncExternalStore } from 'react';

import { getLocale, subscribe, translatorFor } from '@i18n/index.js';

/** The active language; the component re-renders on a switch. */
export function useLocale() {
  return useSyncExternalStore(subscribe, getLocale);
}

/** The translator for the active language; its identity changes on a switch. */
export function useT() {
  return translatorFor(useLocale());
}
