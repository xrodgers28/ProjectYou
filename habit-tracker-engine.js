/* Daily Habit Tracker ENGINE v1.0 (Oct 3, 2026)
   The one place that knows about habits. Designs only draw what this hands them.

   READ-ONLY on habit data: it reads the sorted habit list and settings, and today's ticks
   (todos). The ONLY thing it writes is comments (PYHT.comments.add).
   Day: the 2am-to-2am Eastern day from py-day.js (PY.today()). No date helper here.
   Needs on the page, before this file: supabase-js, py-day.js, py-icons.js (row icons),
   habit-tracker-art.js (board art), habit-tracker-designs.js (the design registry).

   A design is a small plug-in: PYHT.register({id, name, render(state, size, PYHT) -> html string}).
   size is 'card' (cue card page) or 'phone' (one-tap iPhone view).
   v1.9 (Dec 25, 2026): a habit in CAL_HABITS (Mission 193) is also done when the day's calendar has time on it (qs_log rows from the calendar).
   v1.8 (Oct 15, 2026): the Wheel and both Stack Rings also draw snoozed habits (greyed, Zzz); counts still leave them out. v1.7 (Oct 14, 2026): every design except the Habit Bandit Remote is drawn without snoozed habits (E.withoutSnoozed). v1.6 (Oct 13, 2026): snooze. getState marks h.snz, snoozed habits leave the counts, E.setSnooze and E.reflectSnooze added. v1.5 (Oct 9, 2026): E.icon(h, true) prefers a camera-free small picture (ICONS[icon_key + '_sm']) when one exists; only Train platform has one today. Used by Stack Rings and the Two-Ring Wheel inner ring. v1.4 (Oct 6, 2026): E.art(h, true) prefers the latest Stack Builder icon (worksheet_rows.icon through wsicons-v2.js). v1.3 (Oct 5, 2026): four levels. core, secondary, bonus, weekly. Bonus counts like secondary. Weekly habits are NOT in state.habits (so no design counts them in today's lights); they are in state.weekly, done if ticked any day this week (Monday to Sunday, 2am days), counts.wt and counts.wd.
   state.habits[i] = {lvl, n, ic, sec, core(1/0), st(stack index), stack, pos, done, art, color, pastel, bg, secName}. */
