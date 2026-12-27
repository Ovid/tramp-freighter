import { describe, expect, it } from 'vitest';

import EN from '@i18n/locales/en/index.js';
import ZH_HANS from '@i18n/locales/zh-Hans/index.js';

/**
 * One game term, one Chinese word, so the player recognises in dialogue what
 * the panels name. Each row is a rejected translation and the one the game
 * uses. The wording is standard written Mandarin of mainland China.
 */
const REJECTED = [
  [/舰长|机长/u, '船长 (captain)'],
  [/飞行器|太空船|宇宙飞船/u, '飞船 (ship)'],
  [/发动机/u, '引擎 (engine)'],
  [/燃油|省油|加油/u, '燃料 (fuel)'],
  [/生命维持|生命支持/u, '维生系统 (life support)'],
  [/跳跃|曲速|折跃/u, '跃迁 (jump)'],
  [/虫孔/u, '虫洞 (wormhole)'],
  [/太空站/u, '空间站 (station)'],
  [/信用额|信用币|积分/u, '信用点 (credits)'],
  [/任务板|公告板/u, '委托板 (job board)'],
  [/业力|因果/u, '善恶值 (karma)'],
  [/亡命之徒|不法分子/u, '法外之徒 (outlaws)'],
  [/受限(?:货|商|物)|禁运/u, '管制 (restricted)'],
  [/航程扩展|航程延伸/u, '增程器 (Range Extender)'],
  [/泊船费|码头费/u, '停靠费 (docking fee)'],
  [/科尔(?:的)?扣款/u, '科尔抽成 (Cole’s cut)'],
  // Cole adds interest every 30 days
  [/利息(?:每天|每日|天天|一天天)/u, 'wording that doesn’t say daily'],
  // One of Cole's jobs has nothing to deliver, and it can be late too
  [/未能按时送达/u, '已超过期限 (the deadline has passed)'],
  // The call is the player's own, not one they meet
  [/遇到求救信号/u, '呼救成功率 (the odds that a distress call works)'],
  // It could as well mean a good price to sell at
  [/价格相当不错/u, '特别便宜 (the rumor names a low price)'],
  // Words of Taiwan or Hong Kong that a mainland player would stumble on
  [/资讯|网路|滑鼠|软体|程式|萤幕|品质/u, 'the mainland word'],
  // Internet slang dates quickly and other readers may not know it
  [/给力|牛逼|老铁|氪金|土豪|兄弟|哥们/u, 'plain wording'],
];

const PRONOUN = /[他她]/gu;

/**
 * How many 他 or 她 mean someone else, in lines that involve Vasquez: Tanaka, her
 * sister, or other people (他们). 他们 counts because it is the literal mistake for
 * the English "they".
 */
const OTHERS_PRONOUNS = {
  'dialogue.vasquez_epsilon.explore_more': 1,
  'dialogue.vasquez_epsilon.region_talk': 1,
  'dialogue.vasquez_epsilon.greeting.metEngineer': 1,
  'dialogue.vasquez_epsilon.greeting.tanakaReady': 1,
  'dialogue.vasquez_epsilon.tanaka_message': 4,
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp': 1,
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint': 2,
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why': 1,
  'dialogue.vasquez_epsilon.tanaka_recommendation': 2,
  'dialogue.vasquez_epsilon.tanaka_advice': 3,
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing': 1,
  'dialogue.vasquez_epsilon.tanaka_patience': 1,
  'dialogue.vasquez_epsilon.pavonis_prep': 1,
  'dialogue.tanaka_barnards.mission_4_offer': 3,
  'dialogue.tanaka_barnards.mission_4_yumi_backstory': 4,
  'dialogue.tanaka_barnards.mission_4_accepted': 2,
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed': 1,
  'dialogue.tanaka_barnards.greeting.line.stage4Pending': 1,
};

describe('Simplified Chinese glossary', () => {
  it('uses one word per game term', () => {
    const problems = Object.entries(ZH_HANS).flatMap(([key, message]) =>
      REJECTED.filter(([wrong]) => wrong.test(message)).map(
        ([, right]) => `${key}: use ${right}`
      )
    );
    expect(problems).toEqual([]);
  });

  it('has no traditional characters', () => {
    const traditional = /[們個這來說時會過還後開關錢艙貨買賣點麼嗎]/u;
    const found = Object.keys(ZH_HANS).filter((key) =>
      traditional.test(ZH_HANS[key])
    );
    expect(found).toEqual([]);
  });

  // Vasquez is they/them, so no 他 or 她 in a line by or about Vasquez may be
  // theirs. A new one fails here until someone has checked whose it is.
  it('gives Vasquez no gender', () => {
    const found = Object.fromEntries(
      Object.entries(ZH_HANS)
        .filter(
          ([key, message]) =>
            /巴斯克斯/u.test(message) ||
            key.startsWith('dialogue.vasquez_epsilon.') ||
            key.startsWith('npc.vasquez_epsilon.')
        )
        .map(([key, message]) => [
          key,
          message.replaceAll(/其他/gu, '').match(PRONOUN)?.length,
        ])
        .filter(([, count]) => count)
    );
    expect(found).toEqual(OTHERS_PRONOUNS);
  });

  // An elder who says 孩子 (child) says 你, but he says 您 until the family tier
  it('has Father Okonkwo call the player 朋友, not 孩子', () => {
    const found = Object.keys(ZH_HANS).filter(
      (key) =>
        key.startsWith('dialogue.okonkwo_ross154.') &&
        ZH_HANS[key].includes('孩子')
    );
    expect(found).toEqual([]);
  });

  it('leaves no English sentence untranslated', () => {
    const latin = /[A-Za-z]{2,} [A-Za-z]{2,}/u;
    const same = Object.keys(ZH_HANS).filter(
      (key) => ZH_HANS[key] === EN[key] && latin.test(EN[key])
    );
    // The game's name stays in English
    expect(same.sort()).toEqual([
      'app.gameTitle',
      'app.pageTitle',
      'endgame.credits.title',
      'title.gameName',
    ]);
  });

  // The button pays what the player has, which may be far less than the debt
  it('promises to clear the debt only once it is cleared', () => {
    expect(ZH_HANS['finance.panel.payAll']).not.toMatch(/还清/u);
    expect(ZH_HANS['finance.panel.payAllWithFee']).not.toMatch(/还清/u);
  });

  // The outcome panel shows these beside a label that already names the thing
  it('does not name the resource twice in an outcome', () => {
    expect(ZH_HANS['danger.outcome.fuelChange']).not.toMatch(/燃料/u);
    expect(ZH_HANS['danger.outcome.cargoChange']).not.toMatch(/货物/u);
  });
});
