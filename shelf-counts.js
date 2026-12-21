(() => {
  'use strict';
  function paint(shelf, count) {
    const label = typeof count === 'number' ? count + '匹' : count;
    document.querySelectorAll('[data-count="' + shelf + '"]').forEach(node => {
      if (node.textContent !== label) node.textContent = label;
    });
  }
  function personal() {
    try { paint('mine', CardCollection.load(localStorage).length); }
    catch { paint('mine', '不明'); }
  }

  let generation = 0, checked = 0, busy = false;
  async function everyone(force = false) {
    if (!force && (busy || Date.now() - checked < 30000)) return;
    const id = ++generation;
    busy = true;
    try {
      const res = await MapDataClient.get({mode:'cats'});
      if (id !== generation) return;
      if (res.schema !== PublicCatData.SCHEMA || res.data_kind !== 'responses') throw Error();
      paint('public', PublicCatData.validate(res.cats).length);
      checked = Date.now();
    } catch {
      if (id === generation) {
        paint('public', '不明');
        checked = 0;
      }
    } finally {
      if (id === generation) busy = false;
    }
  }
  function refresh() { personal(); everyone(); }
  document.addEventListener('ieneko:saved', personal);
  document.addEventListener('ieneko:published', () => everyone(true));
  window.addEventListener('storage', personal);
  window.addEventListener('online', refresh);
  window.addEventListener('pageshow', e => { if (e.persisted) { personal(); everyone(true); } });
  window.addEventListener('hashchange', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  refresh();
})();
