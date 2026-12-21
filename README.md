# Decision-Drift Release Gate

[![Codegeist 2026](https://img.shields.io/badge/Codegeist%202026-Submission-0052CC?style=flat-square&logo=atlassian)](https://codegeist2026.devpost.com/)
[![Atlassian Forge](https://img.shields.io/badge/Platform-Atlassian%20Forge-0052CC?style=flat-square&logo=atlassian)](https://developer.atlassian.com/platform/forge/)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-YouTube-FF0000?style=flat-square&logo=youtube)](https://youtu.be/JqCopZiLFiM)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

A fully serverless **Atlassian Forge** app built for **Codegeist 2026 (Apps for Software Teams)** that detects Jira–Confluence decision drift before releases ship—powered by **Teamwork Graph**, **Rovo**, and **Atlassian MCP**.

## Quick Links

- **Demo Video (YouTube):** https://youtu.be/JqCopZiLFiM
- **GitHub Repository:** https://github.com/Masngo/codegeist-decision-drift
- **Devpost Submission:** https://codegeist2026.devpost.com/
- **Public Forge Install Link:** `PASTE_YOUR_DISTRIBUTION_INSTALL_URL_HERE`
- **License:** [MIT License](LICENSE)

## Why Decision-Drift Release Gate?

Engineering teams rarely ship bad code on purpose—they ship code based on Jira tickets that have quietly drifted away from the architecture decisions living in Confluence. **Decision-Drift Release Gate** closes that gap directly inside the Jira issue view before a release ships.

## Key Features

- **Jira Issue Panel (`Decision-Drift Gate`):** Evaluates connected Jira and Confluence context on any issue (e.g., `KAN-1`) to calculate **Graph Context Coverage** and display an actionable release-gate status.
- **Resilient Fallback (`jira-baseline-fallback`):** When linked Confluence decision pages are sparse or unavailable, the app degrades gracefully instead of crashing or blocking engineers.
- **One-Click Remediation:**
  - **Post Audit Comment** writes a structured audit summary straight to Jira's activity log.
  - **Create Follow-Up Task** automatically spawns a reconciliation task (e.g., `KAN-2`) in the project backlog.
- **Project Policy Controls (`Drift Gate Settings`):** Configure gate policies directly under Jira **Project Settings** using lightweight Forge app storage.
- **AI-Ready Interfaces:** Declares reusable **Rovo Agent** actions and an **Atlassian MCP** server module in `manifest.yml`.

## Architecture & Tech Stack

- **Platform:** Atlassian Forge (100% serverless, *Runs on Atlassian* compliant)
- **Products & APIs:** Jira API, Confluence API, Forge Storage API
- **Context Layer:** Atlassian Teamwork Graph (GraphQL) in `src/services/teamworkGraph.js` with `jira-baseline-fallback`
- **AI & Agents:** Rovo Agent actions and Atlassian MCP server declared in `manifest.yml`
- **Runtime:** Node.js / JavaScript
- **Deployment:** Deployed to `production` and `development` environments

## Local Development & Deployment

```bash
# Install dependencies
npm install

# Deploy to development or production
forge deploy -e development
forge deploy -e production

# Install onto a Jira / Confluence site
forge install
Demo Walkthrough

Watch the 4-minute walkthrough on YouTube: https://youtu.be/JqCopZiLFiM

0:00 – Overview & problem (GitHub repository, badges, MIT License)
0:30 – Serverless Forge setup & Developer Console Overview (production & development, API scopes)
1:10 – Live Jira issue walkthrough (KAN-1, Post Audit Comment, Create Follow-Up Task → KAN-2)
2:30 – Project policy controls (Project Settings → Drift Gate Settings)
3:05 – Code walkthrough (manifest.yml & src/services/teamworkGraph.js)
3:45 – Wrap-up & links
License

This project is licensed under the MIT License.

---

### 2. Commit & Push from Git Bash

1. Replace `PASTE_YOUR_DISTRIBUTION_INSTALL_URL_HERE` with your saved **Installation link** from the Developer Console **Distribution** page.
2. Save the file as `README.md`, then run:

```bash
git add README.md
git commit -m "docs: update README with project links, demo video, and badges"
git push origin main
