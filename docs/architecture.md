# Architecture Overview

- **UI Surfaces:** Jira Issue Panel (`src/frontend/index.jsx`) and Jira Project Page (`src/frontend/admin.jsx`).
- **Context & Scoring:** `teamworkGraph.js` queries Atlassian Teamwork Graph with safe fallback to baseline Jira data, while `driftEngine.js` computes a 0-100 weighted drift score.
- **Agents & MCP:** `driftAction.js`, `gatekeeperAction.js`, and `remediationAction.js` power both the Rovo Agent (`decision-drift-agent`) and the Atlassian MCP server (`decision-drift-mcp`).
- **Event Triggers & Cache:** `issueUpdatedTrigger.js` and `pageUpdatedTrigger.js` invalidate cached reports in Forge Storage (`@forge/kvs`) whenever context changes.
