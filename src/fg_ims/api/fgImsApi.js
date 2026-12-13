import API from "../../api/axios";

const ROOT = "fg-ims/";
export const FGIMS_ENDPOINTS = {
  locations: `${ROOT}locations/`,
  balances: `${ROOT}stock/balances/`,
  ledger: `${ROOT}stock/ledger/`,
  transfer: `${ROOT}stock/transfer/`,
  import: `${ROOT}stock/import/`,
  export: `${ROOT}stock/export-sheet/`,
  importTemplate: `${ROOT}stock/import-template/`,
  pending: `${ROOT}orders/pending-dispatch/`,
  dispatches: `${ROOT}dispatches/`,
  createDispatch: `${ROOT}dispatches/create/`,
  samplingProducts: `${ROOT}sampling/products/`,
  samplingReport: `${ROOT}sampling/report/`,
  overview: `${ROOT}reports/overview/`,
  products: `${ROOT}reports/products/`,
  parties: `${ROOT}reports/parties/`,
  dashboard: `${ROOT}reports/dashboard/`,
  trend: `${ROOT}reports/trend/`,
  crms: `${ROOT}reports/crms/`,
  stockHealth: `${ROOT}stock/health/`,
};

export const getFGIMS = async (key, params = {}) =>
  (await API.get(FGIMS_ENDPOINTS[key], { params })).data;

export const postFGIMS = async (key, payload) =>
  (await API.post(FGIMS_ENDPOINTS[key], payload)).data;

export const patchFGIMS = async (key, id, payload) =>
  (await API.patch(`${FGIMS_ENDPOINTS[key]}${id}/`, payload)).data;

export const uploadFGIMSImport = async (file, defaultLocationId) => {
  const body = new FormData();
  body.append("file", file);
  if (defaultLocationId) body.append("default_location_id", defaultLocationId);
  return (await API.post(FGIMS_ENDPOINTS.import, body, {
    headers: { "Content-Type": "multipart/form-data" },
  })).data;
};

export const exportFGIMSSheet = async () => {
  const response = await API.get(FGIMS_ENDPOINTS.export, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fg_ims_stock_export.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const downloadFGIMSImportTemplate = async () => {
  const response = await API.get(FGIMS_ENDPOINTS.importTemplate, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fg_ims_import_template.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const rowsOf = (payload) => {
  if (Array.isArray(payload)) return payload;
  return payload?.results ?? payload?.data?.results ?? payload?.items ?? [];
};

export const errorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    return Object.entries(data).map(([key, value]) =>
      `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`
    ).join(" · ");
  }
  return error?.message || "Something went wrong. Please try again.";
};
