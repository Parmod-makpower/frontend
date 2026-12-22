import API from "../../api/axios";
const ROOT = "fg-ims/";
export const FGIMS_ENDPOINTS = {
  pending: `${ROOT}orders/pending-dispatch/`,
  timeline: `${ROOT}orders/timeline/`,
  refreshBalances: `${ROOT}settings/refresh-balances/`,
  retryBalances: (id) => `${ROOT}settings/refresh-balances/${id}/retry/`,
  dispatches: `${ROOT}dispatches/`,
  createDispatch: `${ROOT}dispatches/create/`,
  legacyImport: `${ROOT}dispatches/legacy-import/`,
  inout: `${ROOT}inout/`,
  receivedFrom: `${ROOT}received-from/`,
  samplingProducts: `${ROOT}sampling/products/`,
  samplingReport: `${ROOT}sampling/report/`,
  samplingRecalculate: `${ROOT}sampling/recalculate/`,
  dashboard: `${ROOT}reports/dashboard/`,
  transactionDetail: (id) => `${ROOT}transactions/${id}/`,
  export: `${ROOT}transactions/export/`,
  importTemplate: `${ROOT}transactions/import-template/`,
};
const cache = new Map();
const normalize = (v) => Array.isArray(v) ? v.map(normalize) :
  v && typeof v === "object" ? Object.keys(v).sort().reduce((o,k)=>(o[k]=normalize(v[k]),o),{}) : v;
export const clearFGIMSGetCache = (prefix="") => {
  if (!prefix) return cache.clear();
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
};
export const getFGIMS = async (key, params={}, options={}) => {
  const cacheKey = `${key}:${JSON.stringify(normalize(params))}`;
  const hit = cache.get(cacheKey);
  if (!options.force && hit?.data !== undefined && hit.expires > Date.now()) return hit.data;
  if (!options.force && hit?.promise) return hit.promise;
  if (!FGIMS_ENDPOINTS[key]) throw new Error(`Unknown FG IMS API endpoint: ${key}`);
  const promise = API.get(FGIMS_ENDPOINTS[key], {params}).then(r => {
    cache.set(cacheKey,{data:r.data,expires:Date.now()+30000});
    while (cache.size > 120) cache.delete(cache.keys().next().value);
    return r.data;
  }).catch(e => {cache.delete(cacheKey); throw e;});
  cache.set(cacheKey,{promise,expires:Date.now()+30000}); return promise;
};
export const refreshFGIMS = (key,params={}) => getFGIMS(key,params,{force:true});
export const postFGIMS = async (key, payload) => {
  if (!FGIMS_ENDPOINTS[key]) throw new Error(`Unknown FG IMS API endpoint: ${key}`);
  const response = await API.post(FGIMS_ENDPOINTS[key], payload);
  clearFGIMSGetCache();
  return response.data;
};
export const rowsOf = (p) => Array.isArray(p) ? p : p?.results ?? p?.data?.results ?? p?.items ?? [];
export const errorMessage = (e) => {
  const data = e?.response?.data;
  if (typeof data === "string") return data;
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map(String).join(" · ");
  if (data && typeof data === "object") {
    return Object.entries(data)
      .filter(([key]) => key !== "received_file_fields")
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value.map((item) => typeof item === "object" ? JSON.stringify(item) : String(item)).join(", ")
          : typeof value === "object" && value !== null
            ? JSON.stringify(value)
            : String(value);
        return `${key}: ${message}`;
      }).join(" · ");
  }
  return e?.message || "Something went wrong. Please try again.";
};
export const updateFGIMSTransaction = async (id, payload) => {
  const r = await API.patch(FGIMS_ENDPOINTS.transactionDetail(id), payload);
  clearFGIMSGetCache(); return r.data;
};
const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};
export const downloadLegacyDispatchTemplate = async () => {
  const r = await API.get(FGIMS_ENDPOINTS.importTemplate, {responseType:"blob"});
  downloadBlob(r.data, "fg-ims-import-template.xlsx");
};
export const exportFGIMSData = async () => {
  const r = await API.get(FGIMS_ENDPOINTS.export, {responseType:"blob", timeout:0});
  downloadBlob(r.data, "fg-ims-main-fg-export.xlsx");
};
export const uploadLegacyDispatchFile = async (file) => {
  if (typeof File === "undefined" || !(file instanceof File)) {
    throw new Error("Please select an Excel workbook.");
  }
  if (!/\.(xlsx|xlsm)$/i.test(file.name || "")) {
    throw new Error("Only .xlsx and .xlsm Excel files are supported.");
  }
  const form = new FormData();
  form.append("file", file, file.name);
  // Do not set Content-Type manually. The browser/Axios must add the multipart boundary.
  const response = await API.post(FGIMS_ENDPOINTS.legacyImport, form, { timeout: 0 });
  clearFGIMSGetCache();
  return response.data;
};


export const retryFGIMSBalanceRefresh = async (jobId) => {
  const response = await API.post(FGIMS_ENDPOINTS.retryBalances(jobId), {});
  clearFGIMSGetCache();
  return response.data;
};
