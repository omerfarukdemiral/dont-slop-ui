import { useState } from 'react';
import { Button, Dialog, PageHeader, Table } from '../ui';
import { removeMember } from '../api';

export function Members({ members, canManage }) {
  const [leaving, setLeaving] = useState(null);
  return (
    <>
      <PageHeader title="Members" action={canManage && <Button variant="primary" href="/members/invite">Invite member</Button>} />
      <Table label="Members" columns={['Name', 'Role', 'Last active']}>
        {members.map((m) => (
          <Table.Row key={m.id} href={`/members/${m.id}`}>
            <Table.Cell>
              {m.name}
              {m.isOwner && <span className="badge">Owner</span>}
            </Table.Cell>
            <Table.Cell>{m.role}</Table.Cell>
            <Table.Cell>{m.lastActive}</Table.Cell>
            {canManage && !m.isOwner && (
              <Table.Action aria-label={`Remove ${m.name}`} onClick={() => setLeaving(m)}>Remove</Table.Action>
            )}
          </Table.Row>
        ))}
      </Table>
      {leaving && (
        <Dialog title={`Remove ${leaving.name}?`} onClose={() => setLeaving(null)}>
          <p>They lose access today. Their files stay in the workspace.</p>
          <Button variant="danger" onClick={() => removeMember(leaving.id)}>Remove member</Button>
        </Dialog>
      )}
    </>
  );
}
