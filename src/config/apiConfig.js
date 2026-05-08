// Central API base URL.
// Driven by VITE_API_BASE_URL from the active mode's .env file:
//   .env.development  → `npm start`        (vite dev server, mode=development)
//   .env.staging      → `npm run build:staging` (vite build --mode staging)
//   .env.production   → `npm run build`    (vite build, mode=production)
// Falls back to the staging gateway if no env var is set.
export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://staging-api.chesadentalcare.com';

// Sales TADA — endpoint paths (mounted in chesa_api_staging_gateway/src/apis/sales/tada.js).
// Backend is built in phase 2; until then these 404, scaffold pages fall back to mock data.
export const SALES_TADA_ENDPOINTS = {
  create:              '/sales/tada-claims',
  list:                '/sales/tada-claims',
  detail:              (id) => `/sales/tada-claims/${id}`,
  drafts:              '/sales/tada-claims/drafts',
  submitDraft:         (id) => `/sales/tada-claims/draft/${id}`,
  pending:             '/sales/tada-claims/pending',
  submitForApproval:   '/sales/tada-claims/submit-for-approval',
  reject:              '/sales/tada-claims/reject',
  editAmount:          (id) => `/sales/tada-claims/${id}/edit-amount`,
  editHistory:         (id) => `/sales/tada-claims/${id}/edit-history`,
  lifecycle:           '/sales/tada-claims/lifecycle',
};
