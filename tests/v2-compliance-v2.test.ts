import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runImportCustomsCheckV2 } from '../lib/v2-compliance-v2.js';

describe('dsh-import-customs-check v2 compliance', () => {
  it('blocks import missing required CCC certificate', () => {
    const res = runImportCustomsCheckV2(
      { docId: 'IMP-1', text: 'Power adapter import', fields: { requiresCcc: true, hasCccCert: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    assert.equal(res.offlineOnlyEnforced, true);
    assert.equal(res.passedDeterministicGate, false);
  });
});
