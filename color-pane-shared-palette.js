/* Color coding Edit pane: SHARED PALETTE v1.0 (Nov 29, 2026)
   ONE place for the swatches and the saved "Your colors" list, used by every preset
   (to-do headers, calendar blocks, anything added later), in Project YOU and TreadWell.
   Change a color here and every page that loads this file follows.

   Swatches come from the Project YOU style guide (the seven Clarity Compass section
   colors plus the guide's accent, good, hot and amber), then the 11 "house colors" the
   To-Do page already offers, so colors you already chose still show as selected.

   Your colors: one list, kept in the database (app_meta, key py_custom_colors) when the
   page has its database handle (window.sb), and in this browser otherwise. Both TreadWell
   and Project YOU read the same list as long as they share that database. */
(function () {
  var KEY = 'py_custom_colors';
  var LS = 'py-shared-custom-colors';
  var cache = null;

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LS) || '[]') || []; } catch (e) { return []; }
  }

  window.PYCP_SHARED = {
    rows: [
      /* v1.2, Nov 30, 2026 (Scott): simplified to the Clarity Compass colors, each deep and light. The House colors and Calendar pills rows (v1.1) are retired, kept in the v1.1 master file. */
      { label: 'Deep', colors: [
        ['#c05f7a', 'Physical'], ['#4fa08a', 'Environmental'], ['#5b8fce', 'Social'], ['#e0975a', 'Recreational'],
        ['#cf9088', 'Purpose'], ['#c6a63f', 'Mental'], ['#7d81c2', 'Emotional'], ['#8a93a1', 'Neutral']
      ] },
      { label: 'Light', colors: [
        ['#f1dce2', 'Physical light'], ['#d8eae5', 'Environmental light'], ['#dbe6f4', 'Social light'], ['#f8e8db', 'Recreational light'],
        ['#f4e7e5', 'Purpose light'], ['#f2ebd5', 'Mental light'], ['#e2e3f2', 'Emotional light'], ['#e5e7ea', 'Neutral light']
      ] }
    ],
    customColors: {
      load: function () { return cache || readLocal(); },
      save: function (list) {
        cache = list;
        try { localStorage.setItem(LS, JSON.stringify(list)); } catch (e) { }
        try {
          if (window.sb && window.sb.from) {
            window.sb.from('app_meta').upsert({ key: KEY, value: JSON.stringify(list), updated_at: new Date().toISOString() });
          }
        } catch (e) { console.error('could not save your colors to the database', e); }
      }
    },
    /* A page calls this once after sign-in so the saved list is the shared one. */
    hydrate: function () {
      if (!(window.sb && window.sb.from)) return Promise.resolve(readLocal());
      return window.sb.from('app_meta').select('value').eq('key', KEY).maybeSingle().then(function (r) {
        try { if (r && r.data && r.data.value) cache = JSON.parse(r.data.value); } catch (e) { }
        return cache || readLocal();
      }, function () { return readLocal(); });
    }
  };
})();
