/**
 * Polite Japanese (です, ます, and requests with ください), which only a formal
 * speaker uses. Some verbs end in ます themselves (覚ます), and are not polite.
 */
export const JA_POLITE =
  /です|でした|でしょう|(?<![覚済冷澄励悩騙])ます|ました|ません|ましょう|ませ(?=[。！？」]|$)|ください/u;

const END = '(?=[。！？…―」　]|$)';

/**
 * Plain Japanese that a formal speaker never says to someone: 君 and お前, a
 * sentence that ends in だ or a casual particle, and a question without です or
 * ます. A plain verb alone is not counted, as clipped polite speech has it too.
 */
export const JA_PLAIN = new RegExp(
  [
    '君|お前|あんた',
    `(?<![またん])だ${END}`,
    `だ(?:よ|ね|な|ぞ|ぜ|ろう)${END}`,
    `(?:して|って|て|で)くれ${END}`,
    `(?:(?<![でま])す|(?<!しょ)う|(?<!くださ)い|[くぐつぬぶむる])(?:よ|ぞ|ぜ|な)${END}`,
    '(?:(?<![でま])す|(?<!しょ)う|[くぐつぬぶむる])？',
    `(?:(?<!くださ)い|る|く|だ)か${END}`,
  ].join('|'),
  'u'
);
