import api, { route } from '@forge/api';
import { DriftAppError } from '../utils/errors.js';

export async function getIssueDetails(issueKey) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,status,updated,priority,project,issuetype`
  );
  if (!res.ok) {
    throw new DriftAppError(`Failed to load Jira issue ${issueKey} (HTTP ${res.status})`, 'JIRA_FETCH_FAILED', res.status);
  }
  const json = await res.json();
  return {
    key: json.key,
    projectKey: json.fields?.project?.key || issueKey.split('-')[0],
    summary: json.fields?.summary || 'Untitled Issue',
    status: json.fields?.status?.name || 'Unknown',
    priority: json.fields?.priority?.name || 'Medium',
    updatedAt: json.fields?.updated || new Date().toISOString()
  };
}

export async function addDriftComment(issueKey, report) {
  const staleList = report.staleDocs.map((d) => `- ${d.title} (updated ${d.updatedAt})`).join('\n') || '- None';
  const bodyText = [
    `Decision-Drift Gate Audit (${report.riskLevel} Risk | Score: ${report.driftScore}/100)`,
    `Summary: ${report.recommendation}`,
    `Stale Linked Docs:\n${staleList}`
  ].join('\n\n');

  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      body: {
        type: 'doc',
        version: 1,
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: bodyText }]
          }
        ]
      }
    })
  });

  if (!res.ok) {
    throw new DriftAppError(`Failed to post comment to ${issueKey} (HTTP ${res.status})`, 'JIRA_COMMENT_FAILED', res.status);
  }
  return res.json();
}

export async function createReconciliationTask(parentIssueKey, projectKey, report) {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        summary: `[Decision Drift] Reconcile specs for ${parentIssueKey} (${report.riskLevel})`,
        issuetype: { name: 'Task' },
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: `Automated follow-up from Decision-Drift Gate for ${parentIssueKey}. Stale docs count: ${report.staleDocs.length}.`
                }
              ]
            }
          ]
        }
      }
    })
  });

  if (!res.ok) {
    throw new DriftAppError(`Failed to create follow-up task for ${parentIssueKey} (HTTP ${res.status})`, 'JIRA_CREATE_FAILED', res.status);
  }
  return res.json();
}
