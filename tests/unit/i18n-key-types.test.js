import { describe, expect, it } from 'vitest';

import { typeDiagnosticsFor as diagnosticsFor } from '../type-diagnostics.js';

describe('MessageKey', () => {
  it('rejects a key English does not have, and accepts one it does', () => {
    const header = "import { t } from '@i18n/index.js';\n";
    expect(
      diagnosticsFor(`${header}t('title.subtitel');\n`).join('\n')
    ).toMatch(/title\.subtitel/);
    expect(diagnosticsFor(`${header}t('title.subtitle');\n`)).toEqual([]);
  }, 60_000);
});
