import { formatCredits } from '../src/game/utils/string-utils.js';

// A credit amount as Testing Library reads it off the page. Grouping follows
// the locale (ADR 0009), and some locales group with a no-break space, which
// the default text normalizer collapses to a plain space before matching.
export const creditText = (amount) =>
  formatCredits(amount).replace(/\s+/g, ' ');
