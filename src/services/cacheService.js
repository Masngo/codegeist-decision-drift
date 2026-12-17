import { kvs } from '@forge/kvs';
import { CACHE_PREFIX, DEFAULT_POLICY } from '../config/constants.js';
import { sanitizePolicy } from '../utils/validators.js';

export async function getCachedReport(issueKey) {
  const entry = await kvs.get(`${CACHE_PREFIX.REPORT}${issueKey}`);
  if (!entry || !entry.expiresAt || Date.now() > entry.expiresAt) {
    return null;
  }
  return entry.data;
}

export async function setCachedReport(issueKey, data, ttlSeconds = DEFAULT_POLICY.cacheTtlSeconds) {
  await kvs.set(`${CACHE_PREFIX.REPORT}${issueKey}`, {
    data,
    expiresAt: Date.now() + ttlSeconds * 1000
  });
}

export async function invalidateIssueCache(issueKey) {
  await kvs.delete(`${CACHE_PREFIX.REPORT}${issueKey}`);
}

export async function getProjectPolicy(projectKey = 'GLOBAL') {
  const stored = await kvs.get(`${CACHE_PREFIX.POLICY}${projectKey}`);
  return sanitizePolicy(stored || DEFAULT_POLICY);
}

export async function saveProjectPolicy(projectKey = 'GLOBAL', policyInput) {
  const clean = sanitizePolicy(policyInput);
  await kvs.set(`${CACHE_PREFIX.POLICY}${projectKey}`, clean);
  return clean;
}

export async function indexPageToIssues(pageId, issueKeys) {
  await kvs.set(`${CACHE_PREFIX.PAGE_LINKS}${pageId}`, Array.from(new Set(issueKeys)));
}

export async function getIssuesForPage(pageId) {
  return (await kvs.get(`${CACHE_PREFIX.PAGE_LINKS}${pageId}`)) || [];
}
