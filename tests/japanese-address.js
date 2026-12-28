/**
 * Polite Japanese (です, ます, and requests with ください), which only a formal
 * speaker uses. Some words end in ます or start with です themselves (覚ます,
 * ますます, ですら), and are not polite.
 */
export const JA_POLITE =
  /です(?!ら)|でした|でしょう|(?<![覚済冷澄励悩騙]|ます)ます(?!ます)|ました|ません|ましょう|ませ(?=[。！？…―」\u3000 ]|$)|ください/u;

// The half-width space is what speech() puts between two quoted passages
const END = '(?=[。！？…―」\u3000 ]|$)';

/**
 * Plain Japanese that a formal speaker never says to someone: 君 and お前, a
 * sentence that ends in だ or a casual particle, and a question without です or
 * ます. A plain verb alone is not counted, as clipped polite speech has it too,
 * and neither is a lone question word (何か？).
 */
export const JA_PLAIN = new RegExp(
  [
    '君|お前|あんた',
    `(?<!(?<![まさ])ま|(?<!な)た|ん)だ${END}`,
    // Explanatory んだ (行くんだ), not a past tense (読んだ)
    `[ないるうくぐすつぬぶむた]んだ${END}`,
    `だ(?:よ[ねな]?|ね|な|ぞ|ぜ|ろう)${END}`,
    `(?:して|って|て|で)くれ${END}`,
    `(?:(?<![でま])す|(?<!しょ|ど)う|(?<!くださ)い|[くぐつぬぶむる]|(?<!まし|でし|あな|ま)た)(?:よ[ねな]?|ね|ぞ|ぜ|な)${END}`,
    '(?:(?<![でま])す|(?<!しょ)う|[くぐつぬぶむる]|(?<!まし|でし|あな|ま)た|(?<!くださ|は)い)？',
    '(?:(?<![でま])す|[ないうくぐつぬぶむる]|(?<!まし|でし|あな|ま)た)の？',
    `(?:(?<!くださ)い|る|く|だ|の|(?<!まし|でし|[あど]な)た)か${END}`,
    // 大丈夫か？ and 飲むか？, but not 何か？
    '(?<!です|ます|でした|ました|しょう|ません|[何誰確]|いつ|どこ|どう|なぜ|なに|だれ|どなた|どちら|ほか|いくら|いくつ)か？',
  ].join('|'),
  'u'
);
