/* Color coding Edit pane: TEMPLATE v1.0 (Nov 29, 2026)
   One reusable pane that lets you recolor, re-icon and rename ANYTHING on a page:
   a calendar block, a to-do sub-section header, a card, a pill.

   HOW IT WORKS (templates rule, Nov 24, 2026)
   - This file holds ALL the look and ALL the function. It has no page names, no dates,
     no people and no saved-data key names typed into it.
   - Each page tells it what to offer through a SETTINGS file (a "preset"):
       PYColorPane.register('header', { ...settings... });
   - A page opens the pane when something is tapped:
       PYColorPane.open({ preset:'header', anchor:element, values:{color,icon,name},
                          onChange:function(patch, prev){ ...save it... } });
     The pane never saves anything itself. It hands the page a "patch" (what changed) and
     "prev" (what it was), so the page saves it and can offer Undo.
   - New place to use it = a new settings file. Do not copy or edit this file.

   Look: lifted from the Trip Calendar's edit bar (white card, round swatches, tooltips).
*/
(function () {
  if (window.PYColorPane) return;

  var CSS =
    '.pycp{position:fixed;z-index:99990;display:none;width:254px;max-width:calc(100vw - 16px);box-sizing:border-box;background:#fff;border:1px solid #e3e7ee;border-radius:14px;box-shadow:0 8px 24px rgba(31,42,68,.18);padding:8px 10px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;color:#1f2a44;font-size:12px}' +
    '.pycp.show{display:block}' +
    '.pycp *{box-sizing:border-box}' +
    '.pycp .lab{font-size:10px;color:#5b6472;margin:7px 0 4px;text-transform:uppercase;letter-spacing:.06em;font-weight:700}' +
    '.pycp .lab:first-child{margin-top:0}' +
    '.pycp .sws{display:flex;flex-wrap:wrap;gap:7px;align-items:center}' +
    '.pycp .sw{width:22px;height:22px;border-radius:50%;border:1px solid rgba(31,42,68,.25);cursor:pointer;padding:0;flex:none;position:relative}' +
    '.pycp .sw.on{outline:2px solid #3f6f8f;outline-offset:1px}' +
    '.pycp .sw.plus{background:conic-gradient(#f66,#fd6,#6d6,#6df,#96f,#f66);display:flex;align-items:center;justify-content:center}' +
    '.pycp .sw.plus span{width:12px;height:12px;border-radius:50%;background:#fff;color:#1f2a44;font-size:12px;line-height:12px;font-weight:700;text-align:center;display:block}' +
    '.pycp .sw.tool{background:#f1f3f6;color:#1f2a44;font-size:12px;display:flex;align-items:center;justify-content:center;font-family:inherit}' +
    '.pycp .sw.tool svg{width:13px;height:13px}' +
    '.pycp .sw.tool.okt0{background:#fff;color:#43A047;border:1.5px solid #43A047;font-weight:700}' +
    '.pycp .sw.tool.okon{background:#43A047;color:#fff;border:1.5px solid #43A047;font-weight:700}' +
    '.pycp .sw.tool.mail0{background:#fff;color:#B7791F;border:1.5px solid #E0A526}' +
    '.pycp .sw.tool.mailon{background:#F6B73C;color:#fff;border:1.5px solid #E0A526}' +
    '.pycp [data-tip]::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);background:#1f2a44;color:#fff;font:600 11px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:5px 8px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:99}' +
    '.pycp [data-tip]:hover::after,.pycp [data-tip]:focus-visible::after{opacity:1}' +
    '.pycp [data-tip]{position:relative}' +
    '.pycp .icrow{display:flex;flex-wrap:wrap;gap:5px}' +
    '.pycp .cic{width:24px;height:24px;border-radius:7px;border:1px solid #e3e7ee;background:#f7f9fc;color:#1f2a44;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;font-size:12px;font-weight:700;font-family:inherit}' +
    '.pycp .cic svg{width:14px;height:14px}' +
    '.pycp .cic.on{background:#3f6f8f;border-color:#3f6f8f;color:#fff}' +
    '.pycp .emoin,.pycp .namein{width:100%;margin-top:6px;border:1px solid #e3e7ee;border-radius:7px;padding:5px 7px;font-size:12px;font-family:inherit;color:#1f2a44;background:#fff}' +
    '.pycp .namein{margin-top:0;font-size:13px;font-weight:600;padding:6px 8px}' +
    '.pycp .cpanel{display:none;margin-top:8px;padding-top:8px;border-top:1px solid #e3e7ee}' +
    '.pycp .cpanel.open{display:block}' +
    '.pycp .crow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.pycp .cin{width:38px;height:30px;padding:0;border:1px solid #cfd5dd;border-radius:6px;background:#fff}' +
    '.pycp .chex{width:78px;border:1px solid #cfd5dd;border-radius:6px;padding:5px 6px;font:12px ui-monospace,monospace}' +
    '.pycp .cprev{width:26px;height:26px;border-radius:50%;border:1px solid rgba(31,42,68,.25);flex:none}' +
    '.pycp .eye{border:1px solid #cfd5dd;background:#f1f3f6;border-radius:6px;padding:5px 8px;font-size:12px;cursor:pointer;font-family:inherit;color:#1f2a44}' +
    '.pycp .csave{margin-top:8px;width:100%;border:0;background:#3f6f8f;color:#fff;border-radius:7px;padding:8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}' +
    '.pycp .nonebtn{width:22px;height:22px}';

  function injectCss() {
    if (document.getElementById('pycp-css')) return;
    var s = document.createElement('style');
    s.id = 'pycp-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function svgS(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>'; }
  function svgF(p) { return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="' + p + '"/></svg>'; }
  var MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';

  /* Built-in icon set. A settings file can replace it with its own list: icons:[[key,name,svg],...] */
  var ICONS = [
    ['star', 'Star', svgS('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z')],
    ['heart', 'Heart', svgS('M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z')],
    ['sun', 'Sun', svgS('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M4.2 4.2l2.1 2.1 M17.7 17.7l2.1 2.1 M2 12h3 M19 12h3 M4.2 19.8l2.1-2.1 M17.7 6.3l2.1-2.1')],
    ['home', 'Home', svgF('M12 3 2 11h3v9h6v-6h2v6h6v-9h3z')],
    ['meal', 'Food', svgF('M8 2v8a2 2 0 0 1-2 2H5v10H3V2h1v8h1V2h1v8h1V2zm9 0c-2 0-4 2.5-4 6s1 5 2 6v8h2V2z')],
    ['drinks', 'Drinks', svgS('M4 4h16l-8 9z M12 13v7 M8 20h8')],
    ['music', 'Music', svgS('M9 18V5l11-2v13 M9 18a3 3 0 1 1-3-3 M20 16a3 3 0 1 1-3-3')],
    ['camera', 'Camera', svgS('M3 8h4l2-3h6l2 3h4v12H3z M12 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z')],
    ['gift', 'Gift', svgS('M3 9h18v4H3z M5 13h14v7H5z M12 9v11 M12 9S9 9 9 6.5 12 5 12 9z M12 9s3 0 3-2.5S12 5 12 9z')],
    ['tree', 'Tree', svgS('M12 3l6 9h-3l4 6H5l4-6H6z M12 18v3')],
    ['ticket', 'Ticket', svgS('M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z')],
    ['shop', 'Shop', svgS('M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0')],
    ['beach', 'Beach', svgS('M3 12a9 9 0 0 1 18 0z M12 12v7a2 2 0 0 1-4 0')],
    ['waves', 'Waves', svgS('M2 9q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0')],
    ['hike', 'Hike', svgS('M3 20l6-11 4 6 2-3 6 8z')],
    ['boat', 'Boat', svgS('M3 15h18l-2 5H5z M12 3v12 M12 4l6 9h-6')],
    ['car', 'Car', svgF('M5 17h14v-5l-2-5H7L5 12v5zm2.5-1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM7 7h10l1.5 4h-13z')],
    ['plane', 'Plane', svgF('M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2.5 1.5V22l4-1 4 1v-1.5L13 19v-5.5z')],
    ['flag', 'Flag', svgS('M5 21V4 M5 4h12l-2 4 2 4H5')],
    ['bolt', 'Bolt', svgS('M13 2L4 14h7l-1 8 9-12h-7z')],
    ['book', 'Book', svgS('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z M6.5 17H20v4H6.5A2.5 2.5 0 0 1 4 19.5')],
    ['mail', 'Mail', MAIL]
  ];

  var DEFAULT_TEXT = {
    color: 'Color', yours: 'Your colors', more: 'More', icon: 'Icon in front', rename: 'Name',
    renamePlaceholder: 'Type a name', reset: 'Back to original', pick: 'Pick any color',
    save: 'Save color and use it', eyedropper: 'Eyedropper', auto: 'Auto',
    emoji: 'Or type any emoji, then Enter', yourColor: 'Your color',
    booked: 'Booked / confirmed', bookedOff: 'Remove the green tick',
    waiting: 'Emailed, waiting for reply', waitingOff: 'Reply came, remove envelope',
    details: 'Edit details', none: 'No color'
  };
  var DEFAULT_TOOLS = {
    colors: true, custom: true, eyedropper: true, icon: true, rename: false,
    reset: true, booked: false, waiting: false, details: false, noColor: false
  };

  var presets = {};
  var bar = null, ctx = null, listenersOn = false;

  function mk(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tip(el, text) { el.setAttribute('data-tip', text); el.setAttribute('aria-label', text); }
  function isHex(v) { return /^#[0-9a-f]{6}$/i.test(v || ''); }
  function ink(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#1f2a44';
    var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#1f2a44' : '#ffffff';
  }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in (b || {})) o[k] = b[k]; return o; }

  function settingsFor(name) {
    var s = presets[name];
    if (!s) throw new Error('PYColorPane: no preset called "' + name + '". Load its settings file first.');
    return s;
  }

  /* Saved "Your colors": a page can hand in its own load/save (for example the database).
     Without one, they live in this browser under the preset's storage prefix. */
  function loadCustom(s) {
    try {
      if (s.customColors && s.customColors.load) return (s.customColors.load() || []).filter(isHex);
      return (JSON.parse(localStorage.getItem((s.prefix || 'pycp-') + 'custom') || '[]') || []).filter(isHex);
    } catch (e) { return []; }
  }
  function saveCustom(s, list) {
    try {
      if (s.customColors && s.customColors.save) { s.customColors.save(list); return; }
      localStorage.setItem((s.prefix || 'pycp-') + 'custom', JSON.stringify(list));
    } catch (e) { }
  }

  function hide() {
    if (bar) bar.classList.remove('show');
    ctx = null;
  }

  /* Hand the page what changed, then either close or redraw with the new values. */
  function commit(patch) {
    if (!ctx) return;
    var prev = {}, k;
    for (k in patch) prev[k] = ctx.values[k] == null ? null : ctx.values[k];
    var c = ctx;
    try { c.onChange(patch, prev); } catch (e) { console.error('PYColorPane onChange failed', e); }
    if (c.settings.closeOnPick === false) {
      for (k in patch) c.values[k] = patch[k];
      render(true);
    } else {
      hide();
    }
  }

  function position(anchor) {
    /* If the page redrew the thing we were attached to, keep using where it last was. */
    var r = (anchor && anchor.getBoundingClientRect && anchor.isConnected !== false) ? anchor.getBoundingClientRect() : (anchor && anchor.left != null ? anchor : null);
    if (r && r.width === 0 && r.height === 0 && ctx && ctx.rect) r = ctx.rect;
    if (!r) r = ctx && ctx.rect ? ctx.rect : { left: 8, top: 8, bottom: 8 };
    if (ctx) ctx.rect = { left: r.left, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    var w = bar.offsetWidth, h = bar.offsetHeight;
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    var top = r.bottom + 6;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
    bar.style.left = left + 'px';
    bar.style.top = top + 'px';
  }

  function swatch(color, name, s, T) {
    var b = mk('button', 'sw'); b.type = 'button';
    b.style.background = color; tip(b, name || T.yourColor);
    if ((ctx.values.color || '').toLowerCase() === color.toLowerCase()) b.className += ' on';
    b.addEventListener('click', function (e) { e.stopPropagation(); commit({ color: color }); });
    return b;
  }

  function iconPicker(box, s, T) {
    var list = s.icons || ICONS, cur = ctx.values.icon || '';
    var row = mk('div', 'icrow'); box.appendChild(row);
    function add(val, name, html) {
      var b = mk('button', 'cic' + (cur === val ? ' on' : ''), html); b.type = 'button'; tip(b, name);
      b.addEventListener('click', function (e) { e.stopPropagation(); commit({ icon: val || null }); });
      row.appendChild(b);
    }
    add('', T.auto, 'A');
    list.forEach(function (x) { add(x[0], x[1], x[2]); });
    var emo = mk('input', 'emoin'); emo.maxLength = 8; emo.placeholder = T.emoji;
    if (cur.indexOf('e:') === 0) emo.value = cur.slice(2);
    emo.addEventListener('change', function () { var v = emo.value.trim(); commit({ icon: v ? 'e:' + v : null }); });
    emo.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    box.appendChild(emo);
  }

  function render(keepPos) {
    var s = ctx.settings, T = merge(DEFAULT_TEXT, s.text), tools = merge(DEFAULT_TOOLS, s.tools), v = ctx.values;
    bar.innerHTML = '';
    var first = true;
    function lab(text) { var l = mk('div', 'lab', esc(text)); bar.appendChild(l); return l; }

    if (tools.rename) {
      lab(T.rename);
      var ni = mk('input', 'namein'); ni.type = 'text'; ni.placeholder = T.renamePlaceholder; ni.value = v.name == null ? '' : v.name;
      ni.maxLength = s.nameMax || 60;
      ni.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      var done = false;
      function apply() { if (done) return; var val = ni.value.trim(); if (val === (v.name == null ? '' : v.name)) return; done = true; commit({ name: val || null }); }
      ni.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
      ni.addEventListener('blur', apply);
      bar.appendChild(ni);
    }

    if (tools.colors) {
      lab(T.color);
      (s.rows || []).forEach(function (rowDef) {
        if (rowDef.label) { var rl = mk('div', 'lab', esc(rowDef.label)); rl.style.marginTop = '4px'; rl.style.fontWeight = '600'; bar.appendChild(rl); }
        var row = mk('div', 'sws'); row.style.marginBottom = '3px'; bar.appendChild(row);
        rowDef.colors.forEach(function (c) { row.appendChild(swatch(c[0], c[1], s, T)); });
      });
      if (tools.noColor) {
        var nrow = bar.querySelector('.sws:last-of-type');
        var nb = mk('button', 'sw nonebtn'); nb.type = 'button'; nb.style.background = '#fff'; tip(nb, T.none);
        if (!v.color) nb.className += ' on';
        nb.addEventListener('click', function (e) { e.stopPropagation(); commit({ color: null }); });
        (nrow || bar).appendChild(nb);
      }
    }

    var custom = tools.custom ? loadCustom(s) : [];
    if (tools.colors && custom.length) {
      lab(T.yours);
      var r2 = mk('div', 'sws'); bar.appendChild(r2);
      custom.forEach(function (c) { r2.appendChild(swatch(c, T.yourColor, s, T)); });
    }

    /* the "More" row: any-color picker, then the optional status buttons, reset, edit details */
    var hasMore = (tools.colors && tools.custom) || tools.booked || tools.waiting || tools.reset || tools.details;
    var r3 = null, cpanel = null;
    if (hasMore) { lab(T.more); r3 = mk('div', 'sws'); bar.appendChild(r3); }

    if (tools.colors && tools.custom) {
      var plus = mk('button', 'sw plus', '<span>+</span>'); plus.type = 'button'; tip(plus, T.pick);
      cpanel = mk('div', 'cpanel');
      var crow = mk('div', 'crow');
      var cin = mk('input', 'cin'); cin.type = 'color';
      var chex = mk('input', 'chex'); chex.type = 'text'; chex.maxLength = 7;
      var cprev = mk('span', 'cprev');
      var pend = '#7dcaff';
      function cset(val) { if (!isHex(val)) return; pend = val.toLowerCase(); cin.value = pend; chex.value = pend; cprev.style.background = pend; }
      cset(isHex(v.color) ? v.color : '#7dcaff');
      cin.addEventListener('input', function () { cset(cin.value); });
      chex.addEventListener('input', function () { var x = chex.value.trim(); if (x && x[0] !== '#') x = '#' + x; if (isHex(x)) cset(x); });
      crow.appendChild(cin); crow.appendChild(chex); crow.appendChild(cprev);
      if (tools.eyedropper && window.EyeDropper) {
        var eye = mk('button', 'eye', esc(T.eyedropper)); eye.type = 'button';
        eye.addEventListener('click', function (e) { e.stopPropagation(); new window.EyeDropper().open().then(function (r) { cset(r.sRGBHex); }).catch(function () { }); });
        crow.appendChild(eye);
      }
      var csave = mk('button', 'csave', esc(T.save)); csave.type = 'button';
      csave.addEventListener('click', function (e) {
        e.stopPropagation();
        var c = pend, list = [c].concat(loadCustom(s).filter(function (x) { return x.toLowerCase() !== c.toLowerCase(); })).slice(0, s.maxCustom || 6);
        saveCustom(s, list);
        commit({ color: c });
      });
      cpanel.appendChild(crow); cpanel.appendChild(csave);
      plus.addEventListener('click', function (e) { e.stopPropagation(); cpanel.classList.toggle('open'); position(ctx.anchor); });
      r3.appendChild(plus);
    }

    if (tools.booked) {
      var okb = mk('button', 'sw tool ' + (v.booked ? 'okon' : 'okt0'), '✓'); okb.type = 'button';
      tip(okb, v.booked ? T.bookedOff : T.booked);
      okb.addEventListener('click', function (e) { e.stopPropagation(); var on = !v.booked; var p = { booked: on }; if (on && tools.waiting) p.waiting = false; commit(p); });
      r3.appendChild(okb);
    }
    if (tools.waiting) {
      var mb = mk('button', 'sw tool ' + (v.waiting ? 'mailon' : 'mail0'), MAIL); mb.type = 'button';
      tip(mb, v.waiting ? T.waitingOff : T.waiting);
      mb.addEventListener('click', function (e) { e.stopPropagation(); commit({ waiting: !v.waiting }); });
      r3.appendChild(mb);
    }
    if (tools.reset) {
      var rb = mk('button', 'sw tool', '↺'); rb.type = 'button'; tip(rb, T.reset);
      rb.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = {}; (s.resetKeys || ['color', 'icon']).forEach(function (k) { p[k] = null; });
        commit(p);
      });
      r3.appendChild(rb);
    }
    if (tools.details) {
      var eb = mk('button', 'sw tool', '✎'); eb.type = 'button'; tip(eb, T.details);
      eb.addEventListener('click', function (e) { e.stopPropagation(); var c = ctx; hide(); if (c.onDetails) c.onDetails(); });
      r3.appendChild(eb);
    }
    if (cpanel) bar.appendChild(cpanel);

    if (tools.icon) {
      lab(T.icon);
      var r4 = mk('div'); bar.appendChild(r4);
      iconPicker(r4, s, T);
    }

    bar.classList.add('show');
    position(ctx.anchor);
  }

  function ensureBar() {
    injectCss();
    if (bar) return;
    bar = mk('div', 'pycp'); bar.setAttribute('role', 'dialog');
    document.body.appendChild(bar);
    bar.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    bar.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
  }
  function listen() {
    if (listenersOn) return; listenersOn = true;
    document.addEventListener('mousedown', hide);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', function (e) { if (bar && e.target && bar.contains(e.target)) return; hide(); }, true);
    window.addEventListener('resize', hide);
  }

  window.PYColorPane = {
    version: '1.0',
    register: function (name, settings) { presets[name] = settings; },
    open: function (o) {
      var s = settingsFor(o.preset);
      ensureBar(); listen();
      ctx = { settings: s, anchor: o.anchor, values: merge({}, o.values), onChange: o.onChange || function () { }, onDetails: o.onDetails };
      render();
    },
    close: hide,
    /* helpers a page can use to draw the chosen icon and a readable text color */
    iconSvg: function (key, preset) {
      if (!key) return '';
      if (key.indexOf('e:') === 0) return '<span class="emo">' + esc(key.slice(2)) + '</span>';
      var list = (preset && presets[preset] && presets[preset].icons) || ICONS, i;
      for (i = 0; i < list.length; i++) if (list[i][0] === key) return list[i][2];
      return '';
    },
    ink: ink
  };
})();
