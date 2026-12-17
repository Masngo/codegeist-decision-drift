import { assertValidIssueKey } from '../utils/validators.js';
import { auditIssueDrift } from '../services/teamworkGraph.js';
import { addDriftComment, createReconciliationTask } from '../services/jiraService.js';

export async function run(payload = {}) {
  const rawKey = payload.issueKey || payload.context?.jira?.issueKey;
  const issueKey = assertValidIssueKey(rawKey);
  const report = await auditIssueDrift(issueKey);

  const comment = await addDriftComment(issueKey, report);
  let followUpTask = null;

  if (payload.createFollowUpTask) {
    followUpTask = await createReconciliationTask(issueKey, report.projectKey, report);
  }

  return {
    issueKey: report.issueKey,
    commentId: comment.id,
    followUpTaskKey: followUpTask?.key || null,
    riskLevel: report.riskLevel,
    message: followUpTask
      ? `Posted audit comment and created task ${followUpTask.key}.`
      : `Posted audit comment on ${issueKey}.`
  };
}
