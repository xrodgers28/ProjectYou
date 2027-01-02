/* tabs-nav.js - Project YOU - v1.0 - Jan 2, 2027
   The ONE home for the row of tabs under the main menu on the Todays Tasks pages (Scott, Jan 1, 2027:
   "update this nav to be consistent... if you move from one to the next they jump around").
   Every page carries one empty line right after <body>, and this file draws the same row in it:
     <nav id="pytabs" data-on="inbox"></nav><script src="tabs-nav.js?v=1.0"></script>
   To add, rename or reorder a tab, change TABS here and nowhere else (nav-config.js holds the drop-down).
   It also gives the main menu one font and one height everywhere, and keeps its space while it loads,
   so nothing slides down a moment after a page opens. */
(function(){
  'use strict';
  var TABS=[
    ['today','Today','index.html'],
    ['plan','Master plan','master-plan.html'],
    ['ai','AI Assistant','ai-assistant.html'],
    ['inbox','Staging Area','inbox.html'],
    ['library','Task Library','task-library.html'],
    ['dashboard','Projects Dashboard','projects-dashboard.html'],
    ['','Insights Dashboard','soon'],
    ['','How it works','soon']
  ];
  var KN='py_staging_count', KH='py_menu_height', nav=document.getElementById('pytabs');
  if(!nav) return;
  var embed=window.top!==window&&/[?&]embed=1/.test(location.search);
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function put(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

  var css=document.createElement('style'); css.id='pytabs-css';
  css.textContent=
    'html:not(.embed){scrollbar-gutter:stable}'+
    'body{margin:0}'+
    '.pynav,.pynav *{font-family:Arial,Helvetica,sans-serif}'+
    '.pynav{line-height:1.45;box-sizing:border-box}'+
    (embed?'#pytabs{display:none!important}':
    'body:not(:has(.pynav))::before{content:"";display:block;height:'+(parseInt(get(KH),10)||56)+'px;background:#fff;border-bottom:1px solid #e3e7ee;box-sizing:border-box}')+
    '#pytabs{display:flex;flex-wrap:nowrap;align-items:stretch;box-sizing:border-box;height:46px;margin:10px 16px;padding:0;background:#f7f9fc;border:1px solid #e3e7ee;border-radius:10px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}'+
    '#pytabs::-webkit-scrollbar{display:none}'+
    '#pytabs>a,#pytabs>span{flex:none;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;padding:0 14px;font:700 13px/1.05 Arial,Helvetica,sans-serif;color:#3b4654;text-decoration:none;white-space:nowrap;border:0;border-top:2px solid transparent;border-bottom:2px solid transparent;border-right:1px solid #e3e7ee;background:transparent}'+
    '#pytabs>a:hover{background:#fff;color:#2b4a63}'+
    '#pytabs>a:focus-visible{outline:2px solid #2b4a63;outline-offset:-3px}'+
    '#pytabs>a.on{background:#fff;color:#2b4a63;border-top-color:#2b4a63}'+
    '#pytabs .soon{color:#8b95a3;cursor:default}'+
    '#pytabs .soon em{font-style:normal;font-size:11px;font-weight:400}'+
    '#pytabs u{text-decoration:none;font-size:11px;font-weight:800;color:#17704a;min-width:16px;text-align:left}'+
    '@media(max-width:600px){#pytabs{margin:8px 8px}}';
  (document.head||document.documentElement).appendChild(css);

  nav.setAttribute('aria-label','Todays Tasks pages');
  TABS.forEach(function(t){
    var el=document.createElement(t[2]==='soon'?'span':'a');
    el.textContent=t[1];
    if(t[2]==='soon'){ el.className='soon'; var em=document.createElement('em'); em.textContent='coming soon'; el.appendChild(em); }
    else{ el.href=t[2]; el.setAttribute('data-ptab',t[0]); }
    if(t[0]==='inbox'){ var u=document.createElement('u'); el.appendChild(u); }
    nav.appendChild(el);
  });
  function on(k){
    [].forEach.call(nav.querySelectorAll('a'),function(a){
      var y=a.getAttribute('data-ptab')===k; a.classList.toggle('on',y);
      if(y){ a.setAttribute('aria-current','page');
        if(nav.scrollWidth>nav.clientWidth) nav.scrollLeft=Math.max(0,a.offsetLeft-nav.offsetLeft-(nav.clientWidth-a.offsetWidth)/2); }
      else a.removeAttribute('aria-current'); });
  }
  /* The number of notes waiting. The last one seen shows on every page, so the tabs after it stay put. */
  function count(n){
    var u=nav.querySelector('u'); n=parseInt(n,10)||0;
    u.textContent=n||''; put(KN,String(n));
    if(embed) try{ parent.PYTABS.count(n); }catch(e){}
  }
  if(!embed) count(get(KN)); on(nav.getAttribute('data-on')||'today');

  function menu(){ var m=document.querySelector('.pynav'); if(m&&m.offsetHeight>20) put(KH,String(m.offsetHeight)); }
  if(!embed) window.addEventListener('load',function(){ setTimeout(menu,500); });
  window.PYTABS={on:on,count:count,version:'1.0'};
})();
