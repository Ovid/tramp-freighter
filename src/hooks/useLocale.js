/** @fileoverview The active language and its translator, for components. */

import { useSyncExternalStore } from 'react';

import { getLocale, getTranslator, subscribe } from '@i18n/index.js';

/** The active language; the component re-renders on a switch. */
export function useLocale() {
  return useSyncExternalStore(subscribe, getLocale);
}

/**
 * The translator for the active language. Its identity changes, and the
 * component re-renders, on a switch and when the captain's name or form of
 * address does.
 */
export function useT() {
  return useSyncExternalStore(subscribe, getTranslator);
}
