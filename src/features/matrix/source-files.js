/**
 * @fileoverview Downloads the text of any file on the code map, each on its
 * own, when it is asked for.
 */

/** @type {Record<string, () => Promise<string>>} */
const globbed = import.meta.glob(
  ['/src/**/*.{js,jsx}', '!/src/i18n/locales/**'],
  { query: '?raw', import: 'default' }
);

/** From a path on the code map, such as src/App.jsx, to its download */
const LOADERS = new Map([
  ...Object.entries(globbed).map(
    ([path, load]) => /** @type {const} */ ([path.slice(1), load])
  ),
  // The glob leaves out the file it is written in
  /** @type {const} */ ([
    'src/features/matrix/source-files.js',
    () => import('./source-files.js?raw').then((module) => module.default),
  ]),
]);

/** @param {string} path */
export const hasSource = (path) => LOADERS.has(path);

/**
 * @param {string} path
 * @returns {Promise<string>}
 */
export async function loadSource(path) {
  const load = LOADERS.get(path);
  if (!load) throw new Error(`No source for ${path}`);
  return load();
}
