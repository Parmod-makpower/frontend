const DB_NAME = 'makpower-documents-cache';
const STORE = 'pending';
const KEY = 'camera-draft-v1';
function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('Local photo storage is unavailable.'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function request(mode, action) {
  return openDb().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode); const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => { const value = req?.result; db.close(); resolve(value); };
    tx.onerror = tx.onabort = () => { const error = tx.error; db.close(); reject(error); };
  }));
}
export const savePendingDraft = draft => request('readwrite', store => store.put(draft, KEY));
export const loadPendingDraft = () => request('readonly', store => store.get(KEY));
export const clearPendingDraft = () => request('readwrite', store => store.delete(KEY));
