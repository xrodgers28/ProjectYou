/* TreadWell and My Positive Footprint share one list (Dec 28, 2026). This shows that list at the top of My Impact Map.
   Only Scott, signed in to Project YOU in the same browser, sees it. Every other visitor's page is unchanged and loads nothing extra. */
(function () {
  const host = document.getElementById('pImpact');
  let signedIn = false;
  try { signedIn = !!localStorage.getItem('sb-arnjntspmrhigodlssbn-auth-token'); } catch (e) { /* storage is off: treat as signed out */ }
  if (!host || !signedIn) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STAGE = { planned: 'Planned', done: 'Done', confirmed: 'Confirmed by them', lasting: 'Still going a year on' };
  const lib = document.createElement('script');
  lib.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  lib.onload = async () => {
    const sb = supabase.createClient('https://arnjntspmrhigodlssbn.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM');
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return;
    const { data, error } = await sb.from('m193_footprints').select('country,stage,left_behind,partner').is('retired_at', null).order('country');
    if (error) return;
    const filled = new Set(data.filter(r => r.stage !== 'planned').map(r => r.country)).size;
    const box = document.createElement('div');
    box.id = 'pfReal';
    box.style.cssText = 'background:var(--surface);border:1px solid var(--accent-mid);border-radius:var(--radius);padding:12px 16px;margin:0 0 18px;font-size:13.5px;line-height:1.45';
    box.innerHTML = '<b style="color:var(--accent)">My real footprints: ' + filled + ' of 193 countries</b>' +
      '<ul style="margin:6px 0;padding-left:18px">' + data.map(r => '<li><b>' + esc(r.country) + '</b>, ' + STAGE[r.stage].toLowerCase() + '. ' + esc(r.left_behind) + (r.partner ? ' (' + esc(r.partner) + ')' : '') + '</li>').join('') + '</ul>' +
      '<a href="positive-footprint.html" style="color:var(--accent)">Add or change one on My Positive Footprint</a>' +
      '<div style="color:var(--muted);margin-top:4px">Only you see this box. The map, points and milestones below are still sample content.</div>';
    host.prepend(box);
  };
  document.head.appendChild(lib);
})();
