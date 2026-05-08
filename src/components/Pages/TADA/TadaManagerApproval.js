import React, { useState, useEffect, useMemo } from 'react';
import { Card, Input, Table, Button, Space, DatePicker, Tag, message, Modal } from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileImageOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import StatusBadge from './components/StatusBadge';
import DetailModal from './components/DetailModal';
import BillsModal from './components/BillsModal';
import RejectModal from './components/RejectModal';
import EditAmountModal from './components/EditAmountModal';
import TadaShell from './components/TadaShell';
import { STATION_LABELS } from './utils/tadaConstants';
import {
  fetchPendingTadaClaims,
  submitTadaForApproval,
  rejectTadaClaim,
  editTadaAmount,
} from './utils/tadaApi';
import { MOCK_PENDING_CLAIMS } from './utils/mockData';

const { RangePicker } = DatePicker;
const fmtMoney = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v || 0);
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN') : '—');

const TadaManagerApproval = ({ embedded = false }) => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [range, setRange] = useState(null);
  const [selected, setSelected] = useState([]);
  const [detail, setDetail] = useState(null);
  const [bills, setBills] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await fetchPendingTadaClaims();
      setClaims(Array.isArray(data) ? data : data?.claims || []);
    } catch {
      setClaims(MOCK_PENDING_CLAIMS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let list = claims;
    if (range && range.length === 2) {
      const [a, b] = range;
      list = list.filter((c) => {
        const d = dayjs(c.VisitDate);
        return d.isAfter(a.startOf('day')) && d.isBefore(b.endOf('day'));
      });
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      [c.TadaID, c.LeadID, c.SalespersonName, c.DoctorName, c.City, c.Remarks]
        .some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [claims, search, range]);

  const userPayload = () => ({
    manager_id: sessionStorage.getItem('employeeID') || '',
    manager_name: sessionStorage.getItem('sales_person') || '',
  });

  const approveOne = async (claim) => {
    setBusy(true);
    try {
      await submitTadaForApproval({ tada_claim_id: claim.TadaID, ...userPayload() });
      message.success(`Approved ${claim.TadaID}`);
      setClaims((cs) => cs.filter((c) => c.TadaID !== claim.TadaID));
      setSelected((ids) => ids.filter((id) => id !== claim.TadaID));
    } catch (e) {
      message.error(e?.response?.data?.message || 'Approve failed (backend pending).');
    } finally { setBusy(false); }
  };

  const approveBulk = () => {
    if (!selected.length) return;
    Modal.confirm({
      title: `Approve ${selected.length} claim(s)?`,
      onOk: async () => {
        setBusy(true);
        try {
          await Promise.all(selected.map((id) => submitTadaForApproval({ tada_claim_id: id, ...userPayload() })));
          message.success(`Approved ${selected.length} claim(s)`);
          setClaims((cs) => cs.filter((c) => !selected.includes(c.TadaID)));
          setSelected([]);
        } catch (e) {
          message.error(e?.response?.data?.message || 'Bulk approve failed (backend pending).');
        } finally { setBusy(false); }
      },
    });
  };

  const onReject = async (reason) => {
    if (!rejectTarget) return;
    setBusy(true);
    try {
      await rejectTadaClaim({
        TadaID: rejectTarget.TadaID,
        rejection_reason: reason,
        rejected_by_user_id: sessionStorage.getItem('employeeID') || '',
        rejected_by_name: sessionStorage.getItem('sales_person') || '',
      });
      message.success(`Rejected ${rejectTarget.TadaID}`);
      setClaims((cs) => cs.filter((c) => c.TadaID !== rejectTarget.TadaID));
      setRejectTarget(null);
    } catch (e) {
      message.error(e?.response?.data?.message || 'Reject failed (backend pending).');
    } finally { setBusy(false); }
  };

  const onEditAmount = async ({ amount, reason }) => {
    if (!editTarget) return;
    setBusy(true);
    try {
      await editTadaAmount(editTarget.TadaID, {
        new_amount: amount,
        reason,
        edited_by_id: sessionStorage.getItem('employeeID') || '',
      });
      message.success(`Updated amount for ${editTarget.TadaID}`);
      setClaims((cs) => cs.map((c) => (c.TadaID === editTarget.TadaID ? { ...c, TotalAmount: amount } : c)));
      setEditTarget(null);
    } catch (e) {
      message.error(e?.response?.data?.message || 'Edit failed (backend pending).');
    } finally { setBusy(false); }
  };

  const columns = [
    {
      title: 'TADA ID', dataIndex: 'TadaID', width: 120,
      render: (id, row) => <a onClick={() => setDetail(row)}>{id}</a>,
    },
    { title: 'Lead', dataIndex: 'LeadID', width: 120 },
    { title: 'Salesperson', dataIndex: 'SalespersonName', width: 160 },
    { title: 'Doctor', dataIndex: 'DoctorName' },
    { title: 'City', dataIndex: 'City', width: 120 },
    { title: 'Station', dataIndex: 'StationType', width: 110, render: (v) => STATION_LABELS[v] || v },
    { title: 'Visit date', dataIndex: 'VisitDate', width: 110, render: fmtDate },
    {
      title: 'Amount', dataIndex: 'TotalAmount', width: 130, align: 'right',
      render: (v, r) => (
        <a onClick={() => setEditTarget(r)}>{fmtMoney(v)}</a>
      ),
    },
    { title: 'Status', dataIndex: 'ClaimStatus', width: 130, render: (s) => <StatusBadge status={s} /> },
    {
      title: 'Bills', width: 70, align: 'center',
      render: (_, r) =>
        r.BillFiles?.length ? <Button size="small" icon={<FileImageOutlined />} onClick={() => setBills(r)} /> : '—',
    },
    {
      title: 'Actions', width: 200, fixed: 'right',
      render: (_, r) => (
        <Space>
          <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => approveOne(r)} loading={busy}>
            Approve
          </Button>
          <Button size="small" danger icon={<CloseCircleOutlined />} onClick={() => setRejectTarget(r)}>
            Reject
          </Button>
        </Space>
      ),
    },
  ];

  const inner = (
    <div style={{ padding: embedded ? 0 : 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>
          TADA approvals <Tag color="orange" style={{ marginLeft: 8 }}>{claims.length} waiting</Tag>
        </h2>
        <Space>
          {selected.length > 0 && (
            <Button type="primary" icon={<CheckCircleOutlined />} onClick={approveBulk}>
              Approve selected ({selected.length})
            </Button>
          )}
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Refresh</Button>
        </Space>
      </div>

      <Card>
        <Space wrap style={{ marginBottom: 12 }}>
          <Input
            allowClear
            placeholder="Search TADA, lead, salesperson, doctor, city…"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 360 }}
          />
          <RangePicker
            value={range}
            onChange={setRange}
            disabledDate={(d) => d && d.isAfter(dayjs(), 'day')}
          />
        </Space>
        <Table
          rowKey="TadaID"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          size="small"
          scroll={{ x: 1400 }}
          pagination={{ pageSize: 10 }}
          rowSelection={{
            selectedRowKeys: selected,
            onChange: setSelected,
          }}
        />
      </Card>

      <DetailModal open={!!detail} claim={detail} onClose={() => setDetail(null)} />
      <BillsModal open={!!bills} bills={bills?.BillFiles || []} title={`Bills — ${bills?.TadaID || ''}`} onClose={() => setBills(null)} />
      <RejectModal
        open={!!rejectTarget}
        claim={rejectTarget}
        loading={busy}
        onClose={() => setRejectTarget(null)}
        onConfirm={onReject}
      />
      <EditAmountModal
        open={!!editTarget}
        claim={editTarget}
        loading={busy}
        onClose={() => setEditTarget(null)}
        onConfirm={onEditAmount}
      />
    </div>
  );

  return embedded ? inner : <TadaShell>{inner}</TadaShell>;
};

export default TadaManagerApproval;
