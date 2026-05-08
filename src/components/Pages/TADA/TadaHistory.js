import React, { useState, useEffect, useMemo } from 'react';
import { Card, Tabs, Input, Table, Button, Space, message } from 'antd';
import { SearchOutlined, ReloadOutlined, FileImageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './components/StatusBadge';
import DetailModal from './components/DetailModal';
import BillsModal from './components/BillsModal';
import TadaShell from './components/TadaShell';
import { STATUSES, STATUS_TABS, STATION_LABELS } from './utils/tadaConstants';
import { isApproved, isRejected } from './utils/tadaStatus';
import { fetchOwnTadaClaims } from './utils/tadaApi';
import { MOCK_CLAIMS } from './utils/mockData';

const fmtMoney = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v || 0);
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN') : '—');

const TadaHistory = () => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [bills, setBills] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const empId = sessionStorage.getItem('employeeID');
      const { data } = await fetchOwnTadaClaims(empId);
      setClaims(Array.isArray(data) ? data : data?.claims || []);
    } catch {
      // Backend not live yet — fall back to mock data so the UI is reviewable.
      setClaims(MOCK_CLAIMS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let list = claims;
    if (tab === 'approved') list = list.filter((c) => isApproved(c.ClaimStatus));
    else if (tab === 'rejected') list = list.filter((c) => isRejected(c.ClaimStatus));
    else if (tab !== 'all') list = list.filter((c) => c.ClaimStatus === tab);

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      [c.TadaID, c.LeadID, c.DoctorName, c.ClinicName, c.City, c.Remarks, c.TotalAmount]
        .some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [claims, tab, search]);

  const counts = useMemo(() => {
    const map = { all: claims.length, approved: 0, rejected: 0 };
    for (const c of claims) {
      map[c.ClaimStatus] = (map[c.ClaimStatus] || 0) + 1;
      if (isApproved(c.ClaimStatus)) map.approved += 1;
      if (isRejected(c.ClaimStatus)) map.rejected += 1;
    }
    return map;
  }, [claims]);

  const columns = [
    { title: 'TADA ID', dataIndex: 'TadaID', width: 120 },
    { title: 'Lead', dataIndex: 'LeadID', width: 120 },
    { title: 'Doctor', dataIndex: 'DoctorName' },
    { title: 'City', dataIndex: 'City', width: 120 },
    { title: 'Station', dataIndex: 'StationType', width: 110, render: (v) => STATION_LABELS[v] || v },
    { title: 'Visit date', dataIndex: 'VisitDate', width: 110, render: fmtDate },
    { title: 'Amount', dataIndex: 'TotalAmount', width: 120, align: 'right', render: fmtMoney },
    {
      title: 'Status', dataIndex: 'ClaimStatus', width: 160,
      render: (s) => <StatusBadge status={s} />,
    },
    {
      title: 'Bills', width: 80, align: 'center',
      render: (_, r) =>
        r.BillFiles?.length
          ? <Button size="small" icon={<FileImageOutlined />} onClick={() => setBills(r)} />
          : '—',
    },
    {
      title: 'Actions', width: 200, fixed: 'right',
      render: (_, r) => (
        <Space>
          <Button size="small" onClick={() => setDetail(r)}>View</Button>
          {r.ClaimStatus === STATUSES.DRAFT && (
            <Button size="small" type="primary" onClick={() => message.info('Draft completion comes online with the backend.')}>
              Complete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <TadaShell>
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>My TADA history</h2>
        <Space>
          <Button type="primary" onClick={() => navigate('/tada/submit')}>Submit new TADA</Button>
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Refresh</Button>
        </Space>
      </div>

      <Card>
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={STATUS_TABS.map((t) => ({
            key: t.key,
            label: `${t.label}${counts[t.key] ? ` (${counts[t.key]})` : ''}`,
          }))}
        />
        <Input
          allowClear
          placeholder="Search by TADA ID, lead, doctor, city, amount, remarks…"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 480, marginBottom: 12 }}
        />
        <Table
          rowKey="TadaID"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          size="small"
          scroll={{ x: 1200 }}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <DetailModal open={!!detail} claim={detail} onClose={() => setDetail(null)} />
      <BillsModal open={!!bills} bills={bills?.BillFiles || []} title={`Bills — ${bills?.TadaID || ''}`} onClose={() => setBills(null)} />
    </div>
    </TadaShell>
  );
};

export default TadaHistory;
