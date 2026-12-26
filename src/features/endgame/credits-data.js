/** @fileoverview The contents of the credits. */

import { npcName, npcRole } from '@game/utils/npc-text.js';
import { t } from '@i18n/index.js';

/**
 * The cast in the active language
 * @param {readonly import('@game/state/game-state').NPCDefinition[]} npcs */
export function buildCastList(npcs) {
  return npcs.map((npc) => ({
    id: npc.id,
    name: npcName(npc.id),
    role: npcRole(npc.id),
  }));
}

/**
 * @typedef {{type: 'separator' | 'cast'}
 *   | {type: 'credit-pair', pairs: [string, string][]}
 *   | {type: 'title' | 'heading' | 'role' | 'thankyou' | 'quote' | 'location'
 *       | 'thanks' | 'humor' | 'disclaimer', lines: string[]}} CreditsSection
 */

/**
 * The credits in the active language. 'cast' marks where the component
 * lists the NPCs and the player's ship.
 * @returns {CreditsSection[]}
 */
export function creditsSections() {
  return [
    { type: 'title', lines: [t('endgame.credits.title')] },
    { type: 'separator' },
    {
      type: 'role',
      lines: [t('endgame.credits.directedBy'), t('endgame.credits.ovid')],
    },
    {
      type: 'role',
      lines: [t('endgame.credits.screenplayBy'), t('endgame.credits.claude')],
    },
    { type: 'separator' },
    {
      type: 'heading',
      lines: [t('endgame.credits.cast'), t('endgame.credits.castNote')],
    },
    { type: 'cast' },
    { type: 'separator' },
    { type: 'heading', lines: [t('endgame.credits.production')] },
    {
      type: 'role',
      lines: [t('endgame.credits.producedBy'), t('endgame.credits.ovid')],
    },
    {
      type: 'role',
      lines: [
        t('endgame.credits.executiveProducer'),
        t('endgame.credits.claude'),
      ],
    },
    {
      type: 'role',
      lines: [t('endgame.credits.artDirector'), t('endgame.credits.claude')],
    },
    {
      type: 'role',
      lines: [
        t('endgame.credits.conceptArt'),
        t('endgame.credits.chatgpt'),
        t('endgame.credits.gemini'),
      ],
    },
    {
      type: 'role',
      lines: [t('endgame.credits.soundDesign'), t('endgame.credits.void')],
    },
    { type: 'separator' },
    { type: 'heading', lines: [t('endgame.credits.engineering')] },
    {
      type: 'credit-pair',
      pairs: [
        [t('endgame.credits.gameEngine'), t('endgame.credits.react')],
        [t('endgame.credits.starmap3d'), t('endgame.credits.threejs')],
        [t('endgame.credits.buildSystem'), t('endgame.credits.vite')],
        [t('endgame.credits.testFramework'), t('endgame.credits.vitest')],
        [t('endgame.credits.propertyTesting'), t('endgame.credits.fastCheck')],
      ],
    },
    { type: 'separator' },
    { type: 'heading', lines: [t('endgame.credits.navigation')] },
    {
      type: 'credit-pair',
      pairs: [
        [t('endgame.credits.starCatalogue'), t('endgame.credits.hyg')],
        [
          t('endgame.credits.wormholeCartography'),
          t('endgame.credits.fictional'),
        ],
        [t('endgame.credits.starsFeatured'), t('endgame.credits.starsCount')],
        [t('endgame.credits.nearestStar'), t('endgame.credits.proxima')],
        [t('endgame.credits.longestRoute'), t('endgame.credits.solToPavonis')],
      ],
    },
    { type: 'separator' },
    { type: 'heading', lines: [t('endgame.credits.filmedOnLocation')] },
    {
      type: 'location',
      lines: [
        t('endgame.credits.location1'),
        t('endgame.credits.location2'),
        t('endgame.credits.location3'),
        t('endgame.credits.location4'),
        t('endgame.credits.location5'),
        t('endgame.credits.location6'),
      ],
    },
    { type: 'separator' },
    { type: 'heading', lines: [t('endgame.credits.specialThanks')] },
    {
      type: 'thanks',
      lines: [
        t('endgame.credits.thanksStars1'),
        t('endgame.credits.thanksStars2'),
        t('endgame.credits.thanksStars3'),
      ],
    },
    {
      type: 'thanks',
      lines: [
        t('endgame.credits.thanksCaptains1'),
        t('endgame.credits.thanksCaptains2'),
      ],
    },
    { type: 'separator' },
    {
      type: 'humor',
      lines: [t('endgame.credits.humor1'), t('endgame.credits.humor2')],
    },
    { type: 'separator' },
    {
      type: 'disclaimer',
      lines: [
        t('endgame.credits.disclaimer1'),
        t('endgame.credits.disclaimer2'),
        t('endgame.credits.disclaimer3'),
      ],
    },
    { type: 'separator' },
    { type: 'thankyou', lines: [t('endgame.credits.thankYou')] },
    { type: 'separator' },
    { type: 'quote', lines: [t('endgame.credits.quote')] },
  ];
}
