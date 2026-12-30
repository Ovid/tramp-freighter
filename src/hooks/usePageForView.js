/**
 * @fileoverview Keeps the page itself in step with the screen on show: keyboard
 * focus, title, and language. Focus inside a panel or dialog is its own.
 */

import { useEffect } from 'react';

import { getPageTitle, VIEW_MODES } from '@/view-modes.js';
import { useLocale, useT } from '@hooks/useLocale.js';

/**
 * @param {string} viewMode
 * @param {boolean} mapOpen - The player is looking at the map from the dock
 * @param {{current: HTMLElement | null}} mainRef - Takes focus on a screen with
 *   nothing better to focus
 */
export function usePageForView(viewMode, mapOpen, mainRef) {
  const locale = useLocale();
  const t = useT();

  // Otherwise a view change drops keyboard focus to the page body
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      switch (viewMode) {
        case VIEW_MODES.TITLE: {
          const btn = /** @type {HTMLElement | null} */ (
            document.querySelector('[data-title-menu] button')
          );
          if (btn) btn.focus();
          break;
        }
        case VIEW_MODES.ORBIT: {
          // A dialog that opened with the view has already taken focus
          if (document.querySelector('[aria-modal="true"]')) break;
          if (mainRef.current) mainRef.current.focus();
          break;
        }
        case VIEW_MODES.STATION: {
          if (document.querySelector('[aria-modal="true"]')) break;
          const heading = /** @type {HTMLElement | null} */ (
            document.querySelector('#station-interface h2')
          );
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus();
          } else if (document.activeElement === document.body) {
            // Looking at the map from the dock. A system panel or dialog that
            // opened with it has already taken focus.
            mainRef.current?.focus();
          }
          break;
        }
        case VIEW_MODES.ENCOUNTER: {
          // Not the first button: it is a choice, and a second Enter meant for
          // the jump would make it before the player has read anything
          const title = /** @type {HTMLElement | null} */ (
            document.querySelector('[aria-modal="true"] h2')
          );
          if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus({ preventScroll: true });
          }
          break;
        }
        case VIEW_MODES.PAVONIS_RUN:
        case VIEW_MODES.EPILOGUE: {
          const container = /** @type {HTMLElement | null} */ (
            document.querySelector('#pavonis-run, #epilogue')
          );
          if (container) {
            container.setAttribute('tabindex', '-1');
            container.focus();
          }
          break;
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, [viewMode, mapOpen, mainRef]);

  // Screen readers pick their voice from lang; RTL languages will set dir here too
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    document.title = getPageTitle(viewMode, t);
  }, [viewMode, t]);
}
