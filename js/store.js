/* Each visitor's library lives in THEIR browser (IndexedDB). Nothing is uploaded. */
window.FC = window.FC || {};
(() => {
  const DB = 'family-chow', STORE = 'kv';
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, mode), out = fn(t.objectStore(STORE));
      t.oncomplete = () => res(out && 'result' in out ? out.result : undefined);
      t.onerror = () => rej(t.error);
    });
  };
  FC.get = key => tx('readonly', s => s.get(key));
  FC.set = (key, val) => tx('readwrite', s => s.put(val, key));
  FC.del = key => tx('readwrite', s => s.delete(key));

  /* Library = the visitor's own items; falls back to the bundled sample recipes. */
  FC.loadLibrary = async () => {
    let mine = null;
    try { mine = await FC.get('library'); } catch { /* private mode etc. */ }
    if (Array.isArray(mine) && mine.length) return { items: mine, isSample: false };
    const sample = await fetch(FC.base + 'data/recipes.json').then(r => r.json());
    return { items: sample, isSample: true };
  };
  FC.saveLibrary = items => FC.set('library', items);
  FC.clearLibrary = () => FC.del('library');
  // path prefix so pages in subfolders (vault/) can find shared files
  FC.base = document.currentScript && /\/vault\//.test(location.pathname) ? '../' : '';
})();
