import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Modal, Input, Table, Button, Empty, Spin, Radio, Space } from 'antd';
import { SearchOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { BASE_URL } from '../../../../config/apiConfig';
import EnterLeadsModal from '../../EnterLeads/EnterLeadsModal';

// Mirrors the lead-fetching logic used in NewOrderForm.js (lines 664-755).
// Resolves the logged-in salesperson via sessionStorage, then filters /open_leads.
async function fetchLeadsForCurrentUser() {
  const empName = sessionStorage.getItem('sales_person');
  if (!empName) return { leads: [], error: 'Not signed in as a salesperson.' };

  const userRole = sessionStorage.getItem('role');

  try {
    const empIdRes = await fetch(`${BASE_URL}/sales_employee_id/?name=${encodeURIComponent(empName)}`);
    const { id: idToUse } = await empIdRes.json();
    if (!idToUse) return { leads: [], error: `No employee found with name ${empName}.` };

    const leadsRes = await fetch(`${BASE_URL}/open_leads`);
    const leadsData = await leadsRes.json();
    const all = Array.isArray(leadsData?.value) ? leadsData.value : [];

    if (userRole === 'coordinator') {
      return { leads: all.filter((l) => l.SalesOpportunities?.DataOwnershipfield === idToUse), error: '' };
    }

    const codeRes = await fetch(`${BASE_URL}/salesEmpCode?id=${idToUse}`);
    const { SalesEmpCode: code } = await codeRes.json();
    if (!code) return { leads: [], error: 'Sales employee code unavailable.' };

    return { leads: all.filter((l) => l.SalesOpportunities?.SalesPerson === code), error: '' };
  } catch (e) {
    console.error('LeadPicker fetch error', e);
    return { leads: [], error: 'Failed to load leads.' };
  }
}

const LeadPicker = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [createLeadOpen, setCreateLeadOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { leads, error } = await fetchLeadsForCurrentUser();
    setLeads(leads);
    setError(error);
    setLoading(false);
  }, []);

  useEffect(() => { if (open) load(); }, [open, load]);

  const filtered = useMemo(() => {
    if (!search.trim()) return leads;
    const q = search.toLowerCase();
    return leads.filter((l) => {
      const bp = l.BusinessPartners || {};
      const so = l.SalesOpportunities || {};
      return (
        bp.CardName?.toLowerCase().includes(q) ||
        bp.City?.toLowerCase().includes(q) ||
        bp.Cellular?.toLowerCase().includes(q) ||
        so.SequentialNo?.toString().toLowerCase().includes(q)
      );
    });
  }, [leads, search]);

  const handleSelect = (lead) => {
    onChange?.(lead);
    setOpen(false);
  };

  const summary = value
    ? `${value.BusinessPartners?.CardName || '—'} · #${value.SalesOpportunities?.SequentialNo || ''}`
    : 'Select a lead…';

  const columns = [
    {
      title: '',
      width: 40,
      render: (_, row) => (
        <Radio checked={value?.SalesOpportunities?.SequentialNo === row.SalesOpportunities?.SequentialNo} />
      ),
    },
    { title: 'Lead #', dataIndex: ['SalesOpportunities', 'SequentialNo'], width: 120 },
    { title: 'Doctor / Clinic', dataIndex: ['BusinessPartners', 'CardName'] },
    { title: 'City', dataIndex: ['BusinessPartners', 'City'], width: 140 },
    { title: 'Phone', dataIndex: ['BusinessPartners', 'Cellular'], width: 140 },
  ];

  return (
    <>
      <Space.Compact style={{ width: '100%' }}>
        <Button block style={{ textAlign: 'left' }} onClick={() => setOpen(true)}>
          {summary}
        </Button>
        <Button icon={<PlusOutlined />} onClick={() => setCreateLeadOpen(true)}>
          New lead
        </Button>
      </Space.Compact>

      <Modal
        title="Select a lead"
        open={open}
        onCancel={() => setOpen(false)}
        width={820}
        footer={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Refresh</Button>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" onClick={() => setCreateLeadOpen(true)} icon={<PlusOutlined />}>
              Add Quick Lead
            </Button>
          </Space>
        }
      >
        <Input
          placeholder="Search by doctor, city, phone, or lead #"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ marginBottom: 12 }}
        />
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
        ) : error ? (
          <Empty description={error}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateLeadOpen(true)}>
              Add Quick Lead
            </Button>
          </Empty>
        ) : (
          <Table
            rowKey={(r) => r.SalesOpportunities?.SequentialNo}
            columns={columns}
            dataSource={filtered}
            size="small"
            pagination={{ pageSize: 8, size: 'small' }}
            onRow={(row) => ({ onClick: () => handleSelect(row), style: { cursor: 'pointer' } })}
            locale={{ emptyText: 'No leads match.' }}
          />
        )}
      </Modal>

      {/* EnterLeadsModal currently force-redirects to /new-order-form on success.
          Phase 2 work item: pass a callback so we can stay on the TADA form and re-fetch. */}
      {createLeadOpen && (
        <div className="enterlead-new-modal">
          <div id="lead2" className="enterlead">
            <span className="close-times" onClick={() => setCreateLeadOpen(false)}>&times;</span>
            <EnterLeadsModal onClose={() => { setCreateLeadOpen(false); load(); }} />
          </div>
        </div>
      )}
    </>
  );
};

export default LeadPicker;
