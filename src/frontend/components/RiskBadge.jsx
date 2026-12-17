import React from 'react';
import { Lozenge, Text, Strong, Inline } from '@forge/react';

export const RiskBadge = ({ riskLevel = 'LOW', driftScore = 0 }) => {
  const appearance =
    riskLevel === 'HIGH' ? 'removed' : riskLevel === 'MEDIUM' ? 'moved' : 'success';

  return (
    <Inline space="space.100" alignBlock="center">
      <Text><Strong>Decision Drift:</Strong></Text>
      <Lozenge appearance={appearance}>{riskLevel}</Lozenge>
      <Text>({driftScore}/100)</Text>
    </Inline>
  );
};
