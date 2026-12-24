
import API from "../../api/axios";

const ROOT = "fg-ims/";

export const FGIMS_ENDPOINTS = {
  pending: `${ROOT}orders/pending-dispatch/`,
  timeline: `${ROOT}orders/timeline/`,
  refreshBalances: `${ROOT}settings/refresh-balances/`,
  dispatches: `${ROOT}dispatches/`,
  createDispatch: `${ROOT}dispatches/create/`,
  legacyImport: `${ROOT}dispatches/legacy-import/`,
  legacyImportStatus: (id) => `${ROOT}dispatches/legacy-import/${id}/`,
  inout: `${ROOT}inout/`,
  receivedFrom: `${ROOT}received-from/`,
  samplingProducts: `${ROOT}sampling/products/`,
  samplingReport: `${ROOT}sampling/report/`,
  samplingRecalculate: `${ROOT}sampling/recalculate/`,
  dashboard: `${ROOT}reports/dashboard/`,
  transactionDetail: (id) => `${ROOT}transactions/${id}/`,
  bulkDelete: `${ROOT}transactions/bulk-delete/`,
  bulkDeleteStatus: (id) => `${ROOT}transactions/bulk-delete/${id}/`,
  export: `${ROOT}transactions/export/`,
  importTemplate: `${ROOT}transactions/import-template/`,
};

// Default GET cache: 30 minutes. Received From / Location options change rarely.
const GET_CACHE_TTL = 30 * 60 * 1000;
const GET_CACHE_TTL_BY_KEY = {
  receivedFrom: 3 * 60 * 60 * 1000,
};
const getCacheTTL = (key) => GET_CACHE_TTL_BY_KEY[key] ?? GET_CACHE_TTL;

const cache = new Map();

const normalize = (v) =>
  Array.isArray(v)
    ? v.map(normalize)
    : v && typeof v === "object"
      ? Object.keys(v)
          .sort()
          .reduce((o, k) => {
            o[k] = normalize(v[k]);
            return o;
          }, {})
      : v;

export const clearFGIMSGetCache = (prefix = "") => {
  if (!prefix) return cache.clear();

  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
};

export const getFGIMS = async (key, params = {}, options = {}) => {
  if (!FGIMS_ENDPOINTS[key]) {
    throw new Error(`Unknown FG IMS API endpoint: ${key}`);
  }

  const cacheKey = `${key}:${JSON.stringify(normalize(params))}`;
  const now = Date.now();
  const hit = cache.get(cacheKey);

  // Return cached response if it is still valid
  if (
    !options.force &&
    hit?.data !== undefined &&
    hit.expires > now
  ) {
    return hit.data;
  }

  // Avoid duplicate API calls while the same request is running
  if (!options.force && hit?.promise) {
    return hit.promise;
  }

  const promise = API.get(FGIMS_ENDPOINTS[key], { params })
    .then((r) => {
      cache.set(cacheKey, {
        data: r.data,
        expires: Date.now() + getCacheTTL(key),
      });

      // Keep cache size limited
      while (cache.size > 120) {
        cache.delete(cache.keys().next().value);
      }

      return r.data;
    })
    .catch((e) => {
      cache.delete(cacheKey);
      throw e;
    });

  cache.set(cacheKey, {
    promise,
    expires: now + getCacheTTL(key),
  });

  return promise;
};

// Force refresh: bypass cache and hit API
export const refreshFGIMS = (key, params = {}) =>
  getFGIMS(key, params, { force: true });

export const postFGIMS = async (key, payload) => {
  if (!FGIMS_ENDPOINTS[key]) {
    throw new Error(`Unknown FG IMS API endpoint: ${key}`);
  }

  const response = await API.post(FGIMS_ENDPOINTS[key], payload);

  clearFGIMSGetCache();

  return response.data;
};

export const rowsOf = (p) =>
  Array.isArray(p)
    ? p
    : p?.results ?? p?.data?.results ?? p?.items ?? [];

export const errorMessage = (e) => {
  const data = e?.response?.data;

  if (typeof data === "string") return data;

  const detail = data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map(String).join(" · ");
  }

  if (data && typeof data === "object") {
    return Object.entries(data)
      .filter(([key]) => key !== "received_file_fields")
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value
              .map((item) =>
                typeof item === "object"
                  ? JSON.stringify(item)
                  : String(item)
              )
              .join(", ")
          : typeof value === "object" && value !== null
            ? JSON.stringify(value)
            : String(value);

        return `${key}: ${message}`;
      })
      .join(" · ");
  }

  return e?.message || "Something went wrong. Please try again.";
};

