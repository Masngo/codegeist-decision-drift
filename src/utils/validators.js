import { DriftAppError } from './errors.js';

const ISSUE_KEY_REGEX = /^[A-Z][A-Z0-9_]{1,15}-\d+$/;

export function assertValidIssueKey(issueKey) {
  if (!issueKey || typeof issueKey !== 'string') {
    throw new DriftAppError(`Invalid Jira issue key: "${issueKey}"`, 'INVALID_ISSUE_KEY');
  }
  const normalized = issueKey.trim().toUpperCase();
  if (!ISSUE_KEY_REGEX.test(normalized)) {
    throw new DriftAppError(`Invalid Jira issue key: "${issueKey}"`, 'INVALID_ISSUE_KEY');
  }
  return normalized;
}

export function sanitizePolicy(input = {}) {
  const maxStaleDocsForMedium = Math.max(1, Number(input.maxStaleDocsForMedium) || 1);
  const maxStaleDocsForHigh = Math.max(
    maxStaleDocsForMedium + 1,
    Number(input.maxStaleDocsForHigh) || 2
  );

  return {
    maxStaleDocsForMedium,
    maxStaleDocsForHigh,
    blockReleaseOnHigh:
      typeof input.blockReleaseOnHigh === 'boolean' ? input.blockReleaseOnHigh : true,
    cacheTtlSeconds: Math.min(3600, Math.max(30, Number(input.cacheTtlSeconds) || 300))
  };
}
