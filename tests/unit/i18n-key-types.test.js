import path from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// tsc checks src only, so an @ts-expect-error in a test proves nothing:
// compile a snippet against the project's own settings instead
function diagnosticsFor(code) {
  const root = process.cwd();
  const { config } = ts.readConfigFile(
    path.join(root, 'jsconfig.json'),
    ts.sys.readFile
  );
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const file = path.join(root, 'src', '__key_check__.js');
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

describe('MessageKey', () => {
  it('rejects a key English does not have, and accepts one it does', () => {
    const header = "import { t } from '@i18n/index.js';\n";
    expect(
      diagnosticsFor(`${header}t('title.subtitel');\n`).join('\n')
    ).toMatch(/title\.subtitel/);
    expect(diagnosticsFor(`${header}t('title.subtitle');\n`)).toEqual([]);
  }, 60_000);
});
