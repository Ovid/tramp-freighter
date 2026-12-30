/**
 * @fileoverview What every download the game waits for has in common, below
 * the layers that use it, so it imports none of them.
 */

/**
 * Settles as `download` does, or rejects if that takes longer than `ms`: a
 * stalled download never rejects by itself. It is left running, so what
 * arrives late can still be kept.
 *
 * @template T
 * @param {Promise<T>} download
 * @param {number} ms
 * @returns {Promise<T>}
 */
export async function rejectIfStalled(download, ms) {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const stalled = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Download timed out')), ms);
  });
  try {
    return await Promise.race([download, stalled]);
  } finally {
    clearTimeout(timer);
  }
}
