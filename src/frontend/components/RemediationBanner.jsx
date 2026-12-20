import React, { useState } from 'react';
import { Button, ButtonGroup, SectionMessage, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

export const RemediationBanner = ({ issueKey, recommendation, onActionComplete }) => {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleComment = async () => {
    setBusy(true);
    try {
      await invoke('postAuditComment', { issueKey });
      setStatusMsg('Audit summary posted to Jira comments.');
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleTask = async () => {
    setBusy(true);
    try {
      const res = await invoke('createFollowUp', { issueKey });
      setStatusMsg(`Created reconciliation task ${res.taskKey}.`);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SectionMessage appearance="info" title="Recommended Action">
        <Text>{recommendation}</Text>
      </SectionMessage>
      <ButtonGroup>
        <Button appearance="subtle" isDisabled={busy} onClick={handleComment}>
          Post Audit Comment
        </Button>
        <Button appearance="primary" isDisabled={busy} onClick={handleTask}>
          Create Follow-Up Task
        </Button>
      </ButtonGroup>
      {statusMsg && <Text>{statusMsg}</Text>}
    </>
  );
};
