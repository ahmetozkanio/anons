"use strict";
// Reset only Anons data; keep the public offline app cache and unrelated origin storage.
const AnonsStorage = (() => {
  function write(db, store, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      action(tx.objectStore(store));
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error("Storage transaction failed"));
    });
  }
  function clearVoices() {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open("anons-voices", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("supertonic");
      open.onerror = () => reject(open.error);
      open.onblocked = () => reject(new Error("Voice storage is blocked"));
      open.onsuccess = async () => {
        const db = open.result;
        try {
          await write(db, "supertonic", store => store.clear());
          resolve();
        } catch (e) { reject(e); }
        finally { db.close(); }
      };
    });
  }
  async function reset(db, settings) {
    if (!db) throw new Error("Campaign storage unavailable");
    await clearVoices();
    // Store an explicitly empty list, not a missing record that would reseed demo campaigns.
    await write(db, "local", store => {
      store.clear();
      store.put({ entries: [], settings }, "panel");
    });
    for (const key of Object.keys(localStorage)) if (key.startsWith("anons.")) localStorage.removeItem(key);
  }
  return { reset };
})();
