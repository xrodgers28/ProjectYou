/* Photo Selector, reusable template v1.2 (Nov 29, 2026).
   v1.2: optional "share" setting so a page can also save swapped pictures for everyone (see below), and PS.setShared(id,url) to show a picture that arrived from someone else.
   v1.1: the search button (Open Google Images) now works when the page sits inside a tab or frame:
   it opens the search itself, and if the browser blocks that, it asks the outer page to open it ({t:"open",url,label}).
   One tap on any picture opens a pop-up: pick a photo already on the page, or copy one from the web and paste it,
   or choose a saved file; then zoom and drag it into the frame. Pictures are shrunk and saved on this device.
   This file holds ALL the look and function. It holds no place names, activity names or storage-key names:
   everything that changes per place lives in a small settings file (see PhotoSelector.create below).

   Use:  var PS = PhotoSelector.create(window.MY_SETTINGS);
         PS.html(id, src, editable)  -> picture markup that honours the saved crop (call PS.fit() after inserting it)
         PS.open({id, name, query, defaultSrc, fallbackHtml, suggest:[]})  -> opens the pop-up
         PS.onChange = function(id){ ...re-draw the list... }
         PS.imgs / PS.crops          -> saved pictures and crops, by id (shared objects, safe to read)
         PS.resetAll(ids?) / PS.undoReset() / PS.count()

   Settings (all optional except storagePrefix):
     storagePrefix  text put in front of every saved key, so two places never share saved pictures
     aspect         frame shape as width divided by height (1.5 = wide, 1 = square). Must match the shape shown in the list.
     maxPixels, quality   how big and how sharp a saved picture is (800, 0.8)
     searchUrl      web address for the search button, with {q} where the search words go
     library        list of {f, l, c} (file, label, credit) or a function returning one; shown as a strip of choices
     texts          any of the wordings below, to change what the pop-up says
     share          optional {save(id,url) -> Promise, remove(id)}: also save each swapped picture for everyone.
                    If a save fails, the picture is shrunk and tried twice more before saying it stayed on this device.
*/
(function (g) {
  "use strict";
  var uid = 0;
  var DEF = {
    storagePrefix: "ps-",
    aspect: 1.5,
    maxPixels: 800,
    quality: 0.8,
    zoomMax: 4,
    searchUrl: "https://www.google.com/search?tbm=isch&q={q}",
    library: [],
    texts: {
      title: "Swap or adjust the picture",
      close: "Close",
      libraryLabel: "Or pick a photo already on this page",
      zoom: "Zoom",
      moveHint: "Drag the picture to move it, or click it and use the arrow keys. What you see in the frame is what shows in the list.",
      resetCrop: "Reset crop",
      oldPicturesNote: "",
      openBtn: "Open Google Images",
      openNote: "It opens in a new tab. Find a picture you like, then press and hold it (or right-click it) and choose Copy image. On a phone you can choose Save image instead.",
      pasteIntro: "Come back here and paste it, or choose a saved picture:",
      choose: "Choose a saved picture",
      pastePlaceholder: "Paste here: press Ctrl+V (Cmd+V on a Mac), or on a phone tap and hold, then Paste",
      revert: "Back to the original picture",
      why: "Why not one tap? This page is not allowed to pull pictures straight from Google, so it takes a copy and a paste. Your pictures stay on this device.",
      frameLabel: "Picture frame. Drag to move the picture, or use the arrow keys.",
      working: "Working on it...",
      notPicture: "That was not a picture file.",
      cantRead: "Could not read that file.",
      cantOpen: "This browser could not open that picture. Try a JPEG or PNG.",
      cantShrink: "Could not shrink that picture.",
      saved: "Done. The picture is swapped in and saved on this device.",
      notSaved: "Swapped in, but this browser would not save it, so it will go back when you reload.",
      reverted: "Back to the original.",
      sharing: "Saving for everyone...",
      shared: "Done. The picture is swapped in and saved for everyone on this trip.",
      shareFail: "Swapped in on this device, but it could not be saved for everyone. Try a smaller picture.",
      pasteText: "That was text, not a picture. On Google Images, press and hold the picture, choose Copy image, then paste again."
    }
  };

  var CSS = [
    ".ps-cw{position:relative;display:block;width:100%;overflow:hidden;background:var(--pick,#e8f0f9)}",
    ".ps-cw img.ps-cimg{position:absolute;left:0;top:0;max-width:none;border-radius:0;aspect-ratio:auto;object-fit:fill;user-select:none;-webkit-user-drag:none;pointer-events:none}",
    ".ps-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,16,24,.55)}",
    ".ps-ov[hidden]{display:none}",
    ".ps-dlg{width:100%;max-width:460px;max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--ink,#1a2330);border:1px solid var(--line,#dde3ea);border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(10,16,24,.35);font:15px/1.35 var(--font-body,system-ui,-apple-system,'Segoe UI',sans-serif)}",
    ".ps-dlg button{font:inherit;font-weight:600;border-radius:8px;padding:5px 12px;cursor:pointer;border:1px solid var(--line,#dde3ea);background:var(--surface,#fff);color:var(--ink,#1a2330)}",
    ".ps-dh{display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:var(--font-display,inherit);font-size:1.15rem}",
    ".ps-name{margin:2px 0 8px;color:var(--muted,#566273);font-size:.9rem}",
    ".ps-prev{width:260px;max-width:100%;margin:0 auto 10px}",
    ".ps-prev .ps-cw,.ps-prev svg{border-radius:10px}",
    ".ps-prev svg{display:block;width:100%;height:auto}",
    ".ps-prev .ps-cw.ps-edit{cursor:grab;touch-action:none}",
    ".ps-prev .ps-cw.ps-grabbing{cursor:grabbing}",
    ".ps-prev .ps-cw:focus-visible{outline:3px solid var(--accent,#1f4e79);outline-offset:2px}",
    ".ps-gal{margin:10px 0 0}",
    ".ps-gal b{display:block;font-size:12px;font-weight:600;margin:0 0 6px}",
    ".ps-strip{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}",
    ".ps-strip button.ps-tile{flex:none;width:92px;padding:0;border:1px solid var(--line,#ddd);border-radius:7px;background:none;cursor:pointer;overflow:hidden;text-align:left}",
    ".ps-tile img{width:100%;height:62px;object-fit:cover;display:block}",
    ".ps-tile span{display:block;font-size:10px;line-height:1.2;padding:3px 4px}",
    ".ps-cropbox{margin:10px 0 12px;padding:8px 12px;border:1px solid var(--line,#dde3ea);border-radius:10px;background:var(--bg,#f4f6f8)}",
    ".ps-cropbox[hidden]{display:none}",
    ".ps-cropbox label{display:flex;justify-content:space-between;font-weight:600;font-size:.92rem}",
    ".ps-cropbox input[type=range]{width:100%;margin:6px 0 2px;accent-color:var(--accent,#1f4e79)}",
    ".ps-crow{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:4px}",
    ".ps-dnote{display:block;color:var(--muted,#566273);font-size:.84rem;margin-top:4px}",
    ".ps-steps{margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:10px}",
    "a.ps-go{display:inline-block;padding:7px 14px;border-radius:8px;background:var(--accent,#1f4e79);color:var(--accent-ink,#fff);font-weight:700;text-decoration:none}",
    ".ps-dact{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}",
    "label.ps-filebtn{display:inline-block;padding:5px 12px;border-radius:8px;border:1px solid var(--line,#dde3ea);background:var(--surface,#fff);font-weight:600;cursor:pointer}",
    ".ps-vh{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}",
    ".ps-paste{margin-top:8px;min-height:40px;padding:9px 10px;border:1px dashed var(--faint,#a8b2be);border-radius:8px;font-size:.9rem}",
    ".ps-paste:empty:before{content:attr(data-ph);color:var(--muted,#566273)}",
    ".ps-msg{min-height:1.2em;margin:8px 0 0;font-size:.88rem;color:var(--ok,#1c6b45)}",
    ".ps-foot{margin:6px 0}",
    "@media (max-width:520px){.ps-ov{padding:0;align-items:flex-end}.ps-dlg{max-width:none;max-height:94vh;border-radius:14px 14px 0 0}}"
  ].join("\n");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function merge(a, b) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in (b || {})) {
      if (k === "texts") { o.texts = {}; var t; for (t in a.texts) o.texts[t] = a.texts[t]; for (t in (b.texts || {})) o.texts[t] = b.texts[t]; }
      else o[k] = b[k];
    }
    return o;
  }
  function addCss() {
    if (document.getElementById("ps-css")) return;
    var s = document.createElement("style"); s.id = "ps-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function create(user) {
    addCss();
    var c = merge(DEF, user), T = c.texts, K = c.storagePrefix, ASP = c.aspect || 1.5, me = ++uid;
    var imgs = {}, crops = {}, cur = null, item = null, lastFocus = null, noClose = 0, drag = null, ov = null, undoBox = null;
    var self = { imgs: imgs, crops: crops, onChange: null };

    function ls(fn) { try { return fn(); } catch (e) { return undefined; } }
    function load() {
      var k, id, v, o, i;
      for (k in imgs) delete imgs[k];
      for (k in crops) delete crops[k];
      var n = ls(function () { return localStorage.length; }) || 0, keys = [];
      for (i = 0; i < n; i++) { var kk = ls(function () { return localStorage.key(i); }); if (kk && kk.indexOf(K) === 0) keys.push(kk); }
      keys.forEach(function (key) {
        var rest = key.slice(K.length);
        if (rest.indexOf("img-") === 0) {
          v = ls(function () { return localStorage.getItem(key); });
          if (v && v.indexOf("data:image/") === 0) imgs[rest.slice(4)] = v;
        } else if (rest.indexOf("crop-") === 0) {
          v = ls(function () { return localStorage.getItem(key); });
          try { o = JSON.parse(v); if (o && typeof o.z === "number" && typeof o.x === "number" && typeof o.y === "number") crops[rest.slice(5)] = o; } catch (e) { }
        }
      });
    }
    load();
    self.reload = function () { load(); self.fit(); };

    function cropOf(id) { return crops[id] || { z: 1, x: 0.5, y: 0.5 }; }
    function saveCrop(id) { ls(function () { if (crops[id]) localStorage.setItem(K + "crop-" + id, JSON.stringify(crops[id])); else localStorage.removeItem(K + "crop-" + id); }); }
    function saveImg(id) { return ls(function () { if (imgs[id]) localStorage.setItem(K + "img-" + id, imgs[id]); else localStorage.removeItem(K + "img-" + id); return true; }) === true; }

    self.html = function (id, src, edit) {
      return '<span class="ps-cw' + (edit ? " ps-edit" : "") + '" style="aspect-ratio:' + ASP + '"' + (edit ? ' tabindex="0" role="group" aria-label="' + esc(T.frameLabel) + '"' : "") +
        '><img class="ps-cimg" data-pcid="' + esc(id) + '" data-pinst="' + me + '" alt="" draggable="false" src="' + esc(src) + '"></span>';
    };
    function fitImg(img) {
      var cr = cropOf(img.getAttribute("data-pcid")), nw = img.naturalWidth, nh = img.naturalHeight;
      if (!nw || !nh) return;
      var a = nw / nh, w, h;
      if (a >= ASP) { h = 100 * cr.z; w = h * a / ASP; } else { w = 100 * cr.z; h = w * ASP / a; }
      img.style.width = w + "%"; img.style.height = h + "%";
      img.style.left = (-(w - 100) * cr.x) + "%"; img.style.top = (-(h - 100) * cr.y) + "%";
    }
    self.fit = function () {
      var l = document.querySelectorAll('img.ps-cimg[data-pinst="' + me + '"]');
      for (var i = 0; i < l.length; i++) (function (im) {
        if (im.complete && im.naturalWidth) fitImg(im); else im.addEventListener("load", function () { fitImg(im); }, { once: true });
      })(l[i]);
    };
    function setCrop(p) {
      if (!cur) return;
      var cr = cropOf(cur), n = { z: cr.z, x: cr.x, y: cr.y }, k;
      for (k in p) n[k] = p[k];
      n.z = Math.min(c.zoomMax, Math.max(1, n.z)); n.x = Math.min(1, Math.max(0, n.x)); n.y = Math.min(1, Math.max(0, n.y));
      crops[cur] = n; self.fit();
    }

    /* ---------- the pop-up ---------- */
    function q(sel) { return ov.querySelector(sel); }
    function msg(t) { q(".ps-msg").textContent = t || ""; }
    function build() {
      if (ov) return;
      ov = document.createElement("div"); ov.className = "ps-ov"; ov.hidden = true;
      ov.innerHTML =
        '<div class="ps-dlg" role="dialog" aria-modal="true" aria-label="' + esc(T.title) + '">' +
        '<div class="ps-dh"><b>' + esc(T.title) + '</b><button class="ps-x" type="button">' + esc(T.close) + '</button></div>' +
        '<p class="ps-name"></p><div class="ps-prev"></div><div class="ps-gal"></div>' +
        '<div class="ps-cropbox" hidden><label>' + esc(T.zoom) + ' <span class="ps-zv">1x</span></label>' +
        '<input class="ps-z" type="range" min="1" max="' + c.zoomMax + '" step="0.05" value="1" aria-label="' + esc(T.zoom) + '">' +
        '<span class="ps-dnote">' + esc(T.moveHint) + '</span><div class="ps-crow"><button class="ps-rc" type="button">' + esc(T.resetCrop) + '</button></div>' +
        (T.oldPicturesNote ? '<span class="ps-dnote">' + esc(T.oldPicturesNote) + '</span>' : "") + '</div>' +
        '<ol class="ps-steps"><li><a class="ps-go" target="_blank" rel="noopener">' + esc(T.openBtn) + '</a><span class="ps-dnote">' + esc(T.openNote) + '</span></li>' +
        '<li><span class="ps-dnote" style="margin-top:0">' + esc(T.pasteIntro) + '</span><div class="ps-dact"><label class="ps-filebtn">' + esc(T.choose) + '<input class="ps-file ps-vh" type="file" accept="image/*"></label></div>' +
        '<div class="ps-paste" contenteditable="true" role="textbox" aria-label="Paste area" data-ph="' + esc(T.pastePlaceholder) + '" spellcheck="false"></div></li></ol>' +
        '<p class="ps-msg" role="status"></p><div class="ps-foot"><button class="ps-rev" type="button" hidden>' + esc(T.revert) + '</button></div>' +
        '<p class="ps-dnote">' + esc(T.why) + '</p></div>';
      document.body.appendChild(ov);

      ov.addEventListener("click", function (e) {
        var t = e.target;
        var go = t.closest ? t.closest("a.ps-go") : null;
        if (go) {
          if (e.defaultPrevented || e.button > 0 || !/^https?:/i.test(go.href || "")) return;
          e.preventDefault();
          var w = null; try { w = window.open(go.href, "_blank"); if (w) w.opener = null; } catch (x) { }
          if (!w && window.parent !== window) { try { window.parent.postMessage({ t: "open", url: go.href, label: (go.textContent || "").trim() }, "*"); } catch (x) { } }
          return;
        }
        if (t === ov) { if (Date.now() - noClose < 500) return; close(); return; }
        var b = t.closest ? t.closest("button") : null;
        if (!b) return;
        if (b.classList.contains("ps-x")) close();
        else if (b.classList.contains("ps-rev")) revert();
        else if (b.classList.contains("ps-rc")) { delete crops[cur]; saveCrop(cur); cropUi(); self.fit(); }
        else if (b.classList.contains("ps-tile")) pickLibrary(b.getAttribute("data-f"));
      });
      ov.addEventListener("input", function (e) {
        if (e.target.classList.contains("ps-z") && cur) { var z = parseFloat(e.target.value) || 1; setCrop({ z: z }); q(".ps-zv").textContent = (Math.round(z * 100) / 100) + "x"; }
        if (e.target.classList.contains("ps-paste")) e.target.textContent = "";
      });
      ov.addEventListener("change", function (e) {
        var t = e.target;
        if (t.classList.contains("ps-z") && cur) saveCrop(cur);
        if (t.classList.contains("ps-file")) { if (t.files && t.files[0]) procFile(t.files[0]); t.value = ""; }
      });
      ov.addEventListener("dragover", function (e) { var ty = e.dataTransfer && e.dataTransfer.types; if (ty && Array.prototype.indexOf.call(ty, "Files") >= 0) e.preventDefault(); });
      ov.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) { e.preventDefault(); procFile(f); } });
      ov.addEventListener("pointerdown", function (e) {
        var w = e.target.closest ? e.target.closest(".ps-prev .ps-cw.ps-edit") : null; if (!w || !cur) return;
        e.preventDefault(); drag = { x: e.clientX, y: e.clientY, c: cropOf(cur), w: w, id: cur };
        try { w.setPointerCapture(e.pointerId); } catch (x) { }
        w.classList.add("ps-grabbing"); w.focus();
      });
      ov.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var img = drag.w.querySelector("img.ps-cimg"), rc = drag.w.getBoundingClientRect();
        var sx = rc.width * ((parseFloat(img.style.width) || 100) - 100) / 100, sy = rc.height * ((parseFloat(img.style.height) || 100) - 100) / 100, n = {};
        if (sx > 0.5) n.x = drag.c.x - (e.clientX - drag.x) / sx;
        if (sy > 0.5) n.y = drag.c.y - (e.clientY - drag.y) / sy;
        setCrop(n);
      });
      function endDrag() { if (!drag) return; drag.w.classList.remove("ps-grabbing"); saveCrop(drag.id); drag = null; noClose = Date.now(); }
      ov.addEventListener("pointerup", endDrag); ov.addEventListener("pointercancel", endDrag);
      ov.addEventListener("keydown", function (e) {
        var w = e.target.closest ? e.target.closest(".ps-prev .ps-cw.ps-edit") : null; if (!w || !cur) return;
        var cr = cropOf(cur), st = 0.05, n = null;
        if (e.key === "ArrowLeft") n = { x: cr.x - st }; else if (e.key === "ArrowRight") n = { x: cr.x + st };
        else if (e.key === "ArrowUp") n = { y: cr.y - st }; else if (e.key === "ArrowDown") n = { y: cr.y + st };
        if (n) { e.preventDefault(); setCrop(n); saveCrop(cur); }
      });
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov && !ov.hidden) close(); });
    document.addEventListener("paste", function (e) {
      if (!ov || ov.hidden) return;
      var its = e.clipboardData && e.clipboardData.items, f = null, i;
      if (its) for (i = 0; i < its.length; i++) if (its[i].kind === "file" && /^image\//.test(its[i].type)) { f = its[i].getAsFile(); break; }
      e.preventDefault();
      if (f) procFile(f); else msg(T.pasteText);
    });
    window.addEventListener("focus", function () { if (ov && !ov.hidden) { var b = q(".ps-paste"); if (b) b.focus(); } });

    function cropUi() {
      var has = !!(cur && imgs[cur]);
      q(".ps-cropbox").hidden = !has;
      if (has) { var cr = cropOf(cur); q(".ps-z").value = cr.z; q(".ps-zv").textContent = (Math.round(cr.z * 100) / 100) + "x"; }
    }
    function preview() {
      var p = q(".ps-prev"), html = "";
      if (imgs[cur]) html = self.html(cur, imgs[cur], true);
      else if (item && item.defaultSrc) html = self.html(cur, item.defaultSrc, false);
      else html = (item && item.fallbackHtml) || "";
      p.innerHTML = html;
      q(".ps-rev").hidden = !imgs[cur];
      cropUi(); self.fit();
    }
    function gallery() {
      var lib = typeof c.library === "function" ? c.library() : c.library, g2 = q(".ps-gal");
      lib = (lib || []).slice();
      if (!lib.length) { g2.innerHTML = ""; return; }
      var sug = (item && item.suggest) || [];
      lib.sort(function (a, b) { var x = sug.indexOf(a.f), y = sug.indexOf(b.f); x = x < 0 ? 99 : x; y = y < 0 ? 99 : y; return x - y; });
      g2.innerHTML = "<b>" + esc(T.libraryLabel) + '</b><div class="ps-strip">' + lib.map(function (p) {
        return '<button type="button" class="ps-tile" data-f="' + esc(p.f) + '" title="' + esc((p.l || "") + (p.c ? " | " + p.c : "")) + '"><img loading="lazy" alt="" src="' + esc(p.f) + '"><span>' + esc(p.l || "") + "</span></button>";
      }).join("") + "</div>";
    }
    self.open = function (it) {
      if (!it || it.id == null) return;
      build(); item = it; cur = String(it.id); lastFocus = document.activeElement;
      q(".ps-name").textContent = it.name || "";
      q(".ps-go").href = String(c.searchUrl).replace("{q}", encodeURIComponent(it.query || it.name || ""));
      gallery(); preview(); msg("");
      ov.hidden = false; q(".ps-go").focus();
    };
    function close() {
      if (ov) ov.hidden = true; cur = null; item = null;
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { } }
    }
    self.close = close;
    function changed(id) { if (typeof self.onChange === "function") { try { self.onChange(id); } catch (e) { } } }
    function say(id, t) { if (cur === id) msg(t); }
    function commit(id, url) {
      imgs[id] = url; delete crops[id]; saveCrop(id);
      var kept = saveImg(id);
      changed(id); if (cur === id) preview();
      if (!c.share || typeof c.share.save !== "function") { say(id, kept ? T.saved : T.notSaved); return; }
      say(id, T.sharing);
      function tryShare(u, n) {
        Promise.resolve().then(function () { return c.share.save(id, u); }).then(function () {
          if (u !== url) { imgs[id] = u; saveImg(id); changed(id); if (cur === id) preview(); }
          say(id, T.shared);
        }).catch(function () {
          if (n < 2) { var sc = n === 0 ? [560, 0.7] : [360, 0.6], m0 = c.maxPixels, q0 = c.quality; c.maxPixels = sc[0]; c.quality = sc[1];
            shrink(url, function (s2) { c.maxPixels = m0; c.quality = q0; tryShare(s2, n + 1); }, function () { c.maxPixels = m0; c.quality = q0; say(id, T.shareFail); }); return; }
          say(id, T.shareFail);
        });
      }
      tryShare(url, 0);
    }
    self.setShared = function (id, url) {
      id = String(id); if (!url || url.indexOf("data:image/") !== 0 || imgs[id] === url) return false;
      imgs[id] = url; saveImg(id); changed(id); if (cur === id) preview(); return true;
    };
    function revert() {
      var id = cur; if (!id) return;
      delete imgs[id]; delete crops[id]; saveCrop(id); saveImg(id);
      if (c.share && typeof c.share.remove === "function") { try { c.share.remove(id); } catch (e) { } }
      changed(id); preview(); msg(T.reverted);
    }
    function shrink(src, done, fail) {
      var im = new Image();
      im.onerror = function () { fail(T.cantOpen); };
      im.onload = function () {
        var sc = Math.min(1, c.maxPixels / Math.max(im.width, im.height)), W = Math.max(1, Math.round(im.width * sc)), H = Math.max(1, Math.round(im.height * sc));
        var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
        var x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H);
        var url = ""; try { url = cv.toDataURL("image/jpeg", c.quality); } catch (e) { }
        if (!url || url.indexOf("data:image/") !== 0) { fail(T.cantShrink); return; }
        done(url);
      };
      im.src = src;
    }
    function procFile(f) {
      var id = cur; if (!id) return;
      if (!f || (f.type && !/^image\//.test(f.type))) { msg(T.notPicture); return; }
      msg(T.working);
      var fr = new FileReader();
      fr.onerror = function () { msg(T.cantRead); };
      fr.onload = function () { shrink(fr.result, function (u) { commit(id, u); }, msg); };
      fr.readAsDataURL(f);
    }
    function pickLibrary(f) {
      var id = cur; if (!id || !f) return;
      msg(T.working); shrink(f, function (u) { commit(id, u); }, msg);
    }

    /* ---------- reset everything (with a way back) ---------- */
    self.count = function () { var n = 0, k; for (k in imgs) n++; return n; };
    self.resetAll = function (ids) {
      var list = ids || Object.keys(imgs); undoBox = { imgs: {}, crops: {} };
      list.forEach(function (id) {
        if (imgs[id]) undoBox.imgs[id] = imgs[id];
        if (crops[id]) undoBox.crops[id] = crops[id];
        delete imgs[id]; delete crops[id]; saveImg(id); saveCrop(id);
      });
      changed(null);
    };
    self.canUndo = function () { return !!undoBox; };
    self.undoReset = function () {
      if (!undoBox) return;
      var b = undoBox, id; undoBox = null;
      for (id in b.imgs) { imgs[id] = b.imgs[id]; saveImg(id); }
      for (id in b.crops) { crops[id] = b.crops[id]; saveCrop(id); }
      changed(null);
    };
    return self;
  }

  g.PhotoSelector = { version: "1.2", create: create };
})(window);
