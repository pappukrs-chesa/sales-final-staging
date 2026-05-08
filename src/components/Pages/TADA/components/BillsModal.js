import React from 'react';
import { Modal, Empty } from 'antd';
import { FileImageOutlined, FilePdfOutlined } from '@ant-design/icons';

const BillsModal = ({ open, onClose, bills = [], title = 'Bills' }) => (
  <Modal open={open} onCancel={onClose} title={title} footer={null} width={640}>
    {bills.length === 0 ? (
      <Empty description="No bills attached" />
    ) : (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {bills.map((b, i) => {
          const isPdf = (b.name || b.url || '').toLowerCase().endsWith('.pdf');
          return (
            <a
              key={i}
              href={b.url}
              target="_blank"
              rel="noreferrer"
              style={{
                width: 140,
                padding: 12,
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                textAlign: 'center',
                color: '#333',
                textDecoration: 'none',
              }}
            >
              {isPdf ? (
                <FilePdfOutlined style={{ fontSize: 36, color: '#ff4d4f' }} />
              ) : b.url && b.url !== '#' ? (
                <img src={b.url} alt={b.name} style={{ width: 116, height: 90, objectFit: 'cover', borderRadius: 4 }} />
              ) : (
                <FileImageOutlined style={{ fontSize: 36, color: '#1677ff' }} />
              )}
              <div style={{ fontSize: 12, marginTop: 6, wordBreak: 'break-all' }}>{b.name || `bill-${i + 1}`}</div>
            </a>
          );
        })}
      </div>
    )}
  </Modal>
);

export default BillsModal;
