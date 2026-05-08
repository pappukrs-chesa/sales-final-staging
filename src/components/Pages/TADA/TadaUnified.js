import React, { useState } from 'react';
import { Tabs, Card, Empty } from 'antd';
import { useSearchParams } from 'react-router-dom';
import TadaManagerApproval from './TadaManagerApproval';
import TadaShell from './components/TadaShell';

// Phase 1: only the Approval tab is functional. Lifecycle and Edit-history come online with the backend.
const TadaUnified = () => {
  const [params, setParams] = useSearchParams();
  const initial = params.get('tab') || 'approval';
  const [active, setActive] = useState(initial);

  const onChange = (k) => {
    setActive(k);
    setParams({ tab: k }, { replace: true });
  };

  return (
    <TadaShell>
      <div style={{ padding: 24 }}>
        <Tabs
          activeKey={active}
          onChange={onChange}
          items={[
            { key: 'approval', label: 'Approval queue', children: <TadaManagerApproval embedded /> },
            {
              key: 'lifecycle',
              label: 'Lifecycle',
              children: (
                <Card><Empty description="Lifecycle view comes online with the backend." /></Card>
              ),
            },
            {
              key: 'edit-history',
              label: 'Edit history',
              children: (
                <Card><Empty description="Edit-history audit comes online with the backend." /></Card>
              ),
            },
          ]}
        />
      </div>
    </TadaShell>
  );
};

export default TadaUnified;
