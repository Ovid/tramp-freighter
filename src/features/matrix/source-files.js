/**
 * @fileoverview Downloads the text of any file on the code map, each on its
 * own, when it is asked for.
 */

const globbed = /** @type {Record<string, () => Promise<string>>} */ (
  import.meta.glob(['/src/**/*.{js,jsx}', '!/src/i18n/locales/**'], {
    query: '?raw',
    import: 'default',
  })
);

/**
 * From a path on the code map, such as src/App.jsx, to its download.
 * @type {Map<string, () => Promise<string>>}
 */
const LOADERS = new Map(
  Object.entries(globbed).map(([path, load]) => [path.slice(1), load])
);
// The glob leaves out the file it is written in
LOADERS.set('src/features/matrix/source-files.js', () =>
  import('./source-files.js?raw').then((module) => module.default)
);

/** @param {string} path @internal */
export const hasSource = (path) => LOADERS.has(path);

/**
 * Rejects if the file has no source here, or it can't be downloaded.
 *
 * @param {string} path
 * @returns {Promise<string>}
 */
export async function loadSource(path) {
  const load = LOADERS.get(path);
  if (!load) throw new Error(`No source for ${path}`);
  return load();
}
