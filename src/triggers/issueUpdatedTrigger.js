import { invalidateIssueCache } from '../services/cacheService.js';
import { logInfo } from '../utils/logger.js';

export async function run(event) {
  const issueKey = event?.issue?.key;
  if (issueKey) {
    await invalidateIssueCache(issueKey);
    logInfo('issueUpdatedTrigger', 'Invalidated cached drift report on issue update', { issueKey });
  }
}
