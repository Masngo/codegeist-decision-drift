import React from 'react';
import { Stack, Text, Strong, SectionMessage } from '@forge/react';

export const StaleDocsTable = ({ staleDocs = [] }) => {
  if (!staleDocs.length) {
    return (
      <SectionMessage appearance="success">
        <Text>All linked Confluence decision pages are aligned with this issue.</Text>
      </SectionMessage>
    );
  }

  return (
    <Stack space="space.100">
      <Text><Strong>Stale Decision Docs ({staleDocs.length})</Strong></Text>
      {staleDocs.map((doc) => (
        <Text key={doc.id || doc.title}>
          • <Strong>{doc.title}</Strong> — updated {doc.updatedAt} (+{doc.lagHours}h lag)
        </Text>
      ))}
    </Stack>
  );
};
