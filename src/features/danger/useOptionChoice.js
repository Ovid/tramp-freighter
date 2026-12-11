import { useState } from 'react';

/**
 * Returns the option the player has picked in an encounter panel, with
 * handlers to pick one, confirm it and clear it. `confirm` calls `onChoice`
 * only when an option is picked.
 *
 * @param {((option: string) => void) | undefined} onChoice
 */
export function useOptionChoice(onChoice) {
  const [selected, setSelected] = useState(/** @type {string|null} */ (null));

  return {
    selected,
    /** @param {string} option */
    select: (option) => setSelected(option),
    confirm: () => {
      if (selected && onChoice) {
        onChoice(selected);
      }
    },
    cancel: () => setSelected(null),
  };
}
