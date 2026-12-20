import React from 'react';
import ForgeReconciler, { Stack, Text, Button, Inline, SectionMessage } from '@forge/react';
import { useDriftReport } from './hooks/useDriftReport.js';
import { RiskBadge } from './components/RiskBadge.jsx';
import { GraphCoverageCard } from './components/GraphCoverageCard.jsx';
import { StaleDocsTable } from './components/StaleDocsTable.jsx';
import { RemediationBanner } from './components/RemediationBanner.jsx';

const App = () => {
  const { report, loading, error, refresh } = useDriftReport();

  if (loading && !report) {
    return <Text>Auditing Teamwork Graph decision drift...</Text>;
  }

  if (error) {
    return (
      <SectionMessage appearance="error" title="Audit Error">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <RiskBadge riskLevel={report.riskLevel} driftScore={report.driftScore} />
        <Button appearance="subtle" onClick={refresh}>
          {loading ? 'Refreshing...' : 'Re-check'}
        </Button>
      </Inline>
      <GraphCoverageCard report={report} />
      <StaleDocsTable staleDocs={report.staleDocs} />
      <RemediationBanner
        issueKey={report.issueKey}
        recommendation={report.recommendation}
        onActionComplete={refresh}
      />
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
