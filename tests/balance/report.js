/**
 * Sums up careers per bot, for checkBands to judge and `make balance` to print.
 */

/** @typedef {import('./harness.js').CareerResult} CareerResult */
/** @typedef {import('./harness.js').SampleDay} SampleDay */
/** @typedef {{ p10: number|null, median: number|null, p90: number|null }} Spread */
/**
 * @typedef {object} BotSummary
 * @property {number} runs
 * @property {Spread} payoff - Among the careers that paid Cole off
 * @property {number} payoffRate - Share that paid off at all
 * @property {(number|null)[]} payoffDays - Every career's, null for none
 * @property {number[]} startNetWorth
 * @property {Record<SampleDay, Spread>} netWorth - Among the careers sampled on
 *   that day; one that ended sooner is left out
 * @property {Record<SampleDay, Spread>} debt - Likewise
 * @property {string[]} stalls - Seeds that stalled
 * @property {{ total: number, median: number|null }} coleDraws
 * @property {number} lossRate - Share of careers that lost a ship
 * @property {string[]} outliers - Seeds outside p10-p90 on payoff day or net worth at 150
 */
/** @typedef {Record<string, BotSummary>} Summary */

// Must list every SampleDay: a cast in summarize() hides a missing one from tsc
/** @type {SampleDay[]} */
const DAYS = [60, 150, 300];

/**
 * Nearest-rank percentile
 *
 * @param {number[]} values
 * @param {number} q - 0..1
 * @returns {number|null}
 */
export function percentile(values, q) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)] ?? null;
}

/** @param {number[]} values @returns {Spread} */
function spread(values) {
  return {
    p10: percentile(values, 0.1),
    median: percentile(values, 0.5),
    p90: percentile(values, 0.9),
  };
}

/** @param {(number|null)[]} values @returns {number[]} */
const present = (values) =>
  values.filter((v) => v !== null).map((v) => /** @type {number} */ (v));

/**
 * @param {CareerResult[]} runs
 * @param {(run: CareerResult) => number|null} read
 * @returns {string[]} Seeds whose value lies outside p10-p90
 */
function outside(runs, read) {
  const { p10, p90 } = spread(present(runs.map(read)));
  if (p10 === null || p90 === null) return [];
  return runs
    .filter((run) => {
      const value = read(run);
      return value !== null && (value < p10 || value > p90);
    })
    .map((run) => run.seed);
}

/**
 * @param {CareerResult[]} results
 * @returns {Summary}
 */
export function summarize(results) {
  /** @type {Summary} */
  const summary = {};
  for (const bot of new Set(results.map((r) => r.bot))) {
    const runs = results.filter((r) => r.bot === bot);
    const payoffDays = runs.map((r) => r.payoffDay);
    const paid = present(payoffDays);
    const draws = runs.map((r) => r.coleDraws);
    const byDay = (/** @type {'netWorth'|'debt'} */ key) =>
      /** @type {Record<SampleDay, Spread>} */ (
        Object.fromEntries(
          DAYS.map((day) => [
            day,
            spread(present(runs.map((r) => r[key][day]))),
          ])
        )
      );
    summary[bot] = {
      runs: runs.length,
      payoff: spread(paid),
      payoffRate: paid.length / runs.length,
      payoffDays,
      startNetWorth: runs.map((r) => r.startNetWorth),
      netWorth: byDay('netWorth'),
      debt: byDay('debt'),
      stalls: runs.filter((r) => r.stall).map((r) => r.seed),
      coleDraws: {
        total: draws.reduce((a, b) => a + b, 0),
        median: percentile(draws, 0.5),
      },
      lossRate: runs.filter((r) => r.shipLosses > 0).length / runs.length,
      outliers: [
        ...new Set([
          ...outside(runs, (r) => r.payoffDay),
          ...outside(runs, (r) => r.netWorth[150]),
        ]),
      ],
    };
  }
  return summary;
}

/** @param {number|null} n */
const num = (n) => (n === null ? '—' : String(Math.round(n)));
/** @param {Spread} s */
const fmt = (s) => `${num(s.p10)} / ${num(s.median)} / ${num(s.p90)}`;

/**
 * @param {Summary} summary
 * @returns {string} One row per bot; spreads read p10 / median / p90
 */
export function formatTable(summary) {
  const head =
    '| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) | Lost a ship |';
  const rule = `|${'---|'.repeat(11)}`;
  const rows = Object.entries(summary).map(
    ([bot, s]) =>
      `| ${bot} | ${s.runs} | ${fmt(s.payoff)} | ${Math.round(s.payoffRate * 100)}% | ` +
      `${fmt(s.netWorth[60])} | ${fmt(s.netWorth[150])} | ${fmt(s.netWorth[300])} | ` +
      `${fmt(s.debt[150])} | ${s.stalls.length} | ${s.coleDraws.total}, ${num(s.coleDraws.median)} | ` +
      `${Math.round(s.lossRate * 100)}% |`
  );
  return [head, rule, ...rows].join('\n');
}
