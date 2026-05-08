import React from 'react';
import { Tag } from 'antd';
import { getStatusColor, getStatusLabel } from '../utils/tadaStatus';

const StatusBadge = ({ status }) => (
  <Tag color={getStatusColor(status)} style={{ margin: 0 }}>
    {getStatusLabel(status)}
  </Tag>
);

export default StatusBadge;
