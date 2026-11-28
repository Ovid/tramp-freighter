import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

const HOOK = '.claude/hooks/block-commit-substitution.mjs';
const run = (input) =>
  spawnSync('node', [HOOK], { input, encoding: 'utf8' }).status;
const bash = (command) => JSON.stringify({ tool_input: { command } });

describe('commit-message hook', () => {
  it('allows a plain -m commit', () => {
    expect(run(bash('git commit -m "fix: thing" -m "body"'))).toBe(0);
  });
  it('blocks command substitution in a commit', () => {
    expect(run(bash('git commit -m "$(cat msg.txt)"'))).toBe(2);
  });
  it('blocks a heredoc in a commit', () => {
    expect(run(bash("git commit -F - <<'EOF'"))).toBe(2);
  });
  it('allows $( outside a commit', () => {
    expect(run(bash('echo $(date)'))).toBe(0);
  });
  it('blocks when its input is unreadable', () => {
    expect(run('not json')).toBe(2);
  });
});
