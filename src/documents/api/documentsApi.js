import API from "../../api/axios";
const ROOT = "documents/";
export const documentsApi = {
  dashboard: () => API.get(`${ROOT}dashboard/`).then(r => r.data),
  list: params => API.get(ROOT, { params }).then(r => r.data),
  detail: id => API.get(`${ROOT}${id}/`).then(r => r.data),
  create: data => API.post(ROOT, data).then(r => r.data),
  uploadUrl: (id, page_number) => API.post(`${ROOT}${id}/pages/upload-url/`, { page_number }).then(r => r.data),
  confirm: (id, pageId, data) => API.post(`${ROOT}${id}/pages/${pageId}/confirm/`, data).then(r => r.data),
  viewUrls: pageId => API.get(`${ROOT}pages/${pageId}/view-urls/`).then(r => r.data),
  replaceUrl: pageId => API.post(`${ROOT}pages/${pageId}/replace/upload-url/`).then(r => r.data),
  replaceConfirm: (pageId, data) => API.post(`${ROOT}pages/${pageId}/replace/confirm/`, data).then(r => r.data),
  history: pageId => API.get(`${ROOT}pages/${pageId}/history/`).then(r => r.data),
  audit: id => API.get(`${ROOT}${id}/audit/`).then(r => r.data),
  archive: id => API.post(`${ROOT}${id}/archive/`).then(r => r.data),
  restore: id => API.post(`${ROOT}${id}/restore/`).then(r => r.data),
  reorder: (id, page_ids) => API.post(`${ROOT}${id}/pages/reorder/`, { page_ids }).then(r => r.data),
  deletePages: (id, page_ids) => API.post(`${ROOT}${id}/pages/delete/`, { page_ids }).then(r => r.data),
  deletePages: (id, page_ids) => API.post(`${ROOT}${id}/pages/delete/`, { page_ids }).then(r => r.data),
  memberships: () => API.get(`${ROOT}settings/team-memberships/`).then(r => r.data),
  addMembership: data => API.post(`${ROOT}settings/team-memberships/`, data).then(r => r.data),
  updateMembership: (id, data) => API.patch(`${ROOT}settings/team-memberships/${id}/`, data).then(r => r.data),
  deleteMembership: id => API.delete(`${ROOT}settings/team-memberships/${id}/`),
};
