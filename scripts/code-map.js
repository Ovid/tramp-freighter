/**
 * @fileoverview Measures the project's own code for the in-game code viewer:
 * every source file, what it links to, and the evidence about it. Which
 * region a file belongs to is in code-map-regions.js.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import ts from 'typescript';

import { aliases } from '../shared-config.js';
import { REGION_IDS, regionOf } from './code-map-regions.js';

const REPO_FILES = 'https://github.com/Ovid/tramp-freighter/blob';

const SOURCE_FILE = /^src\/(?!i18n\/locales\/).*\.jsx?$/;
const TEST_FILE = /^tests\/.*\.test\.jsx?$/;
// In the order Vite tries them
const ENDINGS = ['', '.js', '.jsx', '/index.js', '/index.jsx'];

/** Paths under `dir`, relative to `root`, that match `pattern`. */
function listFiles(root, dir, pattern) {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir), { recursive: true })
    .map((name) => `${dir}/${name}`)
    .filter((path) => pattern.test(path))
    .sort();
}

/**
 * The paths a file imports when it runs. Types named in comments don't count,
 * and neither does an import() whose path is worked out at run time.
 */
function importedNames(path, text) {
  const tree = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JSX
  );
  const names = [];
  const visit = (node) => {
    const name =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
        ? node.moduleSpecifier
        : ts.isCallExpression(node) &&
            node.expression.kind === ts.SyntaxKind.ImportKeyword
          ? node.arguments[0]
          : undefined;
    if (name && ts.isStringLiteralLike(name)) names.push(name.text);
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return names;
}

/** The file an import reaches, relative to `root`, or null for a package or a missing file. */
function resolveImport(root, fromPath, name) {
  let base;
  if (name.startsWith('.')) {
    base = resolve(root, dirname(fromPath), name);
  } else {
    const alias = aliases.find(
      ({ find }) => name === find || name.startsWith(`${find}/`)
    );
    if (!alias) return null;
    base = join(
      root,
      relative(process.cwd(), alias.replacement),
      name.slice(alias.find.length)
    );
  }
  const found = ENDINGS.map((ending) => base + ending).find(
    (path) => existsSync(path) && statSync(path).isFile()
  );
  return found ? relative(root, found) : null;
}

/** The mapped files that `path` imports, each once. */
function linksFrom(root, path, text, mapped) {
  const targets = importedNames(path, text).map((name) =>
    resolveImport(root, path, name)
  );
  return [...new Set(targets)]
    .filter((target) => target !== path && mapped.has(target))
    .sort();
}

const lineCount = (text) => text.replace(/\n$/, '').split('\n').length;

/** What the comment that opens a file says the file is for. */
function overviewOf(text) {
  const comment = /^(?:#!.*\n)?\/\*\*([\s\S]*?)\*\//.exec(text)?.[1];
  if (!comment?.includes('@fileoverview')) return '';
  const lines = comment
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trimEnd())
    .join('\n')
    .replace(/^\s*@fileoverview\s+/, '')
    // The first other tag ends the overview. @game/... is an alias, not a tag.
    .replace(/^@\w+(\s|$)[\s\S]*/m, '')
    .replace(/^(.*Spec|Validates): Requirements?.*$/gm, '')
    .replace(/^Architecture: react-migration$/gm, '')
    .trim()
    .split('\n');
  // The source wraps prose at 80 columns; the viewer wraps it to fit. Lists
  // and samples keep their lines.
  const keepsLine = (line) => line === '' || /^(\s|- )/.test(line);
  return lines
    .reduce((out, line, i) => {
      const joins = i > 0 && !keepsLine(line) && !keepsLine(lines[i - 1]);
      return out + (i === 0 ? '' : joins ? ' ' : '\n') + line;
    }, '')
    .replace(/\n{3,}/g, '\n\n');
}

/**
 * Rounded down, so that only complete coverage reads 100. Null when nothing
 * was measured, including a file with no statements to run.
 */
function percentCovered(counts) {
  if (counts.length === 0) return null;
  return Math.floor(
    (100 * counts.filter((count) => count > 0).length) / counts.length
  );
}

/** A name used by several files gets its folder: `danger.js (constants)`. */
function labelsFor(paths) {
  const nameOf = (path) => path.split('/').at(-1);
  const uses = new Map();
  for (const path of paths) {
    uses.set(nameOf(path), (uses.get(nameOf(path)) ?? 0) + 1);
  }
  return (path) =>
    uses.get(nameOf(path)) > 1
      ? `${nameOf(path)} (${path.split('/').at(-2)})`
      : nameOf(path);
}

/**
 * @param {object} options
 * @param {string} options.root - The project's folder
 * @param {Record<string, {s: Record<string, number>}> | null} options.coverage -
 *   Istanbul's coverage-final.json, by absolute path; null says "not measured"
 * @param {string | null} options.commit - What the links to GitHub point to;
 *   null means main
 * @returns {import('virtual:code-map').CodeMap}
 */
export function buildCodeMap({ root, coverage, commit }) {
  const paths = listFiles(root, 'src', SOURCE_FILE);
  const testPaths = listFiles(root, 'tests', TEST_FILE);
  const mapped = new Set(paths);
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const labelOf = labelsFor(paths);
  const statementsOf = (path) =>
    Object.values(coverage?.[join(root, path)]?.s ?? {});

  const files = paths.map((path) => {
    const text = read(path);
    return {
      path,
      label: labelOf(path),
      region: regionOf(path),
      lines: lineCount(text),
      coverage: percentCovered(statementsOf(path)),
      overview: overviewOf(text),
      uses: linksFrom(root, path, text, mapped),
      usedBy: [],
      tests: [],
    };
  });
  const byPath = new Map(files.map((file) => [file.path, file]));
  for (const file of files) {
    for (const target of file.uses) byPath.get(target).usedBy.push(file.path);
  }
  for (const path of testPaths) {
    for (const target of linksFrom(root, path, read(path), mapped)) {
      byPath.get(target).tests.push(path);
    }
  }

  const built = `${REPO_FILES}/${commit ?? 'main'}/`;
  return {
    files,
    regions: REGION_IDS.map((id) => ({
      id,
      files: files
        .filter((file) => file.region === id)
        .sort((a, b) => b.lines - a.lines)
        .map((file) => file.path),
    })).filter((region) => region.files.length > 0),
    adrs: listFiles(root, 'paad/adrs', /\.md$/).map((path) => ({
      title: read(path)
        .split('\n', 1)[0]
        .replace(/^# ADR \d+: /, '')
        .replaceAll('`', ''),
      url: built + path,
    })),
    totals: {
      files: files.length,
      testFiles: testPaths.length,
      coverage: percentCovered(paths.flatMap(statementsOf)),
      unmeasured: files.filter((file) => file.coverage === null).length,
      untested: files.filter((file) => file.tests.length === 0).length,
    },
    links: {
      built,
      backlog: `${REPO_FILES}/main/docs/backlog.md`,
      reviewBacklog: `${REPO_FILES}/main/paad/code-reviews/backlog.md`,
    },
  };
}
