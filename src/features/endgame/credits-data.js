/** @param {readonly import('@game/state/game-state').NPCDefinition[]} npcs */
export function buildCastList(npcs) {
  return npcs.map((npc) => ({
    id: npc.id,
    name: npc.name,
    role: npc.role,
  }));
}

/**
 * @typedef {{type: 'separator'}
 *   | {type: 'credit-pair', pairs: [string, string][]}
 *   | {type: 'title' | 'heading' | 'role' | 'thankyou' | 'quote' | 'location'
 *       | 'thanks' | 'humor' | 'disclaimer', lines: string[]}} CreditsSection
 */

/** @type {CreditsSection[]} */
export const CREDITS_SECTIONS = [
  {
    type: 'title',
    lines: ['TRAMP FREIGHTER BLUES'],
  },
  {
    type: 'separator',
  },
  {
    type: 'role',
    lines: ['Directed by', 'Curtis "Ovid" Poe'],
  },
  {
    type: 'role',
    lines: ['Screenplay by', 'Claude'],
  },
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['CAST', '(All NPCs played by themselves)'],
  },
  // NPC cast list is built dynamically by the component via buildCastList()
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['PRODUCTION'],
  },
  {
    type: 'role',
    lines: ['Produced by', 'Curtis "Ovid" Poe'],
  },
  {
    type: 'role',
    lines: ['Executive Producer', 'Claude'],
  },
  {
    type: 'role',
    lines: ['Art Director', 'Claude'],
  },
  {
    type: 'role',
    lines: ['Concept Art & Matte Paintings', 'ChatGPT'],
  },
  {
    type: 'role',
    lines: ['Sound Design', 'The Void of Space'],
  },
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['ENGINEERING'],
  },
  {
    type: 'credit-pair',
    pairs: [
      ['Game Engine', 'React 18'],
      ['3D Starmap', 'Three.js'],
      ['Build System', 'Vite'],
      ['Test Framework', 'Vitest'],
      ['Property Testing', 'fast-check'],
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['NAVIGATION'],
  },
  {
    type: 'credit-pair',
    pairs: [
      ['Star Catalogue', 'HYG Stellar Database'],
      ['Wormhole Cartography', 'Purely Fictional'],
      ['Stars Featured', 'All 132 known within 20 ly, plus 3 beyond'],
      ['Nearest Star to Sol', 'Proxima Centauri \u2014 4.25 ly'],
      ['Longest Route', 'Sol to Delta Pavonis \u2014 19.89 ly'],
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['FILMED ON LOCATION'],
  },
  {
    type: 'location',
    lines: [
      "Sol \u00b7 Alpha Centauri \u00b7 Barnard's Star",
      'Sirius \u00b7 Wolf 359 \u00b7 Tau Ceti',
      'Epsilon Eridani \u00b7 Procyon \u00b7 Ross 154',
      "Luyten's Star",
      'and 89 other star systems',
      'that were kind enough not to move',
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'heading',
    lines: ['SPECIAL THANKS'],
  },
  {
    type: 'thanks',
    lines: [
      'The real stars within 20 light-years of Sol,',
      'for existing in convenient locations.',
      '(And to the brown dwarfs, for showing up.)',
    ],
  },
  {
    type: 'thanks',
    lines: [
      'Every freighter captain who kept flying',
      'when the numbers said to quit.',
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'humor',
    lines: [
      'No NPCs were harmed during the making of this game.',
      '(Except by pirates. And customs officers. And occasionally you.)',
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'disclaimer',
    lines: [
      'All characters appearing in this work are fictitious.',
      'Any resemblance to real persons, living or dead,',
      'is purely coincidental.',
    ],
  },
  {
    type: 'separator',
  },
  {
    type: 'thankyou',
    lines: ['THANK YOU FOR PLAYING'],
  },
  {
    type: 'separator',
  },
  {
    type: 'quote',
    lines: [
      '\u201cThe stars don\u2019t remember you. The people between them might.\u201d',
    ],
  },
];
