import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let base;
let work;

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'pipe' });

function commit(name) {
  writeFileSync(join(work, name), name);
  git(work, 'add', '.');
  git(
    work,
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.com',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-q',
    '-m',
    name
  );
}

const check = (...args) =>
  spawnSync('bash', [resolve('scripts/check-deployable.sh'), ...args], {
    cwd: work,
    encoding: 'utf-8',
  });

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), 'deployable-'));
  work = join(base, 'work');
  git(base, 'init', '-q', '--bare', 'origin.git');
  git(base, 'init', '-q', '-b', 'main', 'work');
  git(work, 'remote', 'add', 'origin', join(base, 'origin.git'));
  commit('first');
  git(work, 'push', '-q', 'origin', 'main');
});

afterEach(() => {
  rmSync(base, { recursive: true });
});

describe('check-deployable.sh', () => {
  it('passes a clean tree whose commit is on GitHub', () => {
    expect(check().status).toBe(0);
  });

  it('stops on a changed file', () => {
    writeFileSync(join(work, 'first'), 'changed');
    const { status, stderr } = check();
    expect(status).not.toBe(0);
    expect(stderr).toContain('first');
  });

  it('stops on an untracked file, even if git is set to hide them', () => {
    git(work, 'config', 'status.showUntrackedFiles', 'no');
    writeFileSync(join(work, 'new'), '');
    const { status, stderr } = check();
    expect(status).not.toBe(0);
    expect(stderr).toContain('new');
  });

  it('stops on a commit that was never pushed', () => {
    commit('second');
    const { status, stderr } = check();
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/push/i);
  });

  it('passes an older commit that a pushed branch contains', () => {
    commit('second');
    git(work, 'push', '-q', 'origin', 'main');
    git(work, 'checkout', '-q', 'HEAD~1');
    expect(check().status).toBe(0);
  });

  it('stops when the only branch holding the commit is gone from GitHub', () => {
    commit('second');
    git(work, 'push', '-q', 'origin', 'main:topic');
    git(join(base, 'origin.git'), 'branch', '-q', '-D', 'topic');
    expect(check().status).not.toBe(0);
  });

  it('stops when the code moved to another pushed commit meanwhile', () => {
    const started = git(work, 'rev-parse', 'HEAD').toString().trim();
    expect(check(started).status).toBe(0);
    commit('second');
    git(work, 'push', '-q', 'origin', 'main');
    const { status, stderr } = check(started);
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/changed/);
  });

  it('stops when GitHub cannot be reached', () => {
    git(work, 'remote', 'set-url', 'origin', join(base, 'nowhere'));
    expect(check().status).not.toBe(0);
  });
});

describe('make deploy', () => {
  it('checks, measures, and only then builds with the figures', () => {
    const makefile = readFileSync('Makefile', 'utf8');
    const recipe = makefile.slice(makefile.indexOf('\ndeploy:'));
    const steps = [
      'scripts/check-deployable.sh',
      '$(MAKE) cover',
      // Before the build: the suite leaves its own build in dist/
      '$(MAKE) e2e',
      'CODE_MAP_COVERAGE=1 $(MAKE) build',
      // Again, in case the code changed while the tests ran
      'scripts/check-deployable.sh "$$commit"',
      'cp -r dist/*',
    ].map((step) => recipe.indexOf(step));
    expect(steps).not.toContain(-1);
    expect(steps).toEqual(steps.toSorted((a, b) => a - b));
  });
});
