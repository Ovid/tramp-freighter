/**
 * @fileoverview Downloads the text of any file on the code map, each on its
 * own, when it is asked for.
 */

/** @type {Record<string, () => Promise<string>>} */
const LOADERS = {
  ...import.meta.glob(['/src/**/*.{js,jsx}', '!/src/i18n/locales/**'], {
    query: '?raw',
    import: 'default',
  }),
  // The glob leaves out the file it is written in
  '/src/features/matrix/source-files.js': () =>
    import('./source-files.js?raw').then((module) => module.default),
};

/** @param {string} path - From the project root, such as src/App.jsx */
export const hasSource = (path) => Object.hasOwn(LOADERS, `/${path}`);

/**
 * @param {string} path - From the project root, such as src/App.jsx
 * @returns {Promise<string>}
 */
export async function loadSource(path) {
  const load = LOADERS[`/${path}`];
  if (!load) throw new Error(`No source for ${path}`);
  return load();
}
