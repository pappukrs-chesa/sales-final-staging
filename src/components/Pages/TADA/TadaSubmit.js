import React, { useState, useMemo } from 'react';
import { Card, Button, Space, Statistic, Row, Col, message, Alert } from 'antd';
import { PlusOutlined, SendOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import LeadPicker from './components/LeadPicker';
import EntryRow, { blankEntry } from './components/EntryRow';
import TadaShell from './components/TadaShell';
import { STATIONS, INSTATION_AMOUNT, REMARKS_WORD_LIMIT } from './utils/tadaConstants';
import { createTadaClaim } from './utils/tadaApi';

const wordCount = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;

const TadaSubmit = () => {
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [entries, setEntries] = useState([blankEntry()]);
  const [submitting, setSubmitting] = useState(false);

  const totalAmount = useMemo(
    () => entries.reduce((s, e) => s + (Number(e.amount) || 0), 0),
    [entries]
  );

  const validate = () => {
    if (!lead) return 'Pick a lead first.';
    for (const [i, e] of entries.entries()) {
      const n = i + 1;
      if (!e.visit_date) return `Entry ${n}: visit date is required.`;
      if (!e.station_type) return `Entry ${n}: station type is required.`;
      if (e.station_type === STATIONS.OUT_STATION) {
        if (!e.amount || Number(e.amount) <= 0) return `Entry ${n}: amount is required for outstation.`;
        if (!(e.receipts && e.receipts.length)) return `Entry ${n}: receipts are required for outstation.`;
        if (!(e.remarks && e.remarks.trim())) return `Entry ${n}: remarks are required for outstation.`;
      }
      if (wordCount(e.remarks) > REMARKS_WORD_LIMIT) return `Entry ${n}: remarks exceed ${REMARKS_WORD_LIMIT} words.`;
    }
    return null;
  };

  const onSubmit = async () => {
    const err = validate();
    if (err) { message.error(err); return; }

    setSubmitting(true);
    const fd = new FormData();
    fd.append('salesperson_id', sessionStorage.getItem('employeeID') || '');
    fd.append('salesperson_name', sessionStorage.getItem('sales_person') || '');
    fd.append('lead_id', lead.SalesOpportunities?.SequentialNo || '');
    fd.append('doctor_name', lead.BusinessPartners?.CardName || '');
    fd.append('clinic_name', lead.BusinessPartners?.CardName || '');
    fd.append('city', lead.BusinessPartners?.City || '');
    fd.append('entries', JSON.stringify(entries.map(({ receipts, ...rest }) => rest)));
    entries.forEach((e, i) => {
      (e.receipts || []).forEach((f) => {
        if (f.originFileObj) fd.append(`billFiles_${i}`, f.originFileObj, f.name);
      });
    });

    try {
      await createTadaClaim(fd);
      message.success('TADA submitted for approval.');
      navigate('/tada/history');
    } catch (e) {
      // Backend doesn't exist yet — surface the placeholder error so we know the wiring is reached.
      message.error(e?.response?.data?.message || 'Submit failed (backend not yet implemented).');
    } finally {
      setSubmitting(false);
    }
  };

  const updateEntry = (idx, next) => setEntries(entries.map((e, i) => (i === idx ? next : e)));
  const removeEntry = (idx) => setEntries(entries.filter((_, i) => i !== idx));
  const addEntry = () => setEntries([...entries, blankEntry()]);

  return (
    <TadaShell>
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 4 }}>Submit TADA</h2>
      <p style={{ color: '#666', marginTop: 0 }}>
        In-station visits are fixed at <strong>₹{INSTATION_AMOUNT}/visit</strong>. Outstation requires bills, amount, and remarks.
      </p>

      <Card title="Lead" style={{ marginBottom: 16 }}>
        <LeadPicker value={lead} onChange={setLead} />
        {lead && (
          <div style={{ marginTop: 12, fontSize: 13, color: '#555' }}>
            <strong>{lead.BusinessPartners?.CardName}</strong> · {lead.BusinessPartners?.City || '—'} · Lead #{lead.SalesOpportunities?.SequentialNo}
          </div>
        )}
      </Card>

      <Card
        title="Visit entries"
        style={{ marginBottom: 16 }}
        extra={<Button icon={<PlusOutlined />} onClick={addEntry}>Add entry</Button>}
      >
        {entries.map((e, i) => (
          <EntryRow
            key={e.id}
            entry={e}
            onChange={(next) => updateEntry(i, next)}
            onRemove={() => removeEntry(i)}
            canRemove={entries.length > 1}
          />
        ))}
      </Card>

      <Card>
        <Row align="middle" justify="space-between" gutter={16}>
          <Col>
            <Space size="large">
              <Statistic title="Entries" value={entries.length} />
              <Statistic title="Total" value={totalAmount} prefix="₹" />
            </Space>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<SendOutlined />}
              size="large"
              onClick={onSubmit}
              loading={submitting}
              disabled={!lead}
            >
              Submit for approval
            </Button>
          </Col>
        </Row>
        {!lead && (
          <Alert
            type="info"
            showIcon
            style={{ marginTop: 12 }}
            message="Pick a lead before submitting. If the doctor isn't in the system yet, use 'New lead' inside the picker."
          />
        )}
      </Card>
    </div>
    </TadaShell>
  );
};

export default TadaSubmit;
