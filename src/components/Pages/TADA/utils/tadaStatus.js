import { STATUSES } from './tadaConstants';

const STATUS_COLOR = {
  [STATUSES.DRAFT]:              'gold',
  [STATUSES.WAITING]:            'orange',
  [STATUSES.MANAGER_APPROVED]:   'blue',
  [STATUSES.MANAGER_REJECTED]:   'red',
  [STATUSES.ACCOUNTS_APPROVED]:  'cyan',
  [STATUSES.ACCOUNTS_REJECTED]:  'red',
  [STATUSES.PAID]:               'green',
};

const STATUS_LABEL = {
  [STATUSES.DRAFT]:              'Draft',
  [STATUSES.WAITING]:            'Waiting',
  [STATUSES.MANAGER_APPROVED]:   'Manager Approved',
  [STATUSES.MANAGER_REJECTED]:   'Manager Rejected',
  [STATUSES.ACCOUNTS_APPROVED]:  'Accounts Approved',
  [STATUSES.ACCOUNTS_REJECTED]:  'Accounts Rejected',
  [STATUSES.PAID]:               'Paid',
};

export const getStatusColor = (s) => STATUS_COLOR[s] || 'default';
export const getStatusLabel = (s) => STATUS_LABEL[s] || s;

export const isApproved = (s) =>
  s === STATUSES.MANAGER_APPROVED ||
  s === STATUSES.ACCOUNTS_APPROVED ||
  s === STATUSES.PAID;

export const isRejected = (s) =>
  s === STATUSES.MANAGER_REJECTED ||
  s === STATUSES.ACCOUNTS_REJECTED;
