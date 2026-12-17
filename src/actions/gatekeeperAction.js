import { assertValidIssueKey } from '../utils/validators.js';
import { auditIssueDrift } from '../services/teamworkGraph.js';

export async function run(payload = {}) {
  const rawKey = payload.issueKey || payload.context?.jira?.issueKey;
  const issueKey = assertValidIssueKey(rawKey);
  const report = await auditIssueDrift(issueKey);

  return {
    issueKey: report.issueKey,
    decision: report.releaseAllowed ? 'GO' : 'NO-GO',
    releaseAllowed: report.releaseAllowed,
    riskLevel: report.riskLevel,
    driftScore: report.driftScore,
    blockingReasons: report.staleDocs.map((d) => `${d.title} updated after issue (${d.lagHours}h lag)`),
    recommendation: report.recommendation
  };
}
