import api, { route } from '@forge/api';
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
        nodes {
            columns {
              key
              value
            }
        }
      }
    }
  }
`;

export async function queryTeamworkGraphDocs(issueKey) {
  const { nodes, errors } = await fetchLinkedDocsFallback(issueKey);

  if (Array.isArray(errors) && errors.length > 0) {
    logWarn("teamworkGraph", "GraphQL errors returned", { issueKey, errors });
  }

  return (Array.isArray(nodes) ? nodes : []).map((node) => ({
    id: node?.id || node?.url || node?.title,
    title: node?.title || "Linked Confluence Doc",
    url: node?.url || "#",
    lastUpdated: node?.lastUpdated || null
  }));
}


async function fetchLinkedDocsFallback(issueKey) {
  try {
    const userApi = api.asUser();
    if (typeof userApi.requestGraph === "function") {
      const res = await userApi.requestGraph(LINKED_DOCS_QUERY, { issueKey });
      if (res && res.ok) {
        const data = await res.json();
        const errors = data?.errors || [];
        const nodes = data?.data?.graphStore?.nodes || [];
        if (nodes.length > 0) {
          return { nodes, errors };
        }
      }
    }
  } catch (err) {
    logWarn("teamworkGraph", "requestGraph unavailable, falling back to Jira remote links", {
      issueKey,
      reason: err?.message || String(err)
    });
  }

  try {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`);
    if (!res.ok) return { nodes: [], errors: [] };
    const links = await res.json();
    const nodes = (Array.isArray(links) ? links : [])
      .filter((l) => /confluence|wiki/i.test(l?.object?.url || l?.object?.title || ""))
      .map((l) => ({
        id: l?.globalId || l?.object?.url || l?.object?.title,
        title: l?.object?.title || "Linked Confluence Doc",
        url: l?.object?.url || "#",
        lastUpdated: null
      }));
    return { nodes, errors: [] };
  } catch (err) {
    logWarn("teamworkGraph", "Remote link lookup failed", {
      issueKey,
      reason: err?.message || String(err)
    });
    return { nodes: [], errors: [] };
  }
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
