import API from "../../api/axios";

// Keep all Enterprise API routes centralized. The existing axios instance
// supplies the access token and refresh handling used by the rest of Makpower.
const ENDPOINTS = {
  overview: "enterprise/dashboard/overview/",
  daily: "enterprise/dashboard/daily/",
  dispatches: "enterprise/dispatch-records/",
  alerts: "enterprise/alerts/",
  syncRuns: "enterprise/sync-runs/",
  revisions: "enterprise/revisions/",
  parties: "enterprise/dashboard/parties/",
  products: "enterprise/dashboard/products/",
  analytics: "enterprise/dashboard/?report=analytics",
  syncNow: "enterprise/sync/",
};

export function normalizeList(payload) {
  if (Array.isArray(payload)) return { rows: payload, count: payload.length, next: null, previous: null };
  const rows = payload?.results ?? payload?.data?.results ?? payload?.items ?? payload?.data ?? [];
  return {
    rows: Array.isArray(rows) ? rows : [],
    count: Number(payload?.count ?? payload?.data?.count ?? (Array.isArray(rows) ? rows.length : 0)),
    next: payload?.next ?? payload?.data?.next ?? null,
    previous: payload?.previous ?? payload?.data?.previous ?? null,
  };
}

export async function getEnterpriseData(key, params = {}) {
  const path = ENDPOINTS[key];
  if (!path) throw new Error(`Unknown enterprise endpoint: ${key}`);
  const response = await API.get(path, { params });
  return response.data;
}

export async function triggerEnterpriseSync(payload = {}) {
  const response = await API.post(ENDPOINTS.syncNow, payload);
  return response.data;
}

export { ENDPOINTS };