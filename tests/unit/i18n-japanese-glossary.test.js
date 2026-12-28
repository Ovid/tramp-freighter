import { describe, expect, it } from 'vitest';

import EN from '@i18n/locales/en/index.js';
import JA from '@i18n/locales/ja/index.js';

import { messageFor } from '../captain-forms.js';
import { playerLineKeys } from '../player-lines.js';

/**
 * One game term, one Japanese word, so the player recognises in dialogue what
 * the panels name. Each row is a rejected translation and the one the game
 * uses. The wording is contemporary standard Japanese.
 */
const REJECTED = [
  [/キャプテン|艦長|機長/u, '船長 (captain)'],
  [/宇宙船|宇宙艇/u, '船 (ship)'],
  [/ワープ|跳躍/u, 'ジャンプ (jump)'],
  [/ウォームホール|虫食い穴/u, 'ワームホール (wormhole)'],
  [/宇宙ステーション|宇宙港/u, 'ステーション (station)'],
  [/セクター/u, '宙域 (sector)'],
  [/ミッション/u, '依頼 (job)'],
  [/(?<!依頼)掲示板/u, '依頼掲示板 (job board)', ['game.mission.notOnBoard']],
  [/生命維持装置|ライフサポート/u, '生命維持 (life support)'],
  [/トレーダー|(?<!交易)商人/u, '交易商 (trader)'],
  [/アウトロー|ならず者/u, '無法者 (outlaws)'],
  [/市民/u, '民間人 (civilians)'],
  [/制限品|制限物|制限貨物/u, '規制品 (restricted goods)'],
  [/ドッキング料金|停泊料|入港料/u, 'ドッキング料 (docking fee)'],
  [/航続距離延長/u, 'レンジエクステンダー (Range Extender)'],
  [/田中・?ドライブ/u, 'タナカ・ドライブ (Tanaka Drive)'],
  [/注目度/u, '警戒度 (Cole’s attention)'],
  [/負債|債務(?!者)/u, '借金 (debt)'],
  [/カーゴ|船倉|荷室|船荷室/u, '貨物室 (hold)'],
  [/(?<!医)薬品/u, '医薬品 (medicine)'],
  [/電子(?:部品|製品)/u, '電子機器 (electronics)'],
  [/積荷リスト|貨物目録/u, '積荷目録 (cargo manifest)'],
  [/クレジット(?:ポイント|額)/u, 'クレジット (credits)'],
  [/くじゃく座|孔雀座/u, 'パヴォニス (Pavonis)'],
  [/ケンタウルス/u, 'ケンタウリ (Centauri)'],
  // Everyday Japanese uses this word for a common-law marriage
  [/内縁/u, '中核 (inner)'],
  // Pirates take a few percent off one system; this says it is destroyed
  [/破壊/u, '損傷 (damage)'],
  // An X with 評判が悪い has a bad name of its own
  [/(?<!から)の評判[がを]/u, 'からの評判 (standing with someone)'],
  [/網羅率/u, 'カバレッジ (coverage)'],
  // つ has no zero and stops at nine
  [
    /number\}つ/u,
    '個 (a count of things)',
    ['dialogue.tanaka_barnards.greeting.line.stage2Done'],
  ],
  // 5の星系 can read as star system number 5
  [/number\}の星系/u, 'か所 (a count of systems)'],
  // Reads first as civilians who looted
  [/略奪した民間人/u, '民間人からの略奪 (civilians looted)'],
  // 反応 is a chemical or nuclear reaction, not recoil
  [/反応質量/u, '推進剤 (reaction mass)'],
  // まで reads as the damage left over, not as the most that is repaired
  [/損傷を[^。]*まで修理/u, '最大…分修理 (up to N% of damage)'],
  // Xには…が見える says that X sees it
  [/目には厄介事が見え/u, '厄介事を抱えた目 (trouble in your eyes)'],
  // Internet slang dates quickly and other readers may not know it
  [/ガチ|エモい|草生え|ワンチャン/u, 'plain wording'],
];

/**
 * How many 彼 or 彼女 mean someone else, in lines that involve Vasquez: Tanaka,
 * her sister, or other people. A new one fails here until someone has checked
 * whose it is.
 */
const OTHERS_PRONOUNS = {};

