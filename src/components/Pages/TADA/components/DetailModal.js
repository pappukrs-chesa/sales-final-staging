import React from 'react';
import { Modal, Descriptions } from 'antd';
import StatusBadge from './StatusBadge';
import { STATION_LABELS } from '../utils/tadaConstants';

const fmt = (v) => (v == null || v === '' ? '—' : v);
const fmtMoney = (v) =>
  v == null ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v);
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN') : '—');

const DetailModal = ({ open, onClose, claim }) => (
  <Modal open={open} onCancel={onClose} title={`TADA ${claim?.TadaID || ''}`} footer={null} width={640}>
    {claim && (
      <Descriptions column={2} bordered size="small">
        <Descriptions.Item label="TADA ID">{fmt(claim.TadaID)}</Descriptions.Item>
        <Descriptions.Item label="Status"><StatusBadge status={claim.ClaimStatus} /></Descriptions.Item>
        <Descriptions.Item label="Lead">{fmt(claim.LeadID)}</Descriptions.Item>
        <Descriptions.Item label="Doctor">{fmt(claim.DoctorName)}</Descriptions.Item>
        <Descriptions.Item label="Clinic">{fmt(claim.ClinicName)}</Descriptions.Item>
        <Descriptions.Item label="City">{fmt(claim.City)}</Descriptions.Item>
        <Descriptions.Item label="Station">{STATION_LABELS[claim.StationType] || fmt(claim.StationType)}</Descriptions.Item>
        <Descriptions.Item label="Visit date">{fmtDate(claim.VisitDate)}</Descriptions.Item>
        <Descriptions.Item label="Amount">{fmtMoney(claim.TotalAmount)}</Descriptions.Item>
        <Descriptions.Item label="Submitted">{fmtDate(claim.CreatedAt)}</Descriptions.Item>
        <Descriptions.Item label="Salesperson">{fmt(claim.SalespersonName)}</Descriptions.Item>
        <Descriptions.Item label="Manager">{fmt(claim.ManagerName)}</Descriptions.Item>
        <Descriptions.Item label="Remarks" span={2}>{fmt(claim.Remarks)}</Descriptions.Item>
        {claim.RejectionReason && (
          <Descriptions.Item label="Rejection reason" span={2}>{claim.RejectionReason}</Descriptions.Item>
        )}
      </Descriptions>
    )}
  </Modal>
);

export default DetailModal;