(function () {
  var TZ = 'America/New_York';
  var E = window.PYHT = { version: '1.4', SIZES: { card: 330, phone: 262 }, _designs: {} };
  var sb = null, userId = null, cfg = [], set = {}, ready = null;

  /* Match names between the sorted list and the daily habits: ignore emoji, case, curly quotes. */
  function norm(s) {
    return String(s == null ? '' : s).replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}\s'()&,.-]/gu, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  E.norm = norm;
  /* v1.9: habits filled in by calendar blocks. Everything else is done only when ticked. */
  var CAL_HABITS = ['mission 193'];

  E.init = function (client, uid) {
    sb = client; userId = uid || null;
    var wsLoad = new Promise(function (ok) {
      if (window.WSV2) return ok();
      var s = document.createElement('script'); s.src = 'wsicons-v2.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s);
    });
    ready = Promise.all([wsLoad,
      sb.from('habit_tracker_config').select('*').eq('enabled', true).order('stack_idx').order('stack_pos'),
      sb.from('habit_tracker_settings').select('*'),
      sb.from('worksheet_rows').select('habit,icon').not('icon', 'is', null)
    ]).then(function (r0) {
      var r = r0.slice(1);
      /* v1.4: the latest icon picks live on the worksheet rows (set in Stack Builder). Not fatal if unreadable. */
      E.wsIcons = {};
      ((r[2] && r[2].data) || []).forEach(function (w) { if (w.icon) E.wsIcons[norm(w.habit)] = w.icon; });
      if (r[0].error) throw r[0].error;
      if (r[1].error) throw r[1].error;
      var rows = r[0].data || [];
      var mine = userId ? rows.filter(function (x) { return x.user_id === userId; }) : [];
      cfg = mine.length ? mine : rows.filter(function (x) { return x.user_id == null; });
      set = {};
      (r[1].data || []).filter(function (x) { return x.user_id == null; }).forEach(function (x) { set[x.key] = x.value; });
      (r[1].data || []).filter(function (x) { return userId && x.user_id === userId; }).forEach(function (x) { set[x.key] = x.value; });
      return true;
    });
    return ready;
  };

  E.setting = function (k, d) { return k in set ? set[k] : d; };
  /* The chosen design for this user. Stored value only, no picker screen yet. */
  E.chosenDesign = function () { return E.setting('chosen_design', 'grid'); };
  E.refreshSeconds = function () { return Math.max(15, +E.setting('refresh_seconds', 60) || 60); };

  /* mode: 'live' (real ticks) | 'start' | 'mid' | 'done'  (the last three are samples, never saved) */
  E.getState = function (mode) {
    mode = mode || 'live';
    return ready.then(function () {
      var day = (window.PY && window.PY.today) ? window.PY.today() : null;
      var dow0 = day ? new Date(day + 'T12:00:00Z').getUTCDay() : 1;
      var weekStart = day ? new Date(new Date(day + 'T12:00:00Z').getTime() - ((dow0 + 6) % 7) * 86400000).toISOString().slice(0, 10) : day;
      var q = mode === 'live'
        ? sb.from('todos').select('task,done,skipped,for_date').eq('is_habit', true).gte('for_date', weekStart).lte('for_date', day)
        : Promise.resolve({ data: [] });
      var calQ = mode === 'live'
        ? sb.from('qs_log').select('tracker,minutes').eq('date', day).eq('source', 'calendar').is('retired_at', null)
        : Promise.resolve({ data: [] });
      return Promise.all([q, calQ]).then(function (both) {
        var r = both[0], cal = both[1];
        if (r.error) throw r.error;
        var doneSet = {}, weekSet = {}, snzSet = {};
        /* not fatal if unreadable: the ticks still draw */
        ((cal && cal.data) || []).forEach(function (x) { var k = norm(x.tracker); if (x.minutes > 0 && CAL_HABITS.indexOf(k) >= 0) doneSet[k] = 1; });
        (r.data || []).forEach(function (t) {
          if (t.done && !t.skipped) { var k = norm(t.task); weekSet[k] = t.for_date; if (t.for_date === day) doneSet[k] = 1; }
          /* v1.6 snooze: a habit row skipped today and not done is a snoozed habit. */
          if (t.skipped && !t.done && t.for_date === day) snzSet[norm(t.task)] = 1;
        });
        var mid = (set.sample_mid || []).map(norm), secs = set.sections || {};
        /* Weekday-only stacks: Train (stack 1) is hidden on Saturdays and Sundays (the 2am-to-2am day). */
        var dow = day ? new Date(day + 'T12:00:00Z').getUTCDay() : -1;
        var weekend = dow === 0 || dow === 6;
        var H = cfg.filter(function (c) { return c.level !== 'weekly' && !(weekend && c.stack_idx === 1); }).map(function (c) {
          var d;
          if (mode === 'done') d = true;
          else if (mode === 'start') d = false;
          else if (mode === 'mid') d = mid.indexOf(norm(c.habit)) >= 0;
          else d = (c.db_names || []).some(function (n) { return doneSet[norm(n)]; });
          var sc = secs[c.sec] || {};
          var snz = mode === 'live' && !d && (c.db_names && c.db_names.length ? c.db_names : [c.habit]).some(function (n) { return snzSet[norm(n)]; });
          return {
            snz: snz,
            n: c.habit, lvl: c.level, ic: c.icon_key, sec: c.sec, core: c.level === 'core' ? 1 : 0,
            st: c.stack_idx, stack: c.stack, pos: c.stack_pos, done: d,
            art: { kind: c.art_kind, key: c.art_key, color: c.art_color, color2: c.art_color2 },
            color: sc.color, pastel: sc.pastel, bg: sc.bg, secName: sc.name
          };
        });
        var W = cfg.filter(function (c) { return c.level === 'weekly'; }).map(function (c) {
          var nm = (c.db_names && c.db_names.length ? c.db_names : [c.habit]).map(norm), d = false, on = null;
          if (mode === 'done') d = true;
          else if (mode === 'live') nm.forEach(function (k) { if (weekSet[k]) { d = true; on = weekSet[k]; } });
          var sc = secs[c.sec] || {};
          return {
            n: c.habit, lvl: 'weekly', ic: c.icon_key, sec: c.sec, core: 0, st: c.stack_idx, stack: c.stack, pos: c.stack_pos,
            done: d, doneOn: on, doneToday: mode === 'done' || (mode === 'live' && nm.some(function (k) { return doneSet[k]; })),
            art: { kind: c.art_kind, key: c.art_key, color: c.art_color, color2: c.art_color2 },
            color: sc.color, pastel: sc.pastel, bg: sc.bg, secName: sc.name
          };
        });
        return build(H, mode, day, W);
      });
    });
  };

  function build(H, mode, day, W) {
    W = W || [];
    var c = { ct: 0, cd: 0, st: 0, sd: 0 };
    H.forEach(function (h) {
      if (h.snz) return; /* snoozed habits leave today's count */
      if (h.core) { c.ct++; if (h.done) c.cd++; } else { c.st++; if (h.done) c.sd++; }
    });
    function byCore(a) { return a.slice().sort(function (x, y) { return y.core - x.core; }); }
    var open = byCore(H.filter(function (h) { return !h.done && !h.snz; }));
    var done = byCore(H.filter(function (h) { return h.done; }));
    var names = set.stack_names || [], longs = set.stack_long_names || names;
    var stacks = names.map(function (nm, i) {
      var l = H.filter(function (h) { return h.st === i; });
      return { idx: i, name: nm, long: longs[i] || nm, habits: l, total: l.filter(function (h) { return !h.snz; }).length, snoozed: l.filter(function (h) { return h.snz; }).length,
        done: l.filter(function (h) { return h.done; }).length };
    }).filter(function (s) { return s.habits.length > 0; });
    var next = null;
    open.forEach(function (h) { if (!next && h.core) next = h; });
    return {
      mode: mode, day: day, habits: H, weekly: W, counts: Object.assign(c, { wt: W.length, wd: W.filter(function (x) { return x.done; }).length }),
      total: H.length, doneCount: done.length, left: open.length,
      open: open, done: done, next: next, stacks: stacks,
      sections: set.sections || {}, loadedAt: new Date()
    };
  }

  /* Art for a habit: {type:'img', src} for board and row art; {type:'svg', svg, color, color2} for cue card art. */
  /* latest = true (Remote Lights only so far): use the newest picked icon from Stack Builder when there is one. */
  var ALIAS = { 'inspiration wall': 'sparkboard', 'the wall': 'sparkboard' };
  E.art = function (h, latest) {
    if (latest && window.WSV2 && E.wsIcons) {
      var k = E.wsIcons[norm(h.n)] || E.wsIcons[ALIAS[norm(h.n)]];
      if (k && window.WSV2[k]) return { type: 'img', src: window.WSV2[k] };
    }
    var A = window.PYHT_ART || {}, a = h.art || {};
    if (a.kind === 'card' && A.ICB && A.ICB[a.key]) return { type: 'svg', svg: A.ICB[a.key], color: a.color, color2: a.color2 };
    if (a.kind === 'board' && A.BIMG && A.BIMG[a.key]) return { type: 'img', src: A.BIMG[a.key] };
    var I = window.ICONS || {};
    return { type: 'img', src: I[a.key] || I[h.ic] || '' };
  };
  /* The simple row icon (used by the flat designs). */
  E.icon = function (h, small) { var I = window.ICONS || {}; return (small && I[h.ic + '_sm']) || I[h.ic] || ''; };

  /* Design registry: the list lives in habit-tracker-designs.js, one line per design. */
  E.register = function (d) { E._designs[d.id] = d; };
  E.registry = function () { return window.PYHT_REGISTRY || []; };
  E.loadDesigns = function () {
    return Promise.all(E.registry().filter(function (r) { return r.file; }).map(function (r) {
      return new Promise(function (ok) {
        var s = document.createElement('script');
        s.src = r.file; s.onload = ok; s.onerror = function () { r.failed = true; ok(); };
        document.head.appendChild(s);
      });
    }));
  };
  E.has = function (id) { return !!E._designs[id]; };
  /* v1.7 (Oct 14, 2026): snoozing on the Habit Bandit Remote shows on every tracker. Only the Remote draws snoozed habits (as blue Zzz keys);
     every other design is handed the day without them, so they leave its rings, piles, tubes, counts and the To go number, as already decided. */
  E.withoutSnoozed = function (state) {
    if (!state || !state.habits || !state.habits.some(function (h) { return h.snz; })) return state;
    var s2 = build(state.habits.filter(function (h) { return !h.snz; }), state.mode, state.day, state.weekly);
    s2.loadedAt = state.loadedAt; s2.snoozedCount = state.habits.filter(function (h) { return h.snz; }).length;
    return s2;
  };
  E.render = function (state, id, size) {
    var d = E._designs[id];
    if (!d) return '';
    try { return d.render(({ remote: 1, wheel: 1, rings: 1, 'rings-badges': 1 })[id] ? state : E.withoutSnoozed(state), size, E); }
    catch (e) { return '<div style="padding:12px;color:#c0453b;font:12px Arial">This design could not draw: ' + E.esc(e.message) + '</div>'; }
  };
  E.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };

  /* One quiet refresh on a timer. fn() should call getState and redraw. Returns a stop function. */
  E.every = function (fn) { var t = setInterval(fn, E.refreshSeconds() * 1000); return function () { clearInterval(t); }; };


  /* Tap to complete (v1.1, Oct 4, 2026). Marks a habit done or open on TODAY's row(s) in Today's Tasks, the same rows the trackers read.
     It only changes the done flag (and its time stamps). If today has no row for the habit it creates one, as Scott chose.
     It never edits minutes or counts. Sample modes (start, mid, done) are never saved. */
  E.reflect = function (state, name, done) {
    state.habits.forEach(function (h) { if (h.n === name) h.done = !!done; });
    (state.weekly || []).forEach(function (h) { if (h.n === name) { h.done = !!done; h.doneToday = !!done; h.doneOn = done ? state.day : null; } });
    var s2 = build(state.habits, state.mode, state.day, state.weekly);
    s2.loadedAt = state.loadedAt;
    return s2;
  };
  E.setDone = function (name, done) {
    return ready.then(function () {
      var c = cfg.filter(function (x) { return x.habit === name; })[0];
      if (!c) throw new Error('Habit not found: ' + name);
      var day = (window.PY && window.PY.today) ? window.PY.today() : null;
      if (!day) throw new Error('Could not work out today');
      var names = (c.db_names && c.db_names.length ? c.db_names : [c.habit]).map(norm);
      return sb.from('todos').select('id,task,done,skipped,actual_minutes').eq('is_habit', true).eq('for_date', day).then(function (r) {
        if (r.error) throw r.error;
        var rows = (r.data || []).filter(function (t) { return names.indexOf(norm(t.task)) >= 0; });
        var now = new Date().toISOString();
        /* Oct 9 2026 (Scott's answer 5): a cue card ticked by hand asks for the minutes first. Cancel throws, and the page puts the tick back. */
        var cueN = null;
        (c.db_names && c.db_names.length ? c.db_names : [c.habit]).forEach(function (n) { if (!cueN && window.CueVisits && CueVisits.isCueHabit(n)) cueN = n; });
        var needAsk = !!(done && cueN && (!rows.length || rows.some(function (t) { return !t.done || t.skipped; })));
        var cur = rows.reduce(function (a, t) { return Math.max(a, +t.actual_minutes || 0); }, 0);
        var askP = needAsk ? CueVisits.handTick({ sb: sb, habit: cueN, title: cueN, currentMinutes: cur }) : Promise.resolve(undefined);
        return askP.then(function (ht) {
        if (needAsk && !ht) { var ce = new Error('Not ticked: no minutes typed'); ce.cvCancelled = true; throw ce; }
        var extra = (needAsk && ht) ? { actual_minutes: ht.minutes } : {};
        if (done) {
          var open = rows.filter(function (t) { return !t.done || t.skipped; });
          if (!rows.length) {
            var sc = (set.sections || {})[c.sec] || {};
            return sb.from('todos').insert(Object.assign({
              section: 'Core To-Dos', subsection: 'HABIT BANDIT', category: 'HABIT BANDIT', task: (c.db_names && c.db_names[0]) || c.habit,
              is_habit: true, for_date: day, bucket: 'today', status: 'todo', done: true, skipped: false, done_at: now, completed_at: now,
              qs_group: sc.name || null
            }, extra)).then(function (x) { if (x.error) throw x.error; return 'created'; });
          }
          if (!open.length) return 'already';
          return sb.from('todos').update(Object.assign({ done: true, skipped: false, done_at: now, completed_at: now }, extra))
            .in('id', open.map(function (t) { return t.id; })).then(function (x) { if (x.error) throw x.error; return 'done'; });
        }
        var ticked = rows.filter(function (t) { return t.done; });
        if (!ticked.length) return 'already';
        if (cueN) { try { CueVisits.clearHand({ sb: sb, habit: cueN }); } catch (e) {} }
        return sb.from('todos').update({ done: false, done_at: null })
          .in('id', ticked.map(function (t) { return t.id; })).then(function (x) { if (x.error) throw x.error; return 'undone'; });
        });
      });
    });
  };

  /* Snooze (v1.6, Oct 13, 2026). A snoozed habit is today's row marked skipped and not done, the same flag Today's Tasks already uses.
     It leaves today's count and the day's streak is safe (habit_history keeps the skipped flag). The reason goes in the row's note. Sample modes are never saved. */
  E.reflectSnooze = function (state, name, on) {
    state.habits.forEach(function (h) { if (h.n === name) { h.snz = !!on; if (on) h.done = false; } });
    var s2 = build(state.habits, state.mode, state.day, state.weekly);
    s2.loadedAt = state.loadedAt;
    return s2;
  };
  /* v1.7 (Oct 18, 2026): E.saveOrder saves a drag on the Habit Bandit Remote. plans = [{idx, names:[habit names in their new order]}]. Writes stack_idx / stack_pos / stack on habit_tracker_config, the same list Stack Builder uses, so the new order shows on every later day. Habits hidden today (weekly, weekend Train) keep their place. */
  E.saveOrder = function (plans, movedName) {
    return ready.then(function () {
      var stackName = {}; cfg.forEach(function (c) { stackName[c.stack_idx] = c.stack; });
      var old = {}, ups = [];
      plans.forEach(function (p) {
        var inNew = {}; p.names.forEach(function (n) { inNew[n] = 1; });
        var L = cfg.filter(function (c) { return c.stack_idx === p.idx; }).sort(function (a, b) { return (a.stack_pos - b.stack_pos) || (a.id - b.id); });
        var anchor = {}, pend = [];
        L.forEach(function (c) { if (c.habit === movedName) return; if (inNew[c.habit]) { pend.forEach(function (h) { anchor[h.habit] = c.habit; }); pend = []; } else pend.push(c); });
        var hidden = L.filter(function (c) { return c.habit !== movedName && !inNew[c.habit]; });
        var out = [];
        p.names.forEach(function (n) {
          hidden.filter(function (h) { return anchor[h.habit] === n; }).forEach(function (h) { out.push(h.habit); });
          out.push(n);
        });
        hidden.filter(function (h) { return !anchor[h.habit]; }).forEach(function (h) { out.push(h.habit); });
        out.forEach(function (n, i) {
          var c = cfg.filter(function (x) { return x.habit === n; })[0]; if (!c) return;
          if (c.stack_idx !== p.idx || c.stack_pos !== i + 1) {
            if (!old[c.id]) old[c.id] = { stack_idx: c.stack_idx, stack_pos: c.stack_pos, stack: c.stack };
            c.stack_idx = p.idx; c.stack_pos = i + 1; c.stack = stackName[p.idx]; ups.push(c);
          }
        });
      });
      function revert() { ups.forEach(function (c) { var o = old[c.id]; if (o) { c.stack_idx = o.stack_idx; c.stack_pos = o.stack_pos; c.stack = o.stack; } }); }
      if (!ups.length) return 0;
      return Promise.all(ups.map(function (c) {
        return sb.from('habit_tracker_config').update({ stack_idx: c.stack_idx, stack_pos: c.stack_pos, stack: c.stack }).eq('id', c.id).then(function (r) { if (r.error) throw r.error; });
      })).then(function () { return ups.length; }, function (e) { revert(); throw e; });
    });
  };
  E.setSnooze = function (name, on, reason) {
    return ready.then(function () {
      var c = cfg.filter(function (x) { return x.habit === name; })[0];
      if (!c) throw new Error('Habit not found: ' + name);
      var day = (window.PY && window.PY.today) ? window.PY.today() : null;
      if (!day) throw new Error('Could not work out today');
      var all = (c.db_names && c.db_names.length ? c.db_names : [c.habit]), names = all.map(norm);
      return sb.from('todos').select('id,task,done,skipped').eq('is_habit', true).eq('for_date', day).then(function (r) {
        if (r.error) throw r.error;
        var rows = (r.data || []).filter(function (t) { return names.indexOf(norm(t.task)) >= 0; });
        var now = new Date().toISOString();
        if (on) {
          var note = 'Snoozed: ' + (reason || 'no reason given');
          var open = rows.filter(function (t) { return !t.done; });
          if (!rows.length) {
            var sc = (set.sections || {})[c.sec] || {};
            return sb.from('todos').insert({ section: 'Core To-Dos', subsection: 'HABIT BANDIT', category: 'HABIT BANDIT', task: all[0],
              is_habit: true, for_date: day, bucket: 'today', status: 'todo', done: false, skipped: true, skipped_at: now, staging_note: note,
              qs_group: sc.name || null }).then(function (x) { if (x.error) throw x.error; return 'created'; });
          }
          if (!open.length) return 'already';
          return sb.from('todos').update({ skipped: true, skipped_at: now, done: false, done_at: null, staging_note: note })
            .in('id', open.map(function (t) { return t.id; })).then(function (x) { if (x.error) throw x.error; return 'snoozed'; });
        }
        var sk = rows.filter(function (t) { return t.skipped; });
        if (!sk.length) return 'already';
        return sb.from('todos').update({ skipped: false, skipped_at: null, staging_note: null })
          .in('id', sk.map(function (t) { return t.id; })).then(function (x) { if (x.error) throw x.error; return 'woke'; });
      });
    });
  };

  /* Eastern time, zone named: "Oct 3, 2026 · 1:42pm EDT" */
  E.fmtET = function (ts) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).formatToParts(new Date(ts))
      .forEach(function (x) { p[x.type] = x.value; });
    return p.month + ' ' + p.day + ', ' + p.year + ' · ' + p.hour + ':' + p.minute +
      String(p.dayPeriod || '').toLowerCase() + ' ' + p.timeZoneName;
  };
  E.fmtDay = function (ymd) {
    if (!ymd) return '';
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = ymd.split('-');
    return m[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  };

  /* Comments, plus tap to complete above: the only things the trackers write. */
  E.comments = {
    list: function (id) {
      return sb.from('habit_tracker_comments').select('id,design_id,body,created_at')
        .eq('design_id', id).order('created_at', { ascending: false }).then(function (r) {
          if (r.error) throw r.error; return r.data || [];
        });
    },
    all: function () {
      return sb.from('habit_tracker_comments').select('id,design_id,body,created_at')
        .order('created_at', { ascending: true }).then(function (r) {
          if (r.error) throw r.error; return r.data || [];
        });
    },
    add: function (id, body) {
      return sb.from('habit_tracker_comments').insert({ design_id: id, body: body, user_id: userId })
        .select('id,design_id,body,created_at').then(function (r) {
          if (r.error) throw r.error; return r.data && r.data[0];
        });
    }
  };
})();
