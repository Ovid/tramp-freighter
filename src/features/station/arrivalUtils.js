import {
  formatCredits,
  pluralizeUnit,
  toPercent,
} from '@game/utils/string-utils.js';

/**
 * The notices for an arrival at a station. The gift gets its own notice, so
 * the money message stays short and Father Okonkwo's line has time to be
 * read.
 *
 * @param {import('@game/state/managers/navigation.js').Arrival|null} arrival
 * @returns {{fee: string|null, gift: string|null}}
 */
export function describeArrival(arrival) {
  /** @type {{fee: string|null, gift: string|null}} */
  const notices = { fee: null, gift: null };
  if (!arrival) return notices;
  const parts = [];
  if (arrival.fee > 0) {
    // A discount that rounding swallowed saved nothing, so don't claim it
    const via =
      arrival.npcName && arrival.fee < arrival.baseFee
        ? ` (${toPercent(arrival.discount)}% off via ${arrival.npcName})`
        : '';
    parts.push(`Docking fee ${formatCredits(arrival.fee)}${via}.`);
  }
  if (arrival.addedToDebt > 0) {
    parts.push(`${formatCredits(arrival.addedToDebt)} added to your debt.`);
  }
  if (parts.length > 0) notices.fee = parts.join(' ');
  if (arrival.gift) {
    const { qty, line } = arrival.gift;
    notices.gift =
      qty > 0
        ? `Father Okonkwo gives you ${pluralizeUnit(qty)} of medicine: "${line}"`
        : `Father Okonkwo: "${line}"`;
  }
  return notices;
}
