/* Icon Selector, reusable template v1.0 (Dec 30, 2026).
   The icon version of photo-selector.js: tap an icon, get three suggested drawings and a fourth choice that opens the
   Noun Project in a new tab, already searched. Bring an icon back by pasting it, choosing the file or giving its web address;
   then size it and drag it into place. Icons are kept as see-through shapes and take the color of the text beside them.
   This file holds ALL the look and function. It holds no icon names and no storage names: those come from the page.

   Use:  var IS = IconSelector.create({ save:function(id,pick){ return Promise }, onChange:function(id,pick){ redraw } });
         IS.html(src)            -> markup for an icon, sized by the font around it (1.3em) and colored like the text
         IS.srcOf(item)          -> the picture address of the icon an item uses now ('' if none)
         IS.open({id, name, query, options:[{label,src} x3], choice:0..3, custom:'', credit:''})
   A pick is {choice, custom, credit}: choice 0 to 2 is a suggested drawing, 3 is the person's own icon (custom, credit).

   Settings (all optional):
     save        saves a pick for good and returns a Promise; if it fails, the old icon comes back and the person is told
     onChange    called whenever an icon changes, so the page can redraw
     onOpen      called with the pop-up element after it opens or changes height
     searchUrl   web address for the fourth choice, with {q} where the search words go
     maxPixels   how big a saved icon is (128)
     texts       any of the wordings below
*/
(function (g) {
  "use strict";
  var DEF = {
    searchUrl: "https://thenounproject.com/search/icons/?q={q}",
    maxPixels: 128,
    texts: {
      title: "Pick an icon", close: "Done", look: "How it looks on the page", undo: "Undo",
      find: "Find another", findSub: "Noun Project", own: "Your icon",
      step1: "Find an icon you like and download it. On a computer you can also copy the picture.",
      again: "Open the Noun Project again",
      step2: "Come back here and add it:",
      choose: "Choose the file", paste: "Or click here and paste it", url: "Or its web address", add: "Add",
      size: "Size", move: "Drag the icon to move it, or use the arrow keys. Move any small print out of the frame.",
      frame: "Icon frame. Drag to move the icon, or use the arrow keys.",
      credit: "Who made it?", creditNote: "Free Noun Project icons must name their maker. The name shows in small print on the page.",
      use: "Use this icon", working: "Working on it...", saved: "Saved.", saving: "Saving...",
      failed: "Not saved, so the old icon is back. Check that you are signed in, then try again.",
      notPicture: "That was not a picture. Copy the picture itself, or download it and choose the file.",
      cantOpen: "That picture could not be opened. Try a PNG or SVG file.",
      blocked: "That website does not allow its pictures to be pulled in. Download the icon and choose the file.",
      empty: "That picture looks blank. Try another one."
    }
  };
  var CSS = [
    ".is-i{display:inline-block;flex:none;width:1.3em;height:1.3em;background:currentColor;-webkit-mask:var(--is) center/contain no-repeat;mask:var(--is) center/contain no-repeat}",
    ".is-d{border:0;border-radius:12px;padding:16px;width:min(480px,94vw);max-width:none;color:#1f2a44;background:#fff;font:15px/1.4 -apple-system,'Helvetica Neue',Arial,sans-serif;max-height:var(--ph,92vh);overflow:auto}",
    ".is-d::backdrop{background:rgba(16,22,29,.6)}.is-d *{box-sizing:border-box}.is-d [hidden]{display:none!important}",
    ".is-h{display:flex;align-items:center;gap:8px}.is-h h2{font-size:19px;line-height:1.2;margin:0;flex:1}",
    ".is-d button,.is-d .is-btn{font:600 14px/1.2 inherit;font-family:inherit;min-height:44px;padding:0 15px;border:1px solid #e3e7ee;border-radius:8px;background:#f5f7fa;color:#1f2a44;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}",
    ".is-d .is-go{background:#3f6f8f;border-color:#3f6f8f;color:#fff}.is-d button:disabled{opacity:.45;cursor:default}",
    ".is-d :focus-visible{outline:3px solid #3f6f8f;outline-offset:2px}",
    ".is-four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0 0}@media(max-width:430px){.is-four{grid-template-columns:1fr 1fr}}",
    ".is-d .is-t{flex-direction:column;gap:9px;min-height:122px;padding:14px 6px 10px;background:#fff;border:2px solid #e3e7ee;border-radius:12px;font-weight:600;font-size:12.5px;line-height:1.25;text-align:center;justify-content:flex-start}",
    ".is-t .is-i{width:48px;height:48px}.is-t small{display:block;font-weight:400;font-size:12px;color:#5b6472}.is-t:hover{border-color:#a9bccb}",
    ".is-d .is-t[aria-pressed=true]{border-color:#3f6f8f;background:#eef4f8}.is-d .is-find{border-style:dashed;border-color:#a9bccb}",
    ".is-look{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:14px;font-size:13px;color:#5b6472}",
    ".is-pill{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 14px;border:1px solid #e3e7ee;border-radius:999px;font-weight:600;font-size:13px;color:#5b6472}.is-pill.on{background:#1f2a44;border-color:#1f2a44;color:#fff}",
    ".is-own{margin-top:14px;border-top:1px solid #e3e7ee;padding-top:4px}.is-own ol{margin:8px 0 0;padding-left:20px}.is-own li{margin-bottom:10px}.is-own p{margin:0 0 8px}.is-d a.is-again{color:#3f6f8f;font-weight:600;font-size:14px}.is-look>span:first-child{flex:1 0 100%}",
    ".is-row{display:flex;flex-wrap:wrap;gap:8px}.is-d input[type=text],.is-d input[type=url],.is-p{font:16px/1.3 inherit;font-family:inherit;min-height:44px;padding:9px 11px;border:1px solid #b9c3cf;border-radius:8px;flex:1 1 150px;min-width:0;background:#fff;color:#1f2a44}",
    ".is-p{border-style:dashed;font-size:14px;line-height:24px}.is-p:empty:before{content:attr(data-ph);color:#5b6472}",
    ".is-d .is-file{position:absolute;width:1px;height:1px;opacity:0}.is-btn:focus-within{outline:3px solid #3f6f8f;outline-offset:2px}",
    ".is-ed{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;margin-top:4px}.is-fr{width:132px;height:132px;flex:none;border:1px solid #b9c3cf;border-radius:10px;touch-action:none;cursor:grab;background:conic-gradient(#f3f5f8 25%,#fff 0 50%,#f3f5f8 0 75%,#fff 0) 0 0/22px 22px}",
    ".is-ed>div{flex:1 1 200px;min-width:0}.is-ed label{display:block;font-weight:600;font-size:14px;margin-bottom:2px}.is-ed input[type=range]{width:100%;min-height:32px;accent-color:#3f6f8f}.is-ed input[type=text]{width:100%}.is-n{font-size:13px;color:#5b6472;margin:2px 0 10px}",
    ".is-m{display:flex;align-items:center;gap:10px;min-height:44px;margin:8px 0 0;font-size:14px}.is-m.bad{color:#a2341f;font-weight:600}"
  ].join("\n");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  /* only pictures held as text may be used as an icon */
  function safe(src) { return /^data:image\/(png|svg\+xml);base64,[A-Za-z0-9+\/=]+$/.test(src || "") ? src : ""; }
  function html(src) { src = safe(src); return src ? '<i class="is-i" aria-hidden="true" style="--is:url(' + src + ')"></i>' : ""; }
  function srcOf(it) { return !it ? "" : it.choice === 3 && safe(it.custom) || safe(((it.options || [])[it.choice === 3 ? 0 : it.choice || 0] || {}).src); }

  function create(user) {
    user = user || {};
    var c = {}, T = {}, k; for (k in DEF) c[k] = DEF[k]; for (k in user) c[k] = user[k];
    for (k in DEF.texts) T[k] = DEF.texts[k]; for (k in (user.texts || {})) T[k] = user.texts[k];
    if (!document.getElementById("is-css")) { var st = document.createElement("style"); st.id = "is-css"; st.textContent = CSS; document.head.appendChild(st); }
    var d = null, it = null, art = null, view = { z: 1, x: 0, y: 0 }, last = null, drag = null, turn = 0;
    function q(s) { return d.querySelector(s); }
    function msg(t, bad, undo) { q(".is-mt").textContent = t || ""; q(".is-m").className = "is-m" + (bad ? " bad" : ""); q(".is-un").hidden = !undo; }
    function grown() { if (c.onOpen) c.onOpen(d); }
    function link() { return String(c.searchUrl).replace("{q}", encodeURIComponent(it.query || it.name || "")); }
    function build() {
      if (d) return;
      d = document.createElement("dialog"); d.className = "is-d"; d.setAttribute("aria-labelledby", "is-title");
      d.innerHTML = '<div class="is-h"><h2 id="is-title"></h2><button type="button" class="is-x">' + esc(T.close) + '</button></div>' +
        '<div class="is-four"></div><div class="is-look"></div>' +
        '<div class="is-own" hidden><ol><li><p>' + esc(T.step1) + '</p><a class="is-again" target="_blank" rel="noopener">' + esc(T.again) + '</a></li><li><p>' + esc(T.step2) + '</p><div class="is-row">' +
        '<label class="is-btn is-go">' + esc(T.choose) + '<input class="is-file" type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp,.svg"></label>' +
        '<div class="is-p" contenteditable="true" role="textbox" aria-label="' + esc(T.paste) + '" data-ph="' + esc(T.paste) + '" spellcheck="false"></div></div>' +
        '<div class="is-row" style="margin-top:8px"><input class="is-url" type="url" aria-label="' + esc(T.url) + '" placeholder="' + esc(T.url) + '"><button type="button" class="is-add">' + esc(T.add) + '</button></div></li></ol>' +
        '<div class="is-ed" hidden><canvas class="is-fr" width="264" height="264" tabindex="0" role="img" aria-label="' + esc(T.frame) + '"></canvas><div>' +
        '<label>' + esc(T.size) + '<input class="is-z" type="range" min=".5" max="3" step=".02" value="1"></label><p class="is-n">' + esc(T.move) + '</p>' +
        '<label>' + esc(T.credit) + '<input class="is-c" type="text" maxlength="80" autocomplete="off"></label><p class="is-n">' + esc(T.creditNote) + '</p>' +
        '<button type="button" class="is-go is-use">' + esc(T.use) + '</button></div></div></div>' +
        '<div class="is-m"><span class="is-mt" role="status"></span><button type="button" class="is-un" hidden>' + esc(T.undo) + '</button></div>';
      document.body.appendChild(d);
      d.addEventListener("click", function (e) {
        if (e.target === d) { d.close(); return; }
        var b = e.target.closest("button,a"); if (!b) return;
        if (b.classList.contains("is-x")) d.close();
        else if (b.classList.contains("is-find")) { q(".is-own").hidden = false; msg(""); grown(); }
        else if (b.dataset.n) pick({ choice: +b.dataset.n, custom: it.custom, credit: it.credit });
        else if (b.classList.contains("is-un") && last) { var l = last; last = null; pick(l, true); }
        else if (b.classList.contains("is-add")) fromUrl(q(".is-url").value.trim());
        else if (b.classList.contains("is-use") && art) pick({ choice: 3, custom: finish(), credit: q(".is-c").value.trim() });
      });
      q(".is-file").addEventListener("change", function () { if (this.files[0]) fromFile(this.files[0]); this.value = ""; });
      q(".is-z").addEventListener("input", function () { view.z = +this.value; paint(); });
      q(".is-p").addEventListener("input", function () { this.textContent = ""; });
      q(".is-url").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); fromUrl(this.value.trim()); } });
      d.addEventListener("paste", function (e) {
        var t = e.target, l = e.clipboardData, f = null, x = l.getData("text/plain").trim();
        [].forEach.call(l.items || [], function (i) { if (!f && i.kind === "file" && /^image\//.test(i.type)) f = i.getAsFile(); });
        if (!f && t.tagName === "INPUT") return;
        e.preventDefault();
        if (q(".is-own").hidden) return;
        if (f) fromFile(f); else if (/^(<\?xml[\s\S]*?)?\s*<svg[\s>]/i.test(x)) fromFile(new Blob([x], { type: "image/svg+xml" }));
        else if (/^https:\/\/\S+$/.test(x)) fromUrl(x); else msg(T.notPicture, 1);
      });
      d.addEventListener("dragover", function (e) { e.preventDefault(); });
      d.addEventListener("drop", function (e) { e.preventDefault(); var f = e.dataTransfer.files[0]; if (f && !q(".is-own").hidden) fromFile(f); });
      var cv = q(".is-fr");
      cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, a: view.x, b: view.y }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
      cv.addEventListener("pointermove", function (e) { if (!drag) return; var w = cv.clientWidth; view.x = lim(drag.a + (e.clientX - drag.x) / w); view.y = lim(drag.b + (e.clientY - drag.y) / w); paint(); });
      ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
      cv.addEventListener("keydown", function (e) { var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!m) return; e.preventDefault(); view.x = lim(view.x + m[0] * .02); view.y = lim(view.y + m[1] * .02); paint(); });
    }
    function lim(v) { return Math.max(-1.2, Math.min(1.2, v)); }
    function draw() {
      q("#is-title").textContent = T.title + ": " + it.name;
      var own = safe(it.custom);
      q(".is-four").innerHTML = (it.options || []).slice(0, 3).map(function (o, i) {
        return '<button type="button" class="is-t" data-n="' + i + '" aria-pressed="' + (it.choice === i) + '">' + html(o.src) + "<span>" + esc(o.label) + "</span></button>"; }).join("") +
        '<a class="is-btn is-t is-find" target="_blank" rel="noopener" href="' + esc(link()) + '">' +
        '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"><circle cx="21" cy="21" r="13"/><path d="M31 31l10 10"/></svg><span>' + esc(T.find) + "<small>" + esc(T.findSub) + "</small></span></a>" +
        (own ? '<button type="button" class="is-t" data-n="3" aria-pressed="' + (it.choice === 3) + '">' + html(own) + "<span>" + esc(T.own) + "</span></button>" : "");
      q(".is-again").href = link(); look(srcOf(it));
    }
    function look(src) { q(".is-look").innerHTML = "<span>" + esc(T.look) + '</span><span class="is-pill">' + html(src) + esc(it.name) + '</span><span class="is-pill on">' + html(src) + esc(it.name) + "</span>"; }
    /* a pick shows at once; if it cannot be saved, the old icon comes back. Only the newest pick may report. */
    function pick(p, undoing) {
      var me = it, my = ++turn, old = { choice: me.choice || 0, custom: me.custom || "", credit: me.credit || "" };
      function set(v) { me.choice = v.choice; me.custom = v.custom || ""; me.credit = v.credit || ""; if (c.onChange) c.onChange(me.id, v); if (it === me) { draw(); grown(); } }
      set(p); if (!undoing) last = old; art = null; q(".is-ed").hidden = true; if (p.choice !== 3 || undoing) q(".is-own").hidden = true;
      msg(c.save ? T.saving : T.saved, 0, !undoing && !c.save); grown();
      if (!c.save) return;
      Promise.resolve().then(function () { return c.save(me.id, p); }).then(function () { if (my === turn && it === me) msg(T.saved, 0, !undoing); },
        function () { if (my !== turn) return; last = null; set(old); if (it === me) msg(T.failed, 1); });
    }
    function fromFile(f) {
      if (f.type && !/^image\//.test(f.type)) return msg(T.notPicture, 1);
      msg(T.working); var u = new FileReader(); u.onerror = function () { msg(T.cantOpen, 1); };
      /* some downloads carry no file type, so an .svg is named as one */
      u.onload = function () { load(u.result.replace(/^data:(application\/octet-stream|text\/[a-z]+)?;base64,/, "data:image/svg+xml;base64,"), T.cantOpen); }; u.readAsDataURL(f);
    }
    function fromUrl(u) { if (!/^https:\/\//.test(u)) return msg(T.notPicture, 1); msg(T.working); load(u, T.blocked); }
    function load(u, fail) {
      var im = new Image(), me = it; im.crossOrigin = "anonymous";
      im.onerror = function () { if (it === me) msg(fail, 1); };
      im.onload = function () { if (it !== me) return; var a; try { a = shape(im); } catch (e) { return msg(fail, 1); }
        if (!a) return msg(T.empty, 1); art = a; view = { z: 1, x: 0, y: 0 }; q(".is-z").value = 1; q(".is-c").value = ""; q(".is-ed").hidden = false; msg(""); paint(); grown(); q(".is-ed").scrollIntoView({ block: "nearest" }); };
      im.src = u;
    }
    /* a see-through picture keeps its exact outline. A picture on a solid background has the background taken out. Then empty edges go. */
    function shape(im) {
      var w = im.naturalWidth || 512, h = im.naturalHeight || 512, s = 512 / Math.max(w, h), v = document.createElement("canvas"); w = v.width = Math.max(1, Math.round(w * s)); h = v.height = Math.max(1, Math.round(h * s));
      var x = v.getContext("2d"); x.drawImage(im, 0, 0, w, h); var p = x.getImageData(0, 0, w, h), a = p.data, n = a.length, i, L = function (i) { return (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; };
      var cor = [0, (w - 1) * 4, (h - 1) * w * 4, n - 4], solid = cor.filter(function (i) { return a[i + 3] > 250; }).length > 2, bg = solid ? cor.map(L).sort()[1] : 0;
      var x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (i = 0; i < n; i += 4) { if (solid) { var t = bg > .5 ? 1 - L(i) / bg : (L(i) - bg) / (1 - bg); a[i + 3] = Math.max(0, Math.min(1, t)) * a[i + 3]; } a[i] = a[i + 1] = a[i + 2] = 0;
        if (a[i + 3] > 24) { var X = i / 4 % w, Y = Math.floor(i / 4 / w); if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
      if (x1 < 0) return null; x.putImageData(p, 0, 0);
      var o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext("2d").drawImage(v, -x0, -y0); return o;
    }
    function put(cv) { var S = cv.width, x = cv.getContext("2d"), m = S * .86 * view.z / Math.max(art.width, art.height), w = art.width * m, h = art.height * m; x.clearRect(0, 0, S, S); x.imageSmoothingQuality = "high"; x.drawImage(art, (S - w) / 2 + view.x * S, (S - h) / 2 + view.y * S, w, h); }
    function finish() { var v = document.createElement("canvas"); v.width = v.height = c.maxPixels; put(v); return v.toDataURL("image/png"); }
    function paint() { put(q(".is-fr")); look(finish()); }
    return {
      html: html, srcOf: srcOf,
      open: function (item) { build(); it = item; it.choice = it.choice || 0; art = null; last = null; q(".is-own").hidden = true; q(".is-ed").hidden = true; q(".is-url").value = ""; msg(""); draw(); if (!d.open) d.showModal(); grown(); }
    };
  }
  g.IconSelector = { version: "1.0", create: create };
})(window);
