/**
 * @fileoverview Region membership by primary star id (companions follow their
 * primary).
 *
 * Star names are in the comments; the catalog is the source of truth.
 * Generated once by the spec's B' rule; these lists are now the source of
 * truth. A star with no lane path to Sol is in no list: a region describes
 * trade, and the player can never trade there. Delta Pavonis is the exception:
 * the endgame takes the player to it, and Yumi Tanaka says it is the Outer
 * Reach.
 */

/** @type {readonly import('@game/state/game-state').RegionId[]} */
export const REGION_IDS = Object.freeze([
  'sol_sphere',
  'centauri_cluster',
  'sirius_compact',
  'eridani_federation',
  'outer_reach',
]);

/** @type {Readonly<Record<import('@game/state/game-state').RegionId, readonly number[]>>} */
export const REGION_MEMBERS = Object.freeze({
  sol_sphere: Object.freeze([
    0, // Sol
    4, // Barnard's Star
    12, // Ross 248
    16, // L 789-6
    19, // Procyon
    23, // Struve 2398
    53, // BD+68 946
  ]),
  centauri_cluster: Object.freeze([
    1, // Alpha Centauri
    11, // Ross 154
    15, // Ross 128
    39, // Lacaille 8760
    42, // DENIS 1048-39
    45, // Wolf 1061
    46, // Wolf 424
    52, // LP 731-58
  ]),
  sirius_compact: Object.freeze([
    5, // Wolf 359
    6, // Lalande 21185
    7, // Sirius
    27, // G51-15
    32, // L 372-58
    34, // Luyten's Star
    36, // Kapteyn's Star
  ]),
  eridani_federation: Object.freeze([
    9, // L 726-8
    13, // Epsilon Eridani
    // Ties with Sol on jumps, but links only to Eridani stars (9, 48), so it
    // would be cut off from Sol if it sat there.
    14, // Lacaille 9352
    31, // Tau Ceti
    33, // L 725-32
    35, // SO 0253+1652
    48, // CD-37 15492
    49, // van Maanen's Star
    50, // L 1159-16
  ]),
  outer_reach: Object.freeze([
    51, // L 143-23
    55, // L 145-141
    56, // G158-27
    57, // Ross 780
    63, // Groombridge 1618
    64, // DENIS 0255-47
    65, // BD+20 2465
    67, // LP 944-20
    73, // 70 Ophiuchi
    75, // Altair
    76, // G9-38
    78, // L 722-22
    82, // Lalande 25372
    91, // Sigma Draconis
    92, // L 668-21
    105, // CD-40 9712
    115, // Delta Pavonis
  ]),
});
