import api from '@forge/api';
import { getIssueDetails } from './jiraService.js';
import { evaluateDrift } from './driftEngine.js';
import { getCachedReport, setCachedReport, getProjectPolicy, indexPageToIssues } from './cacheService.js';
import { logWarn, logInfo } from '../utils/logger.js';

const LINKED_DOCS_QUERY = `
  query decisionDrift_getLinkedDocs($issueKey: String!) {
    graphStore {
      cypherQuery(
        query: "MATCH (i:JiraIssue {key: $issueKey})-[:LINKS_TO]->(p:ConfluencePage) RETURN p.id, p.title, p.updatedAt, p.url",
        params: { issueKey: $issueKey }
      ) {
        edges {
          node {
            columns {
              key
              value
            }
          }
        }
      }
    }
  }
`;

export async function queryTeamworkGraphDocs(issueKey) {
  const res = await api.asUser().requestTeamworkGraph(LINKED_DOCS_QUERY, { issueKey });
  const json = await res.json();

  if (Array.isArray(json?.errors) && json.errors.length > 0) {
    throw new Error(`TWG GraphQL errors: ${json.errors.map((e) => e.message).join('; ')}`);
  }

  const edges = json?.data?.graphStore?.cypherQuery?.edges || [];
  return edges.map((edge, idx) => {
    const cols = edge?.node?.columns || [];
    const pick = (k) => cols.find((c) => c.key === k)?.value;
    return {
      id: pick('p.id') || `twg-doc-${idx + 1}`,
      title: pick('p.title') || `Linked Spec #${idx + 1}`,
      updatedAt: pick('p.updatedAt') || new Date().toISOString(),
      url: pick('p.url') || '#'
    };
  });
}

export async function auditIssueDrift(issueKey, { bypassCache = false } = {}) {
  if (!bypassCache) {
    const cached = await getCachedReport(issueKey);
    if (cached) {
      logInfo('teamworkGraph', 'Cache hit for drift report', { issueKey });
      return { ...cached, fromCache: true };
    }
  }

  const issue = await getIssueDetails(issueKey);
  const policy = await getProjectPolicy(issue.projectKey);

  let linkedDocs = [];
  let contextSource = 'teamwork-graph';

  try {
    linkedDocs = await queryTeamworkGraphDocs(issueKey);
    for (const doc of linkedDocs) {
      if (doc.id) {
        await indexPageToIssues(doc.id, [issueKey]);
      }
    }
  } catch (err) {
    logWarn('teamworkGraph', 'Falling back to baseline issue context', {
      issueKey,
      reason: err.message
    });
    contextSource = 'jira-baseline-fallback';
    linkedDocs = [];
  }

  const evaluation = evaluateDrift({
    issueUpdatedAt: issue.updatedAt,
    linkedDocs,
    policy
  });

  const report = {
    issueKey: issue.key,
    projectKey: issue.projectKey,
    summary: issue.summary,
    status: issue.status,
    issueUpdatedAt: issue.updatedAt,
    contextSource,
    linkedCount: linkedDocs.length,
    coveragePercent: linkedDocs.length > 0 ? 100 : 25,
    fromCache: false,
    auditedAt: new Date().toISOString(),
    ...evaluation
  };

  await setCachedReport(issueKey, report, policy.cacheTtlSeconds);
  return report;
}
