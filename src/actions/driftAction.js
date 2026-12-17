import { assertValidIssueKey } from '../utils/validators.js';
import { auditIssueDrift } from '../services/teamworkGraph.js';

export async function run(payload = {}) {
  const rawKey = payload.issueKey || payload.context?.jira?.issueKey;
  const issueKey = assertValidIssueKey(rawKey);
  const report = await auditIssueDrift(issueKey, { bypassCache: Boolean(payload.refresh) });

  return {
    issueKey: report.issueKey,
    riskLevel: report.riskLevel,
    driftScore: report.driftScore,
    contextSource: report.contextSource,
    staleDocumentsCount: report.staleDocs.length,
    staleDocuments: report.staleDocs,
    recommendation: report.recommendation
  };
}
