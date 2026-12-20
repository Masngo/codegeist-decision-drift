import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Stack,
  Heading,
  Text,
  Button,
  SectionMessage,
  Toggle,
  Textfield,
  Label,
  Box
} from '@forge/react';
import { invoke } from '@forge/bridge';

const AdminApp = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [projectKey, setProjectKey] = useState('GLOBAL');
  const [threshold, setThreshold] = useState('70');
  const [blockRelease, setBlockRelease] = useState(true);

  useEffect(() => {
    invoke('getPolicy')
      .then((data) => {
        if (data?.projectKey) setProjectKey(data.projectKey);
        const policy = data?.policy || {};
        if (policy.threshold != null) setThreshold(String(policy.threshold));
        if (policy.blockRelease != null) setBlockRelease(Boolean(policy.blockRelease));
      })
      .catch((err) => {
        console.error('Failed to load policy:', err);
        setError(err?.message || 'Failed to load policy.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await invoke('updatePolicy', {
        projectKey,
        policy: {
          threshold: Number(threshold) || 70,
          blockRelease
        }
      });
      setSaved(true);
    } catch (err) {
      setError(err?.message || 'Failed to save policy.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Text>Loading Drift Gate Settings...</Text>;
  }

  return (
    <Stack space="space.200">
      <Heading as="h2">Decision-Drift Release Gate Settings ({projectKey})</Heading>
      <Text>
        Configure how strictly the release gate evaluates stale Confluence decisions and Teamwork Graph drift.
      </Text>

      {error && (
        <SectionMessage appearance="error" title="Error">
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {saved && (
        <SectionMessage appearance="success" title="Saved">
          <Text>Project release gate policy updated.</Text>
        </SectionMessage>
      )}

      <Box>
        <Stack space="space.100">
          <Label labelFor="drift-threshold">Drift Score Threshold (0–100)</Label>
          <Textfield
            id="drift-threshold"
            name="threshold"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />
        </Stack>
      </Box>

      <Toggle
        id="block-release"
        isChecked={blockRelease}
        onChange={() => setBlockRelease((prev) => !prev)}
        label="Block release when drift score exceeds threshold"
      />

      <Button appearance="primary" isLoading={saving} onClick={handleSave}>
        Save Settings
      </Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>
);
