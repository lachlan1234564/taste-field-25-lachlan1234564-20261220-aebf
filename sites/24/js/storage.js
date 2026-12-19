(() => {
  'use strict';
  const P = window.Passage;
  const root = new URL('.', location.href).pathname;
  const prefix = 'passage-v1:' + root + ':';
  const fileMode = location.protocol === 'file:';
  const pageId = new URLSearchParams(location.search).get('project');
  const idPattern = /^(?:coast|dunes|train|forest|p-[a-z0-9-]{4,64})$/;
  let mode = 'local', cache = {};

  // file: storage may be isolated per document. Use a tab handoff for those
  // pages and as a fallback when both browser stores are unavailable.
  function readBag() {
    if (!window.name.startsWith(prefix)) return {};
    try {
      const saved = JSON.parse(window.name.slice(prefix.length));
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    } catch { return {}; }
  }
  cache = readBag();
  function setMode() {
    if (cache.tabOnly) { mode='tab'; return; }
    for (const name of ['local','session']) {
      try {
        const storage = window[name + 'Storage'];
        storage.setItem(prefix + 'test','1');
        storage.removeItem(prefix+'test');
        mode = name;
        return;
      } catch {}
    }
    mode = 'tab';
  }
  setMode();
  function read(key, fallback) {
    try {
      if (Object.hasOwn(cache, key)) return P.clone(cache[key]);
      const json = window[mode+'Storage']?.getItem(prefix+key);
      if (json) {
        const value = JSON.parse(json);
        if (fileMode) cache[key] = value;
        return P.clone(value);
      }
    } catch {}
    return fallback;
  }
  function switchToTab() {
    // Preserve earlier saves as well as the field that hit a quota limit.
    try {
      const from = window[mode+'Storage'];
      for (let i=0;i<from.length;i++){
        const key=from.key(i);
        if(key?.startsWith(prefix) && !Object.hasOwn(cache,key.slice(prefix.length))){
          cache[key.slice(prefix.length)] = JSON.parse(from.getItem(key));
        }
      }
    } catch {}
    mode='tab';
    window.dispatchEvent(new Event('passage-storage'));
  }
  function write(key, value) {
    if (mode==='local' || mode==='session') {
      try {
        if (value != null) window[mode+'Storage'].setItem(prefix+key,JSON.stringify(value));
        else window[mode+'Storage'].removeItem(prefix+key);
      } catch { switchToTab(); }
    }
    if (fileMode || mode==='tab' || mode==='memory') {
      if (value == null) delete cache[key];
      else cache[key] = P.clone(value);
      if (mode==='tab') cache.tabOnly=true;
      try {
        window.name = prefix + JSON.stringify(cache);
      } catch {
        mode='memory';
        window.dispatchEvent(new Event('passage-storage'));
      }
    }
    return mode!=='memory';
  }
  const safe = p => p && idPattern.test(p.id) && typeof p.title === 'string' &&
    Number.isInteger(p.duration) && p.duration > 0 && p.duration <= P.MAX_DURATION &&
    Array.isArray(p.cues) && p.cues.length && p.cues.length <= P.MAX_CUES &&
    p.cues.every(c => typeof c.text === 'string' && Number.isInteger(c.start) && Number.isInteger(c.end)) &&
    (!p.scene || P.samples.some(s => s.scene === p.scene));
  const readProjects = () => {
    const stored = read('mine', []);
    const ids = Array.isArray(stored) ? stored.filter(id => typeof id === 'string' && idPattern.test(id)) : [];
    const mine = [...new Set(ids)].map(id => read('item:'+id,null)).filter(safe);
    const demos = P.samples.map(s => {
      const saved = read('item:'+s.id,null);
      return safe(saved) && saved.id === s.id && saved.scene === s.scene ? saved : P.clone(s);
    });
    return [...mine.filter(p=>p.id.startsWith('p-')), ...demos];
  };
  let projects = readProjects();
  const savedId = read('last','coast');
  let current = projects.find(p => p.id === pageId) || projects.find(p => p.id === savedId) || projects[0];
  function save(p = current) {
    const result = write('item:'+p.id,p);
    if (result) {
      const i = projects.findIndex(x => x.id === p.id);
      if (i >= 0) projects[i] = p;
      if (p.id === current.id) current = p;
    }
    return result;
  }
  function create(p, where = 0) {
    if (!p.id) p.id = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7);
    const next = projects.filter(it => it.id !== p.id);
    next.splice(where,0,p);
    const ok = write('item:'+p.id,p) && write('mine',next.filter(it => it.id.startsWith('p-')).map(it => it.id));
    if (ok) projects = next;
    else write('item:'+p.id,null);
    return ok;
  }
  function select(id) {
    const p = projects.find(it => it.id === id);
    if (!p) return;
    current = p;
    write('last',id);
    document.dispatchEvent(new Event('passage-select'));
  }
  function remove(p) {
    if (!p.id.startsWith('p-')) return false;
    const i = projects.findIndex(x => x.id === p.id);
    if (i === -1) return false;
    const next = projects.filter(it => it.id !== p.id);
    if (!write('mine', next.filter(it => it.id.startsWith('p-')).map(it => it.id))) return false;
    write('item:'+p.id,null);
    write('pos:'+p.id,null);
    write('export:'+p.id,null);
    projects=next;
    if (current.id === p.id) select(projects[Math.min(i,projects.length-1)].id);
    return true;
  }
  function reload() {
    if(fileMode || mode==='tab')cache=readBag();
    projects = readProjects();
    const id = new URLSearchParams(location.search).get('project');
    current = projects.find(p=>p.id===(id || read('last',null))) || projects[0];
  }
  function url(file, id = current.id) {
    return file + '.html?project=' + encodeURIComponent(id);
  }
  function position(p = current) {
    const v = Number(read('pos:'+p.id,0));
    return Number.isFinite(v) && v>=0 && v<p.duration ? v : 0;
  }
  // Only a user-picked local file is kept in IndexedDB. The project text and
  // exported VTT remain usable even if that file is evicted by the browser.
  let connection;
  async function mediaStorage(method, key, data) {
    connection ||= new Promise((resolve, reject) => {
      const init = indexedDB.open(prefix+'media',1);
      init.onupgradeneeded=()=>init.result.createObjectStore('files');
      init.onsuccess=()=>resolve(init.result);
      init.onerror=()=>reject(init.error);
      init.onblocked=()=>reject(new Error('Media storage is busy.'));
    });
    const db = await connection;
    return new Promise((resolve, reject)=>{
      const tr = db.transaction('files',method==='get'?'readonly':'readwrite');
      const files=tr.objectStore('files');
      const request = method==='put' ? files.put(data,key) : files[method](key);
      tr.oncomplete=()=>resolve(request.result);
      tr.onerror=tr.onabort=()=>reject(tr.error || new Error('Cannot open local media.'));
    });
  }
  write('last',current.id);
  P.store = {
    get current(){return current;}, get projects(){return projects;},
    get mode(){return mode;}, get failed(){return mode==='memory';},
    get fileMode(){return fileMode;}, save, read, write, create, remove, select, url, position, reload, mediaStorage
  };
})();
