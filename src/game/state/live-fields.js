/**
 * @fileoverview Lets a manager whose state is spread across the tree treat it
 * as one object.
 */

/**
 * An object whose fields read and write the given paths of the state as it is
 * at each access. A manager whose slice is spread across the state tree gets
 * one, so assigning a field through getOwnState lands exactly as it does for
 * a manager whose slice is a single object.
 *
 * @template T
 * @param {() => object} getRoot - Returns the current state root
 * @param {Record<NoInfer<keyof T>, string>} paths - Each field's dotted state path
 * @returns {T}
 */
export function liveFields(getRoot, paths) {
  /** @type {PropertyDescriptorMap} */
  const fields = {};
  for (const [field, path] of Object.entries(paths)) {
    const keys = /** @type {string} */ (path).split('.');
    const last = /** @type {string} */ (keys.pop());
    /** @returns {Record<string, unknown>} */
    const parent = () =>
      keys.reduce(
        (obj, key) => /** @type {Record<string, unknown>} */ (obj[key]),
        /** @type {Record<string, unknown>} */ (getRoot())
      );
    fields[field] = {
      enumerable: true,
      get: () => parent()[last],
      set: (value) => {
        parent()[last] = value;
      },
    };
  }
  return /** @type {T} */ (Object.defineProperties({}, fields));
}
