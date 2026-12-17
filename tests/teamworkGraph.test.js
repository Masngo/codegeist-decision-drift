import test from 'node:test';
import assert from 'node:assert/strict';
import { assertValidIssueKey, sanitizePolicy } from '../src/utils/validators.js';

test('validates and normalizes Jira issue keys', () => {
  assert.equal(assertValidIssueKey('proj-42'), 'PROJ-42');
  assert.throws(() => assertValidIssueKey('invalid-key'));
});

test('sanitizes project policy thresholds safely', () => {
  const clean = sanitizePolicy({ maxStaleDocsForMedium: 2, maxStaleDocsForHigh: 1, cacheTtlSeconds: 99999 });
  assert.equal(clean.maxStaleDocsForMedium, 2);
  assert.equal(clean.maxStaleDocsForHigh, 3);
  assert.equal(clean.cacheTtlSeconds, 3600);
});
