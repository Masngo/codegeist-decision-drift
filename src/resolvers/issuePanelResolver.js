import * as ForgeResolver from '@forge/resolver';
import { auditIssueDrift } from '../services/teamworkGraph.js';
import { addDriftComment, createReconciliationTask } from '../services/jiraService.js';
import { assertValidIssueKey } from '../utils/validators.js';

const Resolver = ForgeResolver.default?.default || ForgeResolver.default || ForgeResolver;
const resolver = new Resolver();

resolver.define('getDriftReport', async (req) => {
  const issueKey = assertValidIssueKey(req.context?.extension?.issue?.key);
  return auditIssueDrift(issueKey, { bypassCache: Boolean(req.payload?.refresh) });
});

resolver.define('postAuditComment', async (req) => {
  const issueKey = assertValidIssueKey(req.payload?.issueKey || req.context?.extension?.issue?.key);
  const report = await auditIssueDrift(issueKey);
  const comment = await addDriftComment(issueKey, report);
  return { ok: true, commentId: comment.id };
});

resolver.define('createFollowUp', async (req) => {
  const issueKey = assertValidIssueKey(req.payload?.issueKey || req.context?.extension?.issue?.key);
  const report = await auditIssueDrift(issueKey);
  const task = await createReconciliationTask(issueKey, report.projectKey, report);
  return { ok: true, taskKey: task.key };
});

export const handler = resolver.getDefinitions();
