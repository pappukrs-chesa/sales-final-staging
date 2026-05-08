export const INSTATION_AMOUNT = 75;

export const STATIONS = {
  IN_STATION: 'inStation',
  OUT_STATION: 'outStation',
};

export const STATION_LABELS = {
  [STATIONS.IN_STATION]: 'In-Station',
  [STATIONS.OUT_STATION]: 'Out-Station',
};

export const STATUSES = {
  DRAFT: 'draft',
  WAITING: 'waiting',
  MANAGER_APPROVED: 'manager_approved',
  MANAGER_REJECTED: 'manager_rejected',
  ACCOUNTS_APPROVED: 'accounts_approved',
  ACCOUNTS_REJECTED: 'accounts_rejected',
  PAID: 'paid',
};

export const STATUS_TABS = [
  { key: 'all',               label: 'All' },
  { key: STATUSES.DRAFT,      label: 'Draft' },
  { key: STATUSES.WAITING,    label: 'Waiting' },
  { key: 'approved',          label: 'Approved' },
  { key: STATUSES.PAID,       label: 'Paid' },
  { key: 'rejected',          label: 'Rejected' },
];

export const REMARKS_WORD_LIMIT = 20;
export const RECEIPT_MAX_SIZE_MB = 5;
export const RECEIPTS_PER_ENTRY = 5;
