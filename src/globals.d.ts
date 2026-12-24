/** @fileoverview Types for the globals the build defines. */

// Injected by Vite's define (shared-config.js).
declare const __APP_VERSION__: string;

// Built by scripts/code-map-plugin.js. A percentage is a whole number, rounded
// down, or null when it was not measured.
declare module 'virtual:code-map' {
  export interface CodeFile {
    /** From the project root, such as src/App.jsx */
    path: string;
    /** The file's name, with its folder if another file shares the name */
    label: string;
    region: string;
    lines: number;
    coverage: number | null;
    overview: string;
    uses: string[];
    usedBy: string[];
    /** The test files that import it themselves */
    tests: string[];
  }
  export interface CodeRegion {
    id: string;
    /** Paths, largest file first */
    files: string[];
  }
  export interface CodeMap {
    files: CodeFile[];
    regions: CodeRegion[];
    adrs: Array<{ title: string; url: string }>;
    totals: {
      files: number;
      testFiles: number;
      coverage: number | null;
      /** Files the coverage figure leaves out */
      unmeasured: number;
      /** Files that no test imports itself */
      untested: number;
    };
    links: {
      /** The start of a link to any file, as it was when this was built */
      built: string;
      backlog: string;
      reviewBacklog: string;
    };
  }
  const codeMap: CodeMap;
  export default codeMap;
}
