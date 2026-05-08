import React, { useState, useEffect } from 'react';
import { Modal, Input, Alert } from 'antd';

const MIN_REASON_CHARS = 10;

const RejectModal = ({ open, onClose, onConfirm, claim, loading }) => {
  const [reason, setReason] = useState('');

  useEffect(() => { if (!open) setReason(''); }, [open]);

  const tooShort = reason.trim().length < MIN_REASON_CHARS;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={`Reject ${claim?.TadaID || 'TADA'}`}
      okText="Reject"
      okButtonProps={{ danger: true, disabled: tooShort, loading }}
      onOk={() => onConfirm(reason.trim())}
    >
      <Alert
        type="warning"
        showIcon
        message="Rejection is recorded against this claim."
        description="The salesperson will see the reason in their history. Please be specific."
        style={{ marginBottom: 12 }}
      />
      <Input.TextArea
        rows={4}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason for rejection (min 10 characters)…"
        status={tooShort && reason.length > 0 ? 'error' : ''}
      />
      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
        {reason.trim().length} / {MIN_REASON_CHARS} chars min
      </div>
    </Modal>
  );
};

export default RejectModal;
