import API from "../../api/axios";
const ROOT = "fg-ims/";
export const FGIMS_ENDPOINTS = {
  pending: `${ROOT}orders/pending-dispatch/`,
  ledger: `${ROOT}stock/ledger/`,
  locations: `${ROOT}locations/`,
  balances: `${ROOT}stock/balances/`,
  ordersReport: `${ROOT}orders/report/`,
  notInStock: `${ROOT}not-in-stock/`,
  dispatches: `${ROOT}dispatches/`,
  createDispatch: `${ROOT}dispatches/create/`,
  legacyTemplate: `${ROOT}dispatches/legacy-template/`,
  legacyImport: `${ROOT}dispatches/legacy-import/`,
  legacyImportStatus: (id) => `${ROOT}dispatches/legacy-import/${id}/`,
  legacyImportStart: (id) => `${ROOT}dispatches/legacy-import/${id}/start/`,
  retrySheet: (id) => `${ROOT}dispatches/${id}/retry-sheet/`,
  inout: `${ROOT}inout/`,
  receivedFrom: `${ROOT}received-from/`,
  samplingProducts: `${ROOT}sampling/products/`,
  inoutProducts: `${ROOT}inout/products/`,
  samplingReport: `${ROOT}sampling/report/`,
  overview: `${ROOT}reports/overview/`,
  products: `${ROOT}reports/products/`,
  parties: `${ROOT}reports/parties/`,
  dashboard: `${ROOT}reports/dashboard/`,
  trend: `${ROOT}reports/trend/`,
  crms: `${ROOT}reports/crms/`,
};
export const getFGIMS = async (key, params = {}) => (await API.get(FGIMS_ENDPOINTS[key], { params })).data;
export const postFGIMS = async (key, payload) => (await API.post(FGIMS_ENDPOINTS[key], payload)).data;
export const rowsOf = (payload) => Array.isArray(payload) ? payload : payload?.results ?? payload?.data?.results ?? payload?.items ?? [];
export const errorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") return Object.entries(data).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`).join(" · ");
  return error?.message || "Something went wrong. Please try again.";
};

export const retryDispatchSheet = async (id) => (await API.post(FGIMS_ENDPOINTS.retrySheet(id))).data;

export const downloadLegacyDispatchTemplate = async () => {
  const response = await API.get(FGIMS_ENDPOINTS.legacyTemplate, { responseType: "blob" });
  const url = window.URL.createObjectURL(response.data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "fg-ims-legacy-dispatch-template.xlsx";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
};

export const uploadLegacyDispatchFile = async (file) => {
  const form = new FormData();
  form.append("file", file);
  return (await API.post(FGIMS_ENDPOINTS.legacyImport, form, { timeout: 0 })).data;
};

export const getLegacyDispatchImportStatus = async (id) =>
  (await API.get(FGIMS_ENDPOINTS.legacyImportStatus(id))).data;

export const startLegacyDispatchImport = async (id) =>
  (await API.post(FGIMS_ENDPOINTS.legacyImportStart(id), {})).data;
