/* ==========================================================
   storage.js — localStorage-backed demo data store
   ========================================================== */
(function () {
  const RF = (window.RF = window.RF || {});
  const PREFIX = 'rf_v1_';
  const SEED_VERSION = '1.0.0';
  const mem = {};
  const ls = (() => { try { localStorage.setItem('__rf', '1'); localStorage.removeItem('__rf'); return localStorage; } catch (e) { return null; } })();

  // id prefix, first number, zero-pad width
  const ID_RULES = {
    candidates: ['C-', 1001, 4], employers: ['E-', 1, 2], vacancies: ['V-', 101, 3], applications: ['A-', 2001, 4],
    interviews: ['I-', 501, 3], documents: ['D-', 3001, 4], medicals: ['M-', 801, 3], visas: ['VS-', 901, 3],
    deployments: ['DP-', 601, 3], tasks: ['T-', 401, 3], payments: ['P-', 7001, 4], staff: ['S-', 1, 2],
    branches: ['B-', 1, 2], categories: ['CAT-', 1, 2], notes: ['N-', 1, 3], activities: ['AC-', 1, 3], agencies: ['AG-', 1, 3]
  };

  const Store = {
    get(key, def) {
      try {
        const raw = ls ? ls.getItem(PREFIX + key) : mem[PREFIX + key];
        return raw == null ? def : JSON.parse(raw);
      } catch (e) { return def; }
    },
    set(key, val) {
      const raw = JSON.stringify(val);
      if (ls) { try { ls.setItem(PREFIX + key, raw); } catch (e) { mem[PREFIX + key] = raw; } } else mem[PREFIX + key] = raw;
      return val;
    },
    all(coll) { return Store.get('c_' + coll, []); },
    save(coll, arr) { return Store.set('c_' + coll, arr); },
    find(coll, id) { return Store.all(coll).find(r => r.id === id); },
    nextId(coll) {
      const [p, start, w] = ID_RULES[coll] || [coll[0].toUpperCase() + '-', 1, 3];
      const max = Store.all(coll).reduce((m, r) => {
        const n = parseInt(String(r.id).replace(p, ''), 10);
        return isNaN(n) ? m : Math.max(m, n);
      }, start - 1);
      return p + String(max + 1).padStart(w, '0');
    },
    add(coll, obj) {
      const rec = Object.assign({ id: Store.nextId(coll) }, obj);
      const arr = Store.all(coll); arr.push(rec); Store.save(coll, arr); return rec;
    },
    update(coll, id, patch) {
      const arr = Store.all(coll); const i = arr.findIndex(r => r.id === id);
      if (i < 0) return null;
      arr[i] = Object.assign({}, arr[i], typeof patch === 'function' ? patch(arr[i]) : patch);
      Store.save(coll, arr); return arr[i];
    },
    remove(coll, id) { Store.save(coll, Store.all(coll).filter(r => r.id !== id)); },
    init() {
      if (Store.get('seed_version') === SEED_VERSION && Store.get('seeded')) return;
      Store.reset(true);
    },
    reset(keepPrefs) {
      const seed = RF.seed();
      Object.keys(seed).forEach(k => Store.set(k.startsWith('@') ? k.slice(1) : 'c_' + k, seed[k]));
      Store.set('seed_version', SEED_VERSION); Store.set('seeded', true);
      if (!keepPrefs) { /* theme / sidebar / role preserved on purpose */ }
    }
  };
  RF.Store = Store;
})();
