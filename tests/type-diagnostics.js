import path from 'node:path';

import ts from 'typescript';

/**
 * Returns tsc's messages for a snippet compiled as a file in src against the
 * project's own settings. tsc checks src only, so an @ts-expect-error in a
 * test proves nothing.
 *
 * @param {string} code - Module source to check
 * @returns {string[]}
 */
export function typeDiagnosticsFor(code) {
  const root = process.cwd();
  const { config } = ts.readConfigFile(
    path.join(root, 'jsconfig.json'),
    ts.sys.readFile
  );
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const file = path.join(root, 'src', '__type_check__.js');
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile.bind(host);
  host.readFile = (name) => (name === file ? code : readFile(name));
  const exists = host.fileExists.bind(host);
  host.fileExists = (name) => name === file || exists(name);
  const program = ts.createProgram([file], { ...options, noEmit: true }, host);
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(file))
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
}
