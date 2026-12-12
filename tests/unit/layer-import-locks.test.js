import { describe, it, expect } from 'vitest';
import { ESLint } from 'eslint';

// Runs the real lint config, so a lock that only matches one spelling of an
// import path (the named alias but not `@/` or `./`) is caught here.
const eslint = new ESLint({ cwd: process.cwd() });

async function importErrors(filePath, source) {
  const [result] = await eslint.lintText(`import x from '${source}';\nx();\n`, {
    filePath,
  });
  return result.messages.filter((m) => m.ruleId === 'no-restricted-imports');
}

describe('layer import locks', () => {
  it.each([
    ['src/features/x/X.jsx', '@game/data/star-data.js'],
    ['src/features/x/X.jsx', '@/game/data/star-data.js'],
    ['src/features/x/X.jsx', '@/game/game-npcs'],
    ['src/components/X.jsx', '@/game/data/star-data'],
    ['src/hooks/useX.js', '@/game/game-npcs.js'],
    ['src/context/XContext.jsx', '@game/data/star-data'],
    ['src/App.jsx', './game/data/star-data.js'],
    ['src/App.jsx', './game/game-npcs'],
    ['src/hooks/useX.js', '@features/x/y'],
    ['src/hooks/useX.js', '@/features/x/y'],
    ['src/game/x.js', '@components/ui-config.js'],
    ['src/game/x.js', '@/components/ui-config.js'],
    ['src/game/x.js', '@/hooks/useX'],
    ['src/game/x.js', '@/context/GameContext'],
    ['src/game/x.js', '@/features/x/y'],
    ['src/game/state/x.js', '@game/render-config.js'],
    ['src/game/state/x.js', '@/game/render-config'],
  ])('%s may not import %s', async (filePath, source) => {
    expect(await importErrors(filePath, source)).not.toEqual([]);
  });

  it.each([
    ['src/features/x/X.jsx', '@hooks/useStarData'],
    ['src/hooks/useX.js', '@components/ui-config.js'],
    ['src/game/x.js', '@game/render-config.js'],
    ['src/main.jsx', './game/data/star-data'],
  ])('%s may import %s', async (filePath, source) => {
    expect(await importErrors(filePath, source)).toEqual([]);
  });
});
