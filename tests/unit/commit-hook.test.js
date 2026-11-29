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
  it('allows a heredoc in a separate command before a plain commit', () => {
    expect(
      run(bash('python3 - <<\'EOF\'\nprint(1)\nEOF\ngit commit -m "plain"'))
    ).toBe(0);
  });
  it('blocks a substituted message even after another command', () => {
    expect(run(bash('npm test && git commit -m "$(cat msg.txt)"'))).toBe(2);
  });
  it('blocks the multi-line $(cat <<EOF) form', () => {
    expect(run(bash('git commit -m "$(cat <<\'EOF\'\nsubject\nEOF\n)"'))).toBe(
      2
    );
  });
  // Separators inside a quoted message must not end the scan early.
  it.each([
    ['git commit -m "fix; $(cat m)"'],
    ['git commit -m "a | b" -F - <<EOF'],
    ['git commit -m "a && $(cat m)"'],
    ['git commit -m "line one\n$(cat m)"'],
    ['git commit -m "`cat m`"'],
    ['git commit -F <(cat m)'],
  ])('blocks %j', (command) => {
    expect(run(bash(command))).toBe(2);
  });
  it('blocks when its input is unreadable', () => {
    expect(run('not json')).toBe(2);
  });
});
