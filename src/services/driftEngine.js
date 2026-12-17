import { RISK_LEVELS, DEFAULT_POLICY } from '../config/constants.js';

export function evaluateDrift({ issueUpdatedAt, linkedDocs = [], policy = DEFAULT_POLICY }) {
  const issueTime = new Date(issueUpdatedAt).getTime();
  const safeIssueTime = Number.isNaN(issueTime) ? Date.now() : issueTime;

  const staleDocs = linkedDocs
    .map((doc) => {
      const docTime = new Date(doc.updatedAt).getTime();
      const lagHours = Number.isNaN(docTime)
        ? 0
        : Math.max(0, Math.round(((docTime - safeIssueTime) / (1000 * 60 * 60)) * 10) / 10);
      const isStale = !Number.isNaN(docTime) && docTime > safeIssueTime;
      return { ...doc, isStale, lagHours };
    })
    .filter((doc) => doc.isStale);

  const staleCount = staleDocs.length;
  const maxLagHours = staleDocs.reduce((acc, d) => Math.max(acc, d.lagHours), 0);

  const countPoints = Math.min(60, staleCount * 30);
  const lagPoints = staleCount === 0 ? 0 : Math.min(40, Math.round(Math.min(maxLagHours, 72) / 1.8));
  const driftScore = Math.min(100, countPoints + lagPoints);

  let riskLevel = RISK_LEVELS.LOW;
  if (staleCount >= policy.maxStaleDocsForHigh || driftScore >= 70) {
    riskLevel = RISK_LEVELS.HIGH;
  } else if (staleCount >= policy.maxStaleDocsForMedium || driftScore >= 30) {
    riskLevel = RISK_LEVELS.MEDIUM;
  }

  const releaseAllowed = !(riskLevel === RISK_LEVELS.HIGH && policy.blockReleaseOnHigh);

  const recommendation =
    riskLevel === RISK_LEVELS.HIGH
      ? 'Release Gate BLOCKED: Multiple or high-lag Confluence specs changed after this issue. Reconcile scope before shipping.'
      : riskLevel === RISK_LEVELS.MEDIUM
      ? 'Caution: Linked Confluence decision updated after this issue. Confirm alignment with spec author.'
      : 'Cleared: No decision drift detected against linked Confluence context.';

  return {
    driftScore,
    riskLevel,
    releaseAllowed,
    staleDocs,
    recommendation
  };
}
