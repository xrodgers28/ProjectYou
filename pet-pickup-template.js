/* Pet pickup: MASTER component, v1.6 (Nov 29, 2026): Booked tick adds a green tick on Itinerary entries.
   v1.5: dog emoji flipped to face right.
   v1.4: untick a page and nothing from this setting shows there (not even the chips).
   v1.3: tick where it shows: Itinerary, Calendar or both.
   pp.itineraryEvents() gives timeline entries for an Itinerary page. Settings tab card has the two tick boxes.
   v1.2: also mounts in a Settings tab (mount(el,{full:true}))
   v1.1: drag chips + compact card
   v1.0: first version.
   A little dog emoji plus a pickup block and a drop-off block on a calendar's time grid,
   and a "Pet pickup" setting card (name, emoji, pickup date and time, drop-off date and time).
   Any calendar can switch it on. Each page keeps its own settings file.
   Usage:
     var pp = PYPetPickup.create({ prefix:'pypp-antigua-', name:'Zingo', emoji:'🐕',
        storage:{ load:function(){return obj||null}, save:function(obj){} }, onChange:function(){ redrawGrid(); } });
     pp.mount(document.getElementById('petbox'));            // compact calendar card with drag chips
     pp.mount(document.getElementById('petboxSettings'), {full:true});  // open version for a Settings tab
     // drag chips: payload {pypetpickup:'pickup'|'dropoff'}; on drop call pp.dropAt(kind, 'YYYY-MM-DD', 'HH:MM')
     pp.blocksForDay('2026-12-22', { minToY:function(min){...}, startMin:360 })  // array of elements for that day's column
*/
(function () {
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function t12(v) { if (!v) return ''; var p = v.split(':'), h = +p[0], s = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + p[1] + s; }
  function dlab(v) { if (!v) return ''; var p = v.split('-'); return MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
  function toMin(v) { var p = v.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* dog emojis face left; flip them so they face right */
  function face(e) { return e === '\ud83d\udc36' ? e : '<span style="display:inline-block;transform:scaleX(-1)">' + e + '</span>'; }
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent =
      '.pypp-card{margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid #e4e0d8;font-family:inherit}' +
      '.pypp-card h2{font-size:12px;margin:0 0 6px;color:#6b6b66;text-transform:uppercase;letter-spacing:.06em}' +
      '.pypp-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}' +
      '.pypp-switch{font-size:11px;font-weight:700;border:1px solid #e4e0d8;border-radius:999px;padding:2px 9px;background:#fff;cursor:pointer;font-family:inherit}' +
      '.pypp-switch.on{background:#fff4d6;border-color:#c9a227}' +
      '.pypp-card label{display:block;font-size:10px;color:#6b6b66;margin:6px 0 2px}' +
      '.pypp-card input{width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid #e4e0d8;border-radius:6px;font:12px inherit;font-family:inherit;background:#fff;color:inherit}' +
      '.pypp-two{display:grid;grid-template-columns:1fr;gap:4px}' +
      '.pypp-emo{display:flex;gap:4px;margin-top:2px}.pypp-emo button{font-size:16px;padding:1px 6px;border:1px solid #e4e0d8;border-radius:6px;background:#fff;cursor:pointer}' +
      '.pypp-emo button.on{border-color:#1f6f5c;background:#eaf4f0}' +
      '.pypp-sent{margin-top:8px;padding:6px 8px;background:#fff4d6;border-radius:6px;font-size:11px;line-height:1.35}' +
      '.pypp-full .pypp-two{grid-template-columns:1fr 1fr}.pypp-full input,.pypp-full label{font-size:13px}.pypp-chips{display:flex;flex-direction:column;gap:5px;margin:2px 0 6px}.pypp-chip{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#fff4d6;border:1px dashed #c9a227;border-radius:8px;font-size:12px;font-weight:600;color:#4a3a08;cursor:grab;user-select:none}.pypp-chip small{font-weight:400;color:#6b5a1a;margin-left:auto;font-size:10px}.pypp-det summary{font-size:11px;font-weight:700;color:#1f6f5c;cursor:pointer;margin-top:4px}' +
      '.pypp-card .pypp-tick{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:inherit;margin:4px 16px 4px 0;cursor:pointer}.pypp-card .pypp-tick input{width:auto;margin:0}.pypp-where{margin:2px 0 4px}' +
      '.pypp-block{position:absolute;right:3px;width:calc(52% - 3px);min-height:20px;background:#fff4d6;border:1px dashed #c9a227;border-radius:6px;padding:2px 5px;font-size:11px;line-height:1.3;color:#4a3a08;overflow:hidden;pointer-events:none;z-index:4;box-shadow:0 1px 2px rgba(0,0,0,.08)}';
    document.head.appendChild(s);
  }
  function create(cfg) {
    css();
    cfg = cfg || {};
    var st = { showCal: true, showItin: true, booked: false, name: cfg.name || 'Pet', emoji: cfg.emoji || '🐕', pickDate: '', pickTime: '', dropDate: '', dropTime: '' };
    try { var saved = cfg.storage && cfg.storage.load && cfg.storage.load(); if (saved) { for (var k in saved) st[k] = saved[k]; if (saved.on === false && saved.showCal === undefined) { st.showCal = false; st.showItin = false; } } } catch (e) { }
    var roots = [];
    function save() { try { cfg.storage && cfg.storage.save && cfg.storage.save(st); } catch (e) { } }
    function changed(src) {
      save(); paintSentence();
      roots.forEach(function (r) { if (r !== src) render(r); });
      try { cfg.onChange && cfg.onChange(st); } catch (e) { }
    }
    function sentence() {
      var a = st.pickDate && st.pickTime ? 'picked up ' + dlab(st.pickDate) + ' at ' + t12(st.pickTime) : '';
      var b = st.dropDate && st.dropTime ? 'dropped off ' + dlab(st.dropDate) + ' at ' + t12(st.dropTime) : '';
      if (!a && !b) return 'Add a date and time and ' + st.name + "'s pickup shows up where you tick it.";
      return st.name + ' is ' + (a && b ? a + ' and ' + b : a || b) + '.';
    }
    function paintSentence() { roots.forEach(function (r) { if (r.sentEl) r.sentEl.textContent = st.emoji + ' ' + sentence(); }); }
    /* mount(el)  = the compact calendar card (drag chips + edit fields folded away)
       mount(el, {full:true}) = the same setting laid out open, for a Settings tab (no chips) */
    function mount(el, opts) {
      var r = null;
      roots.forEach(function (x) { if (x.el === el) r = x; });
      if (!r) { r = { el: el, full: !!(opts && opts.full), sentEl: null }; roots.push(r); }
      render(r);
    }
    function render(r) {
      var el = r.el; el.innerHTML = '';
      if (!r.full && !st.showCal) { r.sentEl = null; return; } /* Calendar unticked: nothing at all on the calendar */
      var c = document.createElement('div'); c.className = 'pypp-card' + (r.full ? ' pypp-full' : '');
      var emos = ['🐕', '🐶', '🐩', '🦮'];
      var fields =
        '<label>Pet name</label><input data-k="name" value="' + esc(st.name) + '">' +
        '<label>Emoji</label><div class="pypp-emo">' + emos.map(function (e) { return '<button type="button" data-e="' + e + '"' + (e === st.emoji ? ' class="on"' : '') + '>' + e + '</button>'; }).join('') + '</div>' +
        '<label>Pickup</label><div class="pypp-two"><input type="date" data-k="pickDate" value="' + esc(st.pickDate) + '"><input type="time" data-k="pickTime" value="' + esc(st.pickTime) + '"></div>' +
        '<label>Drop-off</label><div class="pypp-two"><input type="date" data-k="dropDate" value="' + esc(st.dropDate) + '"><input type="time" data-k="dropTime" value="' + esc(st.dropTime) + '"></div>';
      var sw = '<button type="button" class="pypp-switch' + (st.showCal ? ' on' : '') + '" data-sw="1" title="Show on the calendar">' + (st.showCal ? 'On' : 'Off') + '</button>';
      var where = '<div class="pypp-where"><label class="pypp-tick"><input type="checkbox" data-k="showItin"' + (st.showItin ? ' checked' : '') + '> Itinerary</label><label class="pypp-tick"><input type="checkbox" data-k="showCal"' + (st.showCal ? ' checked' : '') + '> Calendar</label></div>' +
        '<div class="pypp-where"><label class="pypp-tick"><input type="checkbox" data-k="booked"' + (st.booked ? ' checked' : '') + '> Booked (adds a green tick on the Itinerary)</label></div>';
      c.innerHTML = r.full
        ? '<div class="pypp-head"><span style="font-size:.9rem;font-weight:600">Show ' + esc(st.name) + "'s pickup on" + '</span></div>' + where + '<div class="pypp-sent"></div><div class="pypp-fields">' + fields + '</div>'
        : '<div class="pypp-head"><h2 style="margin:0">Pet pickup</h2>' + sw + '</div>' +
          '<div class="pypp-chips"><div class="pypp-chip" draggable="true" data-drag="pickup">' + face(st.emoji) + ' ' + esc(st.name) + ' pickup<small>drag onto a day</small></div><div class="pypp-chip" draggable="true" data-drag="dropoff">' + face(st.emoji) + ' ' + esc(st.name) + ' drop-off<small>drag onto a day</small></div></div>' +
          '<div class="pypp-sent"></div><details class="pypp-det"><summary>Edit name, emoji, dates and times</summary>' + fields + '</details>';
      r.sentEl = c.querySelector('.pypp-sent'); paintSentence();
      c.addEventListener('dragstart', function (e) {
        var d = e.target.closest && e.target.closest('[data-drag]'); if (!d) return;
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('text/plain', JSON.stringify({ pypetpickup: d.getAttribute('data-drag') }));
      });
      c.addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'); if (!k) return; st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; changed(r); });
      c.addEventListener('click', function (e) {
        var t = e.target;
        if (t.getAttribute('data-sw')) { st.showCal = !st.showCal; t.textContent = st.showCal ? 'On' : 'Off'; t.classList.toggle('on', st.showCal); changed(r); }
        var em = t.getAttribute('data-e');
        if (em) { st.emoji = em; [].forEach.call(c.querySelectorAll('.pypp-emo button'), function (b) { b.classList.toggle('on', b.getAttribute('data-e') === em); }); changed(r); }
      });
      el.appendChild(c);
    }
    function dropAt(kind, date, time) {
      if (kind === 'pickup') { st.pickDate = date; st.pickTime = time; } else { st.dropDate = date; st.dropTime = time; }
      st.showCal = true;
      changed(null);
    }
    function block(label, time, o) {
      var m = toMin(time), top = o.minToY(Math.max(m, o.startMin));
      var b = document.createElement('div'); b.className = 'pypp-block';
      b.style.top = top + 'px';
      b.innerHTML = face(st.emoji) + ' <b>' + esc(label) + '</b> ' + t12(time);
      b.title = st.name + ' ' + label.toLowerCase() + ' ' + t12(time);
      return b;
    }
    function blocksForDay(d, o) {
      var out = []; if (!st.showCal) return out;
      if (st.pickDate === d && st.pickTime) out.push(block(st.name + ' pickup', st.pickTime, o));
      if (st.dropDate === d && st.dropTime) out.push(block(st.name + ' drop-off', st.dropTime, o));
      return out;
    }
    function tzOff(ms, tz) {
      var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = x.value; });
      return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - ms;
    }
    function wallIso(d, t, tz) { var p = d.split('-'), q = t.split(':'), g = Date.UTC(+p[0], +p[1] - 1, +p[2], +q[0], +q[1]); return new Date(g - tzOff(g, tz)).toISOString(); }
    /* timeline entries for an Itinerary page; times are read as clock times in cfg.tz (home time zone) */
    function itineraryEvents() {
      var out = [], tz = cfg.tz || 'America/New_York'; if (!st.showItin) return out;
      if (st.pickDate && st.pickTime) out.push({ id: 'pet-pickup', kind: 'pet', emoji: st.emoji, tz: tz, dir: 'Pickup', title: st.name + ' picked up', start: wallIso(st.pickDate, st.pickTime, tz), end: null, loc: '', booked: !!st.booked });
      if (st.dropDate && st.dropTime) out.push({ id: 'pet-dropoff', kind: 'pet', emoji: st.emoji, tz: tz, dir: 'Drop-off', title: st.name + ' dropped off', start: wallIso(st.dropDate, st.dropTime, tz), end: null, loc: '', booked: !!st.booked });
      return out;
    }
    return { state: st, itineraryEvents: itineraryEvents, mount: mount, dropAt: dropAt, blocksForDay: blocksForDay, sentence: sentence,
      setState: function (n) { for (var k in n) st[k] = n[k]; roots.forEach(render); if (cfg.onChange) cfg.onChange(st); } };
  }
  window.PYPetPickup = { create: create, version: '1.6' };
})();
