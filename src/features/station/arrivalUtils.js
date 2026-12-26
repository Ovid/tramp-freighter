/** @fileoverview Words the notices a player gets on docking. */

import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { joinSentences, t } from '@i18n/index.js';

/**
 * Returns the notices for an arrival at a station, each null when there is
 * nothing to say. The gift gets its own notice, so the money message stays
 * short and Father Okonkwo's line has time to be read.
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
    const fee = formatCredits(arrival.fee);
    parts.push(
      arrival.npcName && arrival.fee < arrival.baseFee
        ? t('station.arrival.feeDiscount', {
            fee,
            discount: toPercent(arrival.discount),
            npc: arrival.npcName,
          })
        : t('station.arrival.fee', { fee })
    );
  }
  if (arrival.addedToDebt > 0) {
    parts.push(
      t('station.arrival.debt', {
        amount: formatCredits(arrival.addedToDebt),
      })
    );
  }
  if (parts.length > 0) notices.fee = joinSentences(...parts);
  if (arrival.gift) {
    const { qty, line } = arrival.gift;
    notices.gift =
      qty > 0
        ? t('station.arrival.gift', { qty, line })
        : t('station.arrival.giftNoRoom', { line });
  }
  return notices;
}
