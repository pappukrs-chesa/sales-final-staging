import React, { useMemo } from 'react';
import { DatePicker, Radio, InputNumber, Input, Upload, Button, Tooltip, Tag } from 'antd';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  STATIONS,
  STATION_LABELS,
  INSTATION_AMOUNT,
  REMARKS_WORD_LIMIT,
  RECEIPT_MAX_SIZE_MB,
  RECEIPTS_PER_ENTRY,
} from '../utils/tadaConstants';

const wordCount = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;

const EntryRow = ({ entry, onChange, onRemove, canRemove }) => {
  const isInStation = entry.station_type === STATIONS.IN_STATION;

  const update = (patch) => onChange({ ...entry, ...patch });

  const setStation = (e) => {
    const station_type = e.target.value;
    update({
      station_type,
      amount: station_type === STATIONS.IN_STATION ? INSTATION_AMOUNT : '',
    });
  };

  const remarksWords = useMemo(() => wordCount(entry.remarks), [entry.remarks]);
  const remarksOver = remarksWords > REMARKS_WORD_LIMIT;

  const beforeUpload = (file) => {
    const sizeOk = file.size / 1024 / 1024 <= RECEIPT_MAX_SIZE_MB;
    if (!sizeOk) return Upload.LIST_IGNORE;
    return false; // prevent auto-upload — we collect File objects and send via FormData on submit
  };

  return (
    <div
      style={{
        border: '1px solid #f0f0f0',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        background: '#fafafa',
      }}
    >
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ minWidth: 160 }}>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Visit date</div>
          <DatePicker
            value={entry.visit_date ? dayjs(entry.visit_date) : null}
            onChange={(d) => update({ visit_date: d ? d.format('YYYY-MM-DD') : '' })}
            disabledDate={(d) => {
              if (!d) return false;
              // Block future dates and visits older than 30 days.
              return d.isAfter(dayjs(), 'day') || d.isBefore(dayjs().subtract(30, 'day'), 'day');
            }}
            style={{ width: '100%' }}
          />
        </div>

        <div>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Station</div>
          <Radio.Group value={entry.station_type} onChange={setStation}>
            <Radio.Button value={STATIONS.IN_STATION}>{STATION_LABELS.inStation}</Radio.Button>
            <Radio.Button value={STATIONS.OUT_STATION}>{STATION_LABELS.outStation}</Radio.Button>
          </Radio.Group>
        </div>

        <div style={{ minWidth: 160 }}>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
            Amount (₹) {isInStation && <Tag color="blue" style={{ marginLeft: 6 }}>Locked at ₹{INSTATION_AMOUNT}</Tag>}
          </div>
          <Tooltip title={isInStation ? `In-station fixed at ₹${INSTATION_AMOUNT}` : 'Enter claim amount'}>
            <InputNumber
              value={entry.amount}
              onChange={(v) => update({ amount: v })}
              min={0}
              disabled={isInStation}
              style={{ width: '100%' }}
              placeholder="0"
            />
          </Tooltip>
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
            <span>Remarks</span>
            <span style={{ color: remarksOver ? '#ff4d4f' : remarksWords >= REMARKS_WORD_LIMIT - 2 ? '#faad14' : '#999' }}>
              {remarksWords} / {REMARKS_WORD_LIMIT} words
            </span>
          </div>
          <Input.TextArea
            value={entry.remarks}
            onChange={(e) => update({ remarks: e.target.value })}
            rows={2}
            status={remarksOver ? 'error' : ''}
            placeholder={isInStation ? 'Optional note for the visit' : 'Required for outstation claims'}
          />
        </div>

        <div style={{ minWidth: 220 }}>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
            Receipts {!isInStation && <Tag color="orange">Required</Tag>}
          </div>
          <Upload
            multiple
            maxCount={RECEIPTS_PER_ENTRY}
            beforeUpload={beforeUpload}
            fileList={entry.receipts || []}
            onChange={({ fileList }) => update({ receipts: fileList })}
            accept="image/*,.pdf"
          >
            <Button icon={<UploadOutlined />}>Add receipts</Button>
          </Upload>
        </div>

        {canRemove && (
          <Button
            danger
            type="text"
            icon={<DeleteOutlined />}
            onClick={onRemove}
            style={{ alignSelf: 'flex-end' }}
          />
        )}
      </div>
    </div>
  );
};

export const blankEntry = () => ({
  id: Date.now() + Math.random(),
  visit_date: '',
  station_type: STATIONS.IN_STATION,
  amount: INSTATION_AMOUNT,
  remarks: '',
  receipts: [],
});

export default EntryRow;
