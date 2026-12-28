/**
 * `make balance`: every bot over every seed, checked against BANDS. Slow, so
 * not part of `make all`.
 */
import { expect, it, vi } from 'vitest';
import { BANDS, checkBands, SEEDS } from './bands.js';
import { chaser } from './bots/chaser.js';
import { courier } from './bots/courier.js';
import { mixed } from './bots/mixed.js';
import { trader } from './bots/trader.js';
import { runCareer } from './harness.js';
import { formatTable, summarize } from './report.js';

it('bots meet the economy bands', async () => {
  // The game's own logging would bury the table
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const results = [];
  for (const bot of [mixed, courier, trader, chaser]) {
    for (const seed of SEEDS) results.push(await runCareer({ seed, bot }));
  }
  const { day, by } = BANDS.rescued;
  for (const seed of SEEDS) {
    results.push(
      await runCareer({
        seed,
        bot: { ...mixed, name: 'rescued' },
        maxDays: by,
        rescueOnDay: day,
      })
    );
  }
  const summary = summarize(results);
  const missed = checkBands(summary, BANDS);
  vi.restoreAllMocks();

  const lines = [formatTable(summary), ''];
  for (const [bot, s] of Object.entries(summary)) {
    lines.push(`${bot} outliers: ${s.outliers.join(', ') || 'none'}`);
    lines.push(`${bot} stalls: ${s.stalls.join(', ') || 'none'}`);
  }
  lines.push(
    '',
    missed.length ? `Missed:\n${missed.join('\n')}` : 'All bands met'
  );
  process.stdout.write(`\n${lines.join('\n')}\n`);

  expect(missed).toEqual([]);
});
