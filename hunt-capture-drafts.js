/* Keep drafts on this device. The key separates every team and hunt. */
window.huntCaptureDrafts = (() => {
  let database;
  const open = () => database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('santa-hunt-photo-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const access = async (mode, fn) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drafts', mode);
      const request = fn(tx.objectStore('drafts'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  };
  return {
    read: key => access('readonly', store => store.get(key)),
    write: (key, draft) => access('readwrite', store => store.put(draft, key)),
    remove: key => access('readwrite', store => store.delete(key)),
  };
})();
