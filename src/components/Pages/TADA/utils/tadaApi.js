import axios from 'axios';
import { BASE_URL, SALES_TADA_ENDPOINTS as EP } from '../../../../config/apiConfig';

const url = (path) => `${BASE_URL}${path}`;

export const createTadaClaim = (formData) =>
  axios.post(url(EP.create), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const fetchOwnTadaClaims = (salespersonId) =>
  axios.get(url(EP.list), { params: { salesperson_id: salespersonId } });

export const fetchTadaClaimDetail = (id) =>
  axios.get(url(EP.detail(id)));

export const fetchDraftTadaClaims = (salespersonId) =>
  axios.get(url(EP.drafts), { params: { salesperson_id: salespersonId } });

export const submitDraftTada = (id, formData) =>
  axios.patch(url(EP.submitDraft(id)), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const fetchPendingTadaClaims = () =>
  axios.get(url(EP.pending));

export const submitTadaForApproval = (payload) =>
  axios.post(url(EP.submitForApproval), payload);

export const rejectTadaClaim = (payload) =>
  axios.post(url(EP.reject), payload);

export const editTadaAmount = (id, payload) =>
  axios.post(url(EP.editAmount(id)), payload);

export const fetchTadaEditHistory = (id) =>
  axios.get(url(EP.editHistory(id)));

export const fetchTadaLifecycle = (params = {}) =>
  axios.get(url(EP.lifecycle), { params });
