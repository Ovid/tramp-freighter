// Region membership by primary star id (companions follow their primary).
// Star names are in the comments; the catalog is the source of truth.
// Generated once by the spec's B' rule; these lists are now the source of truth.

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
    21, // 61 Cygni
    23, // Struve 2398
    25, // Groombridge 34
    40, // Kruger 60
    53, // BD+68 946
  ]),
  centauri_cluster: Object.freeze([
    1, // Alpha Centauri
    3, // Proxima Centauri
    11, // Ross 154
    15, // Ross 128
    28, // Epsilon Indi
    37, // SCR 1845-6357
    39, // Lacaille 8760
    42, // DENIS 1048-39
    45, // Wolf 1061
    46, // Wolf 424
    52, // LP 731-58
    54, // CD-46 11540
    117, // Luhman 16
    121, // WISE 1639-6847
  ]),
  sirius_compact: Object.freeze([
    5, // Wolf 359
    6, // Lalande 21185
    7, // Sirius
    27, // G51-15
    32, // L 372-58
    34, // Luyten's Star
    36, // Kapteyn's Star
    43, // Ross 614
    119, // WISE 0855-0714
    120, // UGPS 0722-0540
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
    58, // G208-44
    61, // Lalande 21258
    63, // Groombridge 1618
    64, // DENIS 0255-47
    65, // BD+20 2465
    66, // L 354-89
    67, // LP 944-20
    68, // CD-44 11909
    69, // Omicron² Eridani
    72, // BD+43 4305
    73, // 70 Ophiuchi
    75, // Altair
    76, // G9-38
    78, // L 722-22
    80, // G99-49
    81, // G254-29
    82, // Lalande 25372
    83, // LP 656-38
    84, // LP 816-60
    85, // Stein 2051
    87, // Wolf 294
    88, // 2MASS 1835+32
    89, // Wolf 1453
    90, // 2MASS 0415-09
    91, // Sigma Draconis
    92, // L 668-21
    94, // Ross 47
    95, // L 205-128
    96, // Wolf 1055
    98, // L 674-15
    99, // Lalande 27173
    103, // L 347-14
    104, // Ross 882
    105, // CD-40 9712
    106, // Eta Cassiopeiae
    108, // Lalande 46650
    109, // 36 Ophiuchi
    112, // CD-36 13940
    114, // 82 Eridani
    115, // Delta Pavonis
    116, // Wolf 1481
    122, // WISE 1741+2553
    123, // 2MASS 1506+7027
    124, // 2MASS 0817-6155
    125, // WISE 1540-5101
    126, // 2MASS 0939-2448
    127, // 2MASS 1114-2618
    128, // WISE 0350-5658
    129, // GJ 661
    131, // WISE 1541-2250
    132, // GJ 268
    134, // SIMP 0136+0933
  ]),
});

// The inner regions grow outward from these stars (Sol, Alpha Centauri, Sirius, Epsilon Eridani).
/** @type {Readonly<Record<Exclude<import('@game/state/game-state').RegionId, 'outer_reach'>, number>>} */
export const REGION_ANCHORS = Object.freeze({
  sol_sphere: 0,
  centauri_cluster: 1,
  sirius_compact: 7,
  eridani_federation: 13,
});
