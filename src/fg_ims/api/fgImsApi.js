import API from "../../api/axios";
const ROOT = "fg-ims/";
export const FGIMS_ENDPOINTS = {
  pending: `${ROOT}orders/pending-dispatch/`,
  timeline: `${ROOT}orders/timeline/`,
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
const GET_CACHE_TTL = 30 * 60 * 1000;
const getCache = new Map();
const stableParams = (value) => {
  if (Array.isArray(value)) return value.map(stableParams);
  if (value && typeof value === "object") return Object.keys(value).sort().reduce((out, key) => {
    out[key] = stableParams(value[key]);
    return out;
  }, {});
  return value;
};

export const clearFGIMSGetCache = (prefix = "") => {
  if (!prefix) return getCache.clear();
  for (const key of getCache.keys()) if (key.startsWith(prefix)) getCache.delete(key);
};

export const getFGIMS = async (key, params = {}, options = {}) => {
  const cacheKey = `${key}:${JSON.stringify(stableParams(params || {}))}`;
  const now = Date.now();
  const cached = getCache.get(cacheKey);
  if (!options.force && cached?.data !== undefined && cached.expiresAt > now) return cached.data;
  if (!options.force && cached?.promise) return cached.promise;

  const promise = API.get(FGIMS_ENDPOINTS[key], { params }).then((response) => {
    const data = response.data;
    getCache.set(cacheKey, { data, expiresAt: Date.now() + GET_CACHE_TTL });
    return data;
  }).catch((error) => {
    getCache.delete(cacheKey);
    throw error;
  });
  getCache.set(cacheKey, { promise, expiresAt: now + GET_CACHE_TTL });
  return promise;
};

export const refreshFGIMS = (key, params = {}) => getFGIMS(key, params, { force: true });

export const postFGIMS = async (key, payload) => {
  const response = await API.post(FGIMS_ENDPOINTS[key], payload);
  clearFGIMSGetCache();
  return response.data;
};
export const rowsOf = (payload) => Array.isArray(payload) ? payload : payload?.results ?? payload?.data?.results ?? payload?.items ?? [];
export const errorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") return Object.entries(data).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`).join(" · ");
  return error?.message || "Something went wrong. Please try again.";
};

export const retryDispatchSheet = async (id) => {
  const response = await API.post(FGIMS_ENDPOINTS.retrySheet(id));
  clearFGIMSGetCache();
  return response.data;
};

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
  const response = await API.post(FGIMS_ENDPOINTS.legacyImport, form, { timeout: 0 });
  clearFGIMSGetCache();
  return response.data;
};

export const getLegacyDispatchImportStatus = async (id) =>
  (await API.get(FGIMS_ENDPOINTS.legacyImportStatus(id))).data;

export const startLegacyDispatchImport = async (id) => {
  const response = await API.post(FGIMS_ENDPOINTS.legacyImportStart(id), {});
  clearFGIMSGetCache();
  return response.data;
};