export const updateFGIMSTransaction = async (id, payload) => {
  const r = await API.patch(
    FGIMS_ENDPOINTS.transactionDetail(id),
    payload
  );

  clearFGIMSGetCache();

  return r.data;
};

const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;

  document.body.appendChild(a);
  a.click();
  a.remove();

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
};

export const downloadLegacyDispatchTemplate = async () => {
  const r = await API.get(FGIMS_ENDPOINTS.importTemplate, {
    responseType: "blob",
  });

  downloadBlob(r.data, "fg-ims-import-template.xlsx");
};

export const exportFGIMSData = async () => {
  const r = await API.get(FGIMS_ENDPOINTS.export, {
    responseType: "blob",
    timeout: 0,
  });

  downloadBlob(r.data, "fg-ims-main-fg-export.xlsx");
};

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export const uploadLegacyDispatchFile = async (file, onProgress) => {
  if (typeof File === "undefined" || !(file instanceof File)) {
    throw new Error("Please select an Excel workbook.");
  }

  if (!/\.(xlsx|xlsm)$/i.test(file.name || "")) {
    throw new Error("Only .xlsx and .xlsm Excel files are supported.");
  }

  const form = new FormData();
  form.append("file", file, file.name);

  // This request only transfers the file. Server-side import runs in a worker.
  const response = await API.post(FGIMS_ENDPOINTS.legacyImport, form, {
    timeout: 0,
    onUploadProgress: (event) => {
      if (typeof onProgress === "function" && event.total) {
        onProgress({
          phase: "upload",
          percent: Math.min(100, Math.round((event.loaded / event.total) * 100)),
          loaded: event.loaded,
          total: event.total,
        });
      }
    },
  });

  const jobId = response?.data?.job?.id;
  if (!jobId) {
    throw new Error("The server did not return an import job ID.");
  }

  let consecutivePollErrors = 0;
  while (true) {
    try {
      const statusResponse = await API.get(FGIMS_ENDPOINTS.legacyImportStatus(jobId), {
        timeout: 30000,
      });
      const job = statusResponse?.data?.job;
      if (!job) throw new Error("Could not read import job status.");

      consecutivePollErrors = 0;
      if (typeof onProgress === "function") {
        onProgress({
          phase: "processing",
          percent: Number(job.progress_percent || 0),
          processedRows: Number(job.processed_rows || 0),
          totalRows: Number(job.total_rows || 0),
          status: job.status,
          job,
        });
      }

      if (job.status === "COMPLETED") {
        clearFGIMSGetCache();
        return job;
      }

      if (job.status === "FAILED") {
        const error = new Error(job.error_message || "The server could not process this Excel file.");
        error.job = job;
        throw error;
      }
    } catch (error) {
      if (error?.job) throw error;
      consecutivePollErrors += 1;
      if (consecutivePollErrors >= 5) throw error;
    }

    await wait(1500);
  }
};


// Queue a background delete and poll real server-side progress.
export const deleteFGIMSTransactions = async (payload, onProgress) => {
  const response = await API.post(FGIMS_ENDPOINTS.bulkDelete, payload, { timeout: 30000 });
  const jobId = response?.data?.job?.id;
  if (!jobId) throw new Error("The server did not return a delete job ID.");

  let consecutivePollErrors = 0;
  while (true) {
    try {
      const statusResponse = await API.get(FGIMS_ENDPOINTS.bulkDeleteStatus(jobId), { timeout: 30000 });
      const job = statusResponse?.data?.job;
      if (!job) throw new Error("Could not read delete job status.");
      consecutivePollErrors = 0;
      if (typeof onProgress === "function") onProgress(job);

      if (job.status === "COMPLETED") {
        clearFGIMSGetCache();
        return job;
      }
      if (job.status === "FAILED") {
        const error = new Error(job.error_message || "The server could not complete the delete job.");
        error.job = job;
        throw error;
      }
    } catch (error) {
      if (error?.job) throw error;
      consecutivePollErrors += 1;
      if (consecutivePollErrors >= 5) throw error;
    }
    await wait(1200);
  }
};
