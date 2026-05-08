import React, { useState, useEffect } from 'react';
import { Modal, InputNumber, Input, Form, Alert } from 'antd';

const EditAmountModal = ({ open, onClose, onConfirm, claim, loading }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && claim) form.setFieldsValue({ amount: claim.TotalAmount, reason: '' });
    if (!open) form.resetFields();
  }, [open, claim, form]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={`Edit amount — ${claim?.TadaID || ''}`}
      okText="Save"
      confirmLoading={loading}
      onOk={async () => {
        const values = await form.validateFields();
        onConfirm(values);
      }}
    >
      <Alert
        type="info"
        showIcon
        message={`Current amount: ₹${claim?.TotalAmount ?? '—'}`}
        style={{ marginBottom: 12 }}
      />
      <Form form={form} layout="vertical">
        <Form.Item
          name="amount"
          label="New amount (₹)"
          rules={[{ required: true, message: 'Required' }, { type: 'number', min: 0 }]}
        >
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="reason"
          label="Reason for edit"
          rules={[{ required: true, min: 5, message: 'At least 5 characters' }]}
        >
          <Input.TextArea rows={3} placeholder="Why are you changing the amount?" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditAmountModal;
