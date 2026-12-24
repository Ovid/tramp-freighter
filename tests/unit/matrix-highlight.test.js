import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import codeMap from 'virtual:code-map';

import { highlight } from '../../src/features/matrix/highlight.js';

/** The text of every part of one kind. */
const ofKind = (source, kind) =>
  highlight(source)
    .filter((part) => part.kind === kind)
    .map((part) => part.text);

describe('highlighting source', () => {
  it('tells the kinds of code apart', () => {
    const source = "const a = 'const'; // const\nreturn 12 + /'/.x;";
    expect(ofKind(source, 'keyword')).toEqual(['const', 'return']);
    expect(ofKind(source, 'string')).toEqual(["'const'", "/'/"]);
    expect(ofKind(source, 'comment')).toEqual(['// const']);
    expect(ofKind(source, 'number')).toEqual(['12']);
  });

  it('knows JSX, where text is not code', () => {
    const source = '<b id="x">Don\'t return {`a${n}b`}</b>';
    expect(ofKind(source, 'tag')).toEqual(['b', 'id', 'b']);
    expect(ofKind(source, 'string')).toEqual(['"x"', '`a${', '}b`']);
    expect(ofKind(source, 'keyword')).toEqual([]);
  });

  it('does not take a property for a keyword', () => {
    expect(ofKind('module.default; a?.delete()', 'keyword')).toEqual([]);
  });

  it('changes no character of any file on the map', () => {
    const changed = codeMap.files.filter(({ path }) => {
      const source = readFileSync(path, 'utf8');
      const parts = highlight(source);
      return parts.map(({ text }) => text).join('') !== source;
    });
    expect(changed.map(({ path }) => path)).toEqual([]);
  });
});
