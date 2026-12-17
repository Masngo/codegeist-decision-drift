import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDrift } from '../src/services/driftEngine.js';
import { DEFAULT_POLICY } from '../src/config/constants.js';

test('returns LOW risk when no linked docs are newer than issue', () => {
  const result = evaluateDrift({
    issueUpdatedAt: '2026-12-15T12:00:00Z',
    linkedDocs: [
      { id: '1', title: 'Auth Spec v1', updatedAt: '2026-12-14T10:00:00Z' }
    ],
    policy: DEFAULT_POLICY
  });

  assert.equal(result.riskLevel, 'LOW');
  assert.equal(result.releaseAllowed, true);
  assert.equal(result.staleDocs.length, 0);
});

test('flags HIGH risk when multiple Confluence docs update after issue', () => {
  const result = evaluateDrift({
    issueUpdatedAt: '2026-12-10T10:00:00Z',
    linkedDocs: [
      { id: '1', title: 'API Contract', updatedAt: '2026-12-15T10:00:00Z' },
      { id: '2', title: 'Security Sign-off', updatedAt: '2026-12-16T10:00:00Z' }
    ],
    policy: DEFAULT_POLICY
  });

  assert.equal(result.riskLevel, 'HIGH');
  assert.equal(result.releaseAllowed, false);
  assert.equal(result.staleDocs.length, 2);
});
