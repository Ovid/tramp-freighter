/**
 * @fileoverview Downloads the code viewer, as often as the visitor asks. The
 * shell uses this, so it must never import the viewer except through import().
 */

/**
 * Rejects if the viewer can't be downloaded, or a stylesheet that failed
 * before fails again.
 *
 * @returns {Promise<Pick<typeof import('./MatrixViewer.jsx'), 'MatrixViewer' | 'labelOf'>>}
 */
export async function loadViewer() {
  await Promise.all(deadStylesheets().map(reload));
  return import('./MatrixViewer.jsx');
}

/** @returns {HTMLLinkElement[]} */
const deadStylesheets = () =>
  [
    .../** @type {NodeListOf<HTMLLinkElement>} */ (
      document.querySelectorAll('link[rel="stylesheet"]')
    ),
  ].filter(
    // A browser extension may add its own, which are not ours to read
    (link) => link.href.startsWith(location.origin) && !hasRules(link)
  );

/** @param {HTMLLinkElement} link */
function hasRules(link) {
  try {
    return Boolean(link.sheet?.cssRules);
  } catch {
    // Chrome gives a failed download a sheet, but refuses to show its rules
    return false;
  }
}

/**
 * Vite never asks twice for a stylesheet, even one whose download failed, so
 * a second try would show the viewer without its styles. A new link makes the
 * browser ask again.
 *
 * @param {HTMLLinkElement} link
 * @returns {Promise<void>}
 */
function reload(link) {
  return new Promise((resolve, reject) => {
    const fresh = /** @type {HTMLLinkElement} */ (link.cloneNode());
    fresh.onload = () => resolve();
    fresh.onerror = () => reject(new Error(`No styles from ${fresh.href}`));
    link.replaceWith(fresh);
  });
}
