/* My Positive Footprint card, Dec 28, 2026. Usage: PFCard(element, signedInSupabaseClient).
   Draws a small footprint of 193 dots, one per UN country, that fills in as Scott logs footprints.
   Keeps its own copy of the list, so calling it again on every redraw does not load it again.
   The copy is refreshed when he comes back to the tab. PFCard.reset() forces a fresh read. */
(function () {
  const BASE = new URL('.', document.currentScript.src).href;
  const RANK = { planned: 1, done: 2, confirmed: 3, lasting: 4 };
  let rows = null, loading = null, stale = false, geo = null;

  const css = '.pfc{display:flex;gap:12px;align-items:center;border:1px solid var(--line,#dfe4ec);border-radius:10px;background:var(--card,#fff);color:var(--ink,#1f2a44);padding:8px 12px;text-decoration:none;font-size:12.5px;line-height:1.35}' +
    '.pfc:hover{border-color:var(--accent,#3f6f8f)}.pfc:focus-visible{outline:2px solid var(--accent,#3f6f8f);outline-offset:2px}' +
    '.pfc svg{flex:none;width:50px;height:92px;--g:#1e7a4f;--g2:#a9d3bb}.pfc b{display:block;font-size:13px}.pfc span{display:block;color:var(--muted,#5b6472)}.pfc em{font-style:normal;color:var(--accent,#3f6f8f)}' +
    '@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .pfc svg{--g:#7cc79d;--g2:#35614b}}:root[data-theme="dark"] .pfc svg{--g:#7cc79d;--g2:#35614b}' +
    '.pfc .so{fill:var(--line,#dfe4ec);opacity:.45}.pfc .d{fill:var(--card,#fff);stroke:var(--muted,#5b6472);stroke-width:1.4}.pfc .p{stroke:var(--g);stroke-width:3;stroke-dasharray:4 3}.pfc .f{fill:var(--g2);stroke:var(--g);stroke-width:3}.pfc .c{fill:var(--g);stroke:var(--g)}';

  function loadGeo() {
    if (window.PF_GEO) return Promise.resolve(window.PF_GEO);
    return geo = geo || new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = BASE + 'positive-footprint-data.js';
      s.onload = () => ok(window.PF_GEO);
      s.onerror = () => { geo = null; no(new Error('The footprint shape did not load.')); };
      document.head.appendChild(s);
    });
  }
  function loadRows(sb) {
    if (rows && !stale) return Promise.resolve(rows);
    return loading = loading || sb.from('m193_footprints').select('country,stage').is('retired_at', null)
      .then(({ data, error }) => { if (error) throw error; stale = false; return rows = data; })
      .finally(() => { loading = null; });
  }
  function draw(el, G, list) {
    const top = {};
    list.forEach(r => { top[r.country] = Math.max(top[r.country] || 0, RANK[r.stage] || 0); });
    const n = Object.values(top), filled = n.filter(v => v > 1).length, said = n.filter(v => v > 2).length, plan = n.filter(v => v === 1).length;
    const dots = Object.keys(G.dots).map(c => `<circle class="d${['', ' p', ' f', ' c', ' c'][top[c] || 0]}" cx="${G.dots[c][0]}" cy="${G.dots[c][1]}" r="${G.r}"/>`).join('');
    const sole = G.toes.map(t => `<ellipse class="so" cx="${t[0]}" cy="${t[1]}" rx="${t[2] + 7}" ry="${t[3] + 7}"/>`).join('') + `<path class="so" d="${G.path}"/>`;
    const more = [said ? said + ' confirmed by the people there' : '', plan ? plan + ' planned' : ''].filter(Boolean).join(', ');
    el.innerHTML = `<a class="pfc" href="${BASE}positive-footprint.html"><svg viewBox="0 40 430 790" aria-hidden="true">${sole}${dots}</svg><div><b>My Positive Footprint</b><span>Something good left in ${filled} of 193 countries${more ? '. ' + more[0].toUpperCase() + more.slice(1) : ''}.</span><em>Open my footprint</em></div></a>`;
  }
  window.PFCard = async function (el, sb) {
    if (!document.getElementById('pfc-css')) {
      const s = document.createElement('style');
      s.id = 'pfc-css'; s.textContent = css; document.head.appendChild(s);
    }
    if (window.PF_GEO && rows) draw(el, window.PF_GEO, rows);   // instant on a redraw
    if (window.PF_GEO && rows && !stale) return;
    try { const [G, l] = await Promise.all([loadGeo(), loadRows(sb)]); draw(el, G, l); }
    catch (e) { if (!rows) el.innerHTML = `<a class="pfc" href="${BASE}positive-footprint.html"><div><b>My Positive Footprint</b><span>The count did not load.</span><em>Open my footprint</em></div></a>`; }
  };
  window.PFCard.reset = () => { stale = true; };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stale = true; });
})();
