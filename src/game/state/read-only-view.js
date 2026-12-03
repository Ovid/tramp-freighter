const views = new WeakMap();
const isView = new WeakSet();

/**
 * @param {object} _target
 * @param {unknown} key - A property key, or the prototype for setPrototypeOf
 * @returns {never}
 */
function refuse(_target, key) {
  throw new TypeError(
    `Game state is read-only here: cannot change "${String(key)}". ` +
      'Write through the manager that owns the slice.'
  );
}

/** @type {ProxyHandler<object>} */
const handler = {
  get(target, key, receiver) {
    const value = Reflect.get(target, key, receiver);
    // A proxy must hand back a non-writable, non-configurable property as is.
    const desc = Reflect.getOwnPropertyDescriptor(target, key);
    if (desc && !desc.configurable && !desc.writable) return value;
    return readOnlyView(value);
  },
  set: refuse,
  deleteProperty: refuse,
  defineProperty: refuse,
  setPrototypeOf: refuse,
};

/**
 * Returns a read-only view of obj: reads see the live values, and any write,
 * at any depth, throws a TypeError.
 *
 * The same object always gives the same view, so identity checks behave as
 * on the raw state. A view passed in is returned as is. A value under a
 * frozen property is returned raw.
 *
 * @template T
 * @param {T} obj - State object (the root or any part of it); anything that
 *   is not an object is returned as is
 * @returns {T} Read-only proxy over obj
 */
export function readOnlyView(obj) {
  if (obj === null || typeof obj !== 'object' || isView.has(obj)) return obj;
  let view = views.get(obj);
  if (!view) {
    view = new Proxy(obj, handler);
    views.set(obj, view);
    isView.add(view);
  }
  return view;
}

/**
 * Returns obj with only `keys` read-only: reading one gives a read-only view,
 * and writing or deleting one throws. Every other key stays writable.
 *
 * @template {object} T
 * @param {T} obj - State object part of which belongs to another owner
 * @param {ReadonlyArray<string | symbol>} keys - Top-level keys the holder may read but not write
 * @returns {T} Proxy over obj
 */
export function readOnlyKeys(obj, keys) {
  return new Proxy(obj, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      return keys.includes(key) ? readOnlyView(value) : value;
    },
    set(target, key, value, receiver) {
      if (keys.includes(key)) refuse(target, key);
      return Reflect.set(target, key, value, receiver);
    },
    deleteProperty(target, key) {
      if (keys.includes(key)) refuse(target, key);
      return Reflect.deleteProperty(target, key);
    },
  });
}