// 俺 and 僕 are a man's words for himself, and あたし and a final わ a woman's.
// なあ, 〜てくれ, and またな are a man's way to open, ask, and part. A choice in
// a select can end at its brace, with no final mark
const GENDERED =
  /俺|僕|あたし|[だるいたうくぐすつぬぶむ]わ(?:よ|ね)?(?=[。！？…―」}\u3000]|$)|かしら|[だるいたうくぐすつぬぶむ]ぜ|なあ、|[てで]くれよ?(?=[。！？…―」}\u3000]|$)|またな/u;

describe('Japanese glossary', () => {
  it('uses one word per game term', () => {
    const problems = Object.entries(JA).flatMap(([key, message]) =>
      REJECTED.filter(
        ([wrong, , except]) => wrong.test(message) && !except?.includes(key)
      ).map(([, right]) => `${key}: use ${right}`)
    );
    expect(problems).toEqual([]);
  });

  it('has no simplified Chinese characters', () => {
    const chinese = /[们这说时过还开关钱舱货买卖么吗进发动见应图]/u;
    const found = Object.keys(JA).filter((key) => chinese.test(JA[key]));
    expect(found).toEqual([]);
  });

  // Vasquez is they/them, so no 彼 or 彼女 in a line by or about Vasquez may be
  // theirs
  it('gives Vasquez no gender', () => {
    const found = Object.fromEntries(
      Object.entries(JA)
        .filter(
          ([key, message]) =>
            /バスケス/u.test(message) ||
            key.startsWith('dialogue.vasquez_epsilon.') ||
            key.startsWith('npc.vasquez_epsilon.')
        )
        .map(([key, message]) => [key, message.match(/彼女?/gu)?.length])
        .filter(([, count]) => count)
    );
    expect(found).toEqual(OTHERS_PRONOUNS);
  });

  it('gives the player no gender in what they say', () => {
    const found = [...playerLineKeys(JA)].filter((key) =>
      GENDERED.test(messageFor(JA[key]))
    );
    expect(found).toEqual([]);
  });

  it.each([
    '{captainRegister, select, tu {待ってくれ} other {お待ちください}}',
    '{captainRegister, select, tu {行くわ} other {行きます}}',
    '待ってくれ――',
    '待ってくれよ。',
    '行くぜ。',
    'やったぜ！',
  ])('counts %s as gendered', (text) => expect(text).toMatch(GENDERED));

  it('leaves no English sentence untranslated', () => {
    const latin = /[A-Za-z]{2,} [A-Za-z]{2,}/u;
    const same = Object.keys(JA).filter(
      (key) => JA[key] === EN[key] && latin.test(EN[key])
    );
    // The game's name stays in English
    expect(same.sort()).toEqual([
      'app.gameTitle',
      'app.pageTitle',
      'endgame.credits.title',
      'title.gameName',
    ]);
  });

  // Yumi is Yuki Tanaka's older sister. English says only "sister"
  it('calls nobody but Yuki Tanaka a younger sister', () => {
    const found = Object.keys(JA).filter(
      (key) =>
        /妹/u.test(JA[key].replaceAll('姉妹', '')) &&
        !key.startsWith('dialogue.yumi_delta_pavonis.')
    );
    expect(found).toEqual([]);
  });

  // 借金 is Cole's debt, which the player may still have after repaying a friend
  it("does not call a character's loan the debt to Cole", () => {
    const loans = Object.keys(JA).filter((key) =>
      /^game\.npc\.(?:loan|noLoan)/.test(key)
    );
    expect(loans.length).toBeGreaterThan(0);
    expect(loans.filter((key) => JA[key].includes('借金'))).toEqual([]);
  });

  // The button pays what the player has, which may be far less than the debt
  it('promises to clear the debt only once it is cleared', () => {
    expect(JA['finance.panel.payAll']).not.toMatch(/完済/u);
    expect(JA['finance.panel.payAllWithFee']).not.toMatch(/完済/u);
  });

  // The outcome panel shows these beside a label that already names the thing
  it('does not name the resource twice in an outcome', () => {
    expect(JA['danger.outcome.fuelChange']).not.toMatch(/燃料/u);
    expect(JA['danger.outcome.cargoChange']).not.toMatch(/貨物|積荷/u);
  });
});
