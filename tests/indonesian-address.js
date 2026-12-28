/** Anda, which only a formal speaker says, bare or with a particle */
export const FORMAL = /(?<!\p{L})Anda(?:nya|lah|kah|pun)?(?!\p{L})/u;

/**
 * Kamu, kau, and kau- on the front of a verb, and -mu, which is "your" and
 * "you" on the end of a word, each bare or with a particle. The lookaheads list
 * words that only happen to end in -mu or start with kau.
 */
export const FAMILIAR =
  /(?<!\p{L})(?:(?:kamu|kau|(?!(?:ilmu|tamu|jamu|semu|(?:ber|ke)?temu)(?:nya|lah|kah|pun)?(?!\p{L}))\p{L}+mu)(?:nya|lah|kah|pun)?(?!\p{L})|kau(?!(?:m|s)(?:nya|lah|kah|pun)?(?!\p{L}))\p{L}+)/iu;
