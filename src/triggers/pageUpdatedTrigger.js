import { getIssuesForPage, invalidateIssueCache } from '../services/cacheService.js';
import { logInfo } from '../utils/logger.js';

export async function run(event) {
  const pageId = event?.content?.id || event?.page?.id;
  if (!pageId) return;

  const affectedIssues = await getIssuesForPage(String(pageId));
  for (const issueKey of affectedIssues) {
    await invalidateIssueCache(issueKey);
  }

  logInfo('pageUpdatedTrigger', 'Invalidated cached drift reports for linked Jira issues', {
    pageId: String(pageId),
    invalidatedCount: affectedIssues.length
  });
}
