import React from 'react';
import { Box, Text, Strong, Stack } from '@forge/react';

export const GraphCoverageCard = ({ report }) => (
  <Box padding="space.150" backgroundColor="color.background.neutral.subtle">
    <Stack space="space.050">
      <Text><Strong>Context Source:</Strong> {report.contextSource}</Text>
      <Text><Strong>Linked Confluence Docs:</Strong> {report.linkedCount}</Text>
      <Text><Strong>Graph Context Coverage:</Strong> {report.coveragePercent}%</Text>
      <Text><Strong>Release Gate:</Strong> {report.releaseAllowed ? 'GO (Clear)' : 'NO-GO (Blocked)'}</Text>
    </Stack>
  </Box>
);
