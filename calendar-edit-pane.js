/* Calendar Edit Pane, Component v1.0 · Nov 29, 2026
   One shared file. Each page adds a small settings file (window.CALPANE_SETTINGS)
   and calls CalPane.open(anchorElement, {color, icon, onColor, onIcon, extras}).
   Master lives on the Project YOU site. Any copy elsewhere must be byte-identical;
   the nightly Components check compares them. Do not edit a copy, edit the master. */
(function(){
if(window.CalPane) return;
var VERSION='1.0';
function S(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'; }
var BASE={
  flight:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2.5 1.5V22l4-1 4 1v-1.5L13 19v-5.5z"/></svg>',
  drive:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 17h14v-5l-2-5H7L5 12v5zm2.5-1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM7 7h10l1.5 4h-13z"/></svg>',
  lodging:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2 11h3v9h6v-6h2v6h6v-9h3z"/></svg>',
  meal:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 2v8a2 2 0 0 1-2 2H5v10H3V2h1v8h1V2h1v8h1V2zm9 0c-2 0-4 2.5-4 6s1 5 2 6v8h2V2z"/></svg>',
  activity:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/><g stroke="currentColor" stroke-width="2"><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></g></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
};
var DEFAULT_ICONS=[
 ['flight','Plane',BASE.flight],['drive','Car',BASE.drive],['lodging','Home',BASE.lodging],['meal','Food',BASE.meal],['activity','Sun',BASE.activity],
 ['beach','Beach',S('M3 12a9 9 0 0 1 18 0z M12 12v7a2 2 0 0 1-4 0')],
 ['waves','Waves',S('M2 9q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0')],
 ['hike','Hike',S('M3 20l6-11 4 6 2-3 6 8z')],
 ['boat','Boat',S('M3 15h18l-2 5H5z M12 3v12 M12 4l6 9h-6')],
 ['music','Music',S('M9 18V5l11-2v13 M9 18a3 3 0 1 1-3-3 M20 16a3 3 0 1 1-3-3')],
 ['camera','Camera',S('M3 8h4l2-3h6l2 3h4v12H3z M12 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z')],
 ['drinks','Drinks',S('M4 4h16l-8 9z M12 13v7 M8 20h8')],
 ['star','Star',S('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z')],
 ['heart','Heart',S('M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z')],
 ['ticket','Ticket',S('M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z')],
 ['tree','Tree',S('M12 3l6 9h-3l4 6H5l4-6H6z M12 18v3')],
 ['shop','Shop',S('M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0')],
 ['gift','Gift',S('M3 9h18v4H3z M5 13h14v7H5z M12 9v11 M12 9S9 9 9 6.5 12 5 12 9z M12 9s3 0 3-2.5S12 5 12 9z')],
 ['mail','Mail',BASE.mail]
];
var DEFAULT_SWATCHES=[['#B5D4F4','Blue'],['#9FE1CB','Mint'],['#C0DD97','Green'],['#FAC775','Orange'],['#F5C4B3','Peach'],['#F4C0D1','Pink'],['#CECBF6','Lavender'],['#D3D1C7','Gray']];
var CSS='.cpn{position:fixed;z-index:9000;background:#fff;border:1px solid #e3e7ee;border-radius:14px;box-shadow:0 8px 24px rgba(31,42,68,.18);padding:8px 10px;display:none;width:258px;font-family:inherit;color:#1f2a44;font-size:13px;text-align:left}'+
'.cpn.show{display:block}.cpn *{box-sizing:border-box}'+
'.cpn .cpn-row{display:flex;flex-wrap:wrap;gap:7px;align-items:center}'+
'.cpn .cpn-lab{font-size:10px;color:#5b6472;margin:7px 0 4px;text-transform:uppercase;letter-spacing:.06em;font-weight:700}'+
'.cpn .cpn-sw{width:22px;height:22px;border-radius:50%;border:1px solid rgba(31,42,68,.25);cursor:pointer;padding:0;flex:none;position:relative;font-family:inherit}'+
'.cpn .cpn-sw.on{outline:2px solid #3f6f8f;outline-offset:1px}'+
'.cpn .cpn-sw.plus{background:conic-gradient(#f66,#fd6,#6d6,#6df,#96f,#f66);display:flex;align-items:center;justify-content:center}'+
'.cpn .cpn-sw.plus span{width:12px;height:12px;border-radius:50%;background:#fff;color:#1f2a44;font-size:12px;line-height:12px;font-weight:700;text-align:center}'+
'.cpn .cpn-sw.tool{background:#f1f3f6;color:#1f2a44;font-size:12px;display:flex;align-items:center;justify-content:center}'+
'.cpn .cpn-sw.tool svg{width:13px;height:13px}'+
'.cpn input[type=color]{position:absolute;opacity:0;pointer-events:none;width:0;height:0}'+
'.cpn .cpn-icrow{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}'+
'.cpn .cpn-ic{position:relative;width:24px;height:24px;border-radius:7px;border:1px solid #e3e7ee;background:#f7f9fc;color:#1f2a44;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;font-size:13px;font-weight:700;font-family:inherit}'+
'.cpn .cpn-ic svg{width:14px;height:14px}.cpn .cpn-ic.on{background:#3f6f8f;border-color:#3f6f8f;color:#fff}'+
'.cpn .cpn-emo{font-size:12px;line-height:1}'+
'.cpn .cpn-emoin{width:100%;margin-top:6px;border:1px solid #e3e7ee;border-radius:7px;padding:5px 7px;font-size:12px;font-family:inherit}'+
'.cpn .cpn-name{width:100%;border:1px solid #e3e7ee;border-radius:7px;padding:6px 8px;font-size:13px;font-family:inherit}'+
'.cpn [data-cpn-tip]::after{content:attr(data-cpn-tip);position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);background:#1f2a44;color:#fff;font-size:11px;font-weight:600;line-height:1.2;padding:5px 8px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:9001}'+
'.cpn [data-cpn-tip]:hover::after,.cpn [data-cpn-tip]:focus-visible::after{opacity:1}'+
'.cpn .cpn-ver{font-size:9.5px;color:#9aa6b4;text-align:right;margin-top:6px}';
var box=null, picker=null, cur=null, custom=null, loading=null;
function cfg(){ return window.CALPANE_SETTINGS||{}; }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function isHex(c){ return /^#[0-9a-f]{6}$/i.test(c||''); }
function tip(el,t){ el.setAttribute('data-cpn-tip',t); el.setAttribute('aria-label',t); }
function btn(cls,html,t){ var b=document.createElement('button'); b.type='button'; b.className=cls; if(html!=null) b.innerHTML=html; if(t) tip(b,t); return b; }
function lab(t){ var d=document.createElement('div'); d.className='cpn-lab'; d.textContent=t; return d; }
function row(){ var d=document.createElement('div'); d.className='cpn-row'; return d; }
function maxCustom(){ return cfg().maxCustom||8; }
function loadCustom(){
  if(custom) return Promise.resolve(custom);
  if(loading) return loading;
  var st=cfg().store;
  loading=Promise.resolve(st&&st.load?st.load():[]).then(function(l){ custom=(l||[]).filter(isHex).slice(0,maxCustom()); return custom; },function(){ custom=[]; return custom; });
  return loading;
}
function addCustom(c){
  c=c.toLowerCase();
  custom=[c].concat((custom||[]).filter(function(x){return x.toLowerCase()!==c;})).slice(0,maxCustom());
  var st=cfg().store; try{ if(st&&st.save) Promise.resolve(st.save(custom.slice())).catch(function(){}); }catch(e){}
}
function ensure(){
  if(box) return;
  var s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s);
  box=document.createElement('div'); box.className='cpn'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Edit color and icon');
  document.body.appendChild(box);
  ['mousedown','pointerdown','touchstart'].forEach(function(t){ box.addEventListener(t,function(e){ e.stopPropagation(); }); });
  box.addEventListener('click',function(e){ e.stopPropagation(); });
  picker=document.createElement('input'); picker.type='color';
  document.addEventListener('mousedown',close);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
  window.addEventListener('scroll',function(e){ if(box && !box.contains(e.target)) close(); },true);
  window.addEventListener('resize',close);
}
function close(){ if(box) box.classList.remove('show'); cur=null; }
function pick(c){ var o=cur; close(); if(o&&o.onColor) o.onColor(c); }
function iconHtml(val, fallback, icons){
  icons=icons||cfg().icons||DEFAULT_ICONS;
  if(val&&val.indexOf('e:')===0) return '<span class="cpn-emo">'+esc(val.slice(2))+'</span>';
  for(var i=0;i<icons.length;i++) if(icons[i][0]===val) return icons[i][2];
  return fallback||'';
}
function render(anchor){
  var o=cur, st=cfg();
  box.innerHTML=''; box.appendChild(picker);
  if(o.onRename){
    box.appendChild(lab(st.renameLabel||'Name'));
    var nm=document.createElement('input'); nm.className='cpn-name'; nm.value=o.name||''; nm.maxLength=80;
    nm.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter'){ var v=nm.value.trim(); var f=o.onRename; close(); f(v); } if(e.key==='Escape') close(); });
    box.appendChild(nm);
  }
  if(o.onColor){
    box.appendChild(lab(st.colorLabel||'Color'));
    var sws=st.swatches||DEFAULT_SWATCHES;
    var groups=Array.isArray(sws[0]&&sws[0].list)?sws:[{list:sws}];
    groups.forEach(function(g,gi){
      if(gi>0 && g.label) box.appendChild(lab(g.label));
      var r=row(); box.appendChild(r);
      g.list.forEach(function(x){ r.appendChild(sw(x[0],x[1])); });
    });
    if(custom&&custom.length){
      box.appendChild(lab(st.customLabel||'Your colors'));
      var r2=row(); box.appendChild(r2);
      custom.forEach(function(c){ r2.appendChild(sw(c,'Your color')); });
    }
    box.appendChild(lab('More'));
    var r3=row(); box.appendChild(r3);
    var plus=btn('cpn-sw plus','<span>+</span>','Pick any color');
    plus.addEventListener('click',function(){ picker.value=isHex(o.color)?o.color:'#7dcaff'; picker.click(); });
    picker.onchange=function(){ var c=picker.value; if(!cur) return; addCustom(c); pick(c); };
    r3.appendChild(plus);
    if(window.EyeDropper && st.eyedropper!==false){
      var ed=btn('cpn-sw tool',S('M14 4l6 6 M17 7l-9.5 9.5L4 20l3.5-3.5 M11 5l8 8 M5 19l2-2'),'Pick a color from the screen');
      ed.addEventListener('click',function(){
        var keep=cur; box.style.visibility='hidden';
        new window.EyeDropper().open().then(function(res){ box.style.visibility=''; cur=keep; var c=(res&&res.sRGBHex||'').toLowerCase(); if(isHex(c)){ addCustom(c); pick(c); } },
          function(){ box.style.visibility=''; cur=keep; });
      });
      r3.appendChild(ed);
    }
    (o.extras||[]).forEach(function(x){
      var b=btn('cpn-sw tool'+(x.cls?' '+x.cls:''),x.html,x.tip);
      b.addEventListener('click',function(){ var f=x.onClick, keep=cur; if(x.keepOpen!==true) close(); f&&f(keep); });
      r3.appendChild(b);
    });
    var rs=btn('cpn-sw tool','&#8634;',st.resetTip||'Back to original');
    rs.addEventListener('click',function(){ var f=o.onReset; if(f){ close(); f(); } else pick(null); });
    r3.appendChild(rs);
  }
  if(o.onIcon){
    box.appendChild(lab(st.iconLabel||'Icon in front'));
    var ir=document.createElement('div'); ir.className='cpn-icrow'; box.appendChild(ir);
    var icons=o.icons||st.icons||DEFAULT_ICONS, ci=o.icon||'';
    function addIc(val,name,html){ var b=btn('cpn-ic'+(ci===val?' on':''),html,name); b.addEventListener('click',function(){ var f=o.onIcon; close(); f(val||null); }); ir.appendChild(b); }
    addIc('',st.autoIconTip||'Auto','A');
    icons.forEach(function(x){ addIc(x[0],x[1],x[2]); });
    var emo=document.createElement('input'); emo.className='cpn-emoin'; emo.maxLength=8; emo.placeholder='Or type any emoji, then Enter';
    if(ci.indexOf('e:')===0) emo.value=ci.slice(2);
    emo.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter'){ var v=emo.value.trim(); var f=o.onIcon; close(); f(v?'e:'+v:null); } });
    box.appendChild(emo);
  }
  var v=document.createElement('div'); v.className='cpn-ver'; v.textContent='Edit pane v'+VERSION+(st.id?' · '+st.id:''); box.appendChild(v);
  function sw(c,name){
    var b=btn('cpn-sw',null,name||'Color'); b.style.background=c;
    if((o.color||'').toLowerCase()===c.toLowerCase()) b.classList.add('on');
    b.addEventListener('click',function(){ pick(c); });
    return b;
  }
  box.classList.add('show');
  var r=anchor.getBoundingClientRect(), w=box.offsetWidth, h=box.offsetHeight;
  var left=Math.max(8,Math.min(r.left,window.innerWidth-w-8));
  var top=r.bottom+6; if(top+h>window.innerHeight-8) top=Math.max(8,r.top-h-6);
  box.style.left=left+'px'; box.style.top=top+'px';
}
function open(anchor,opts){
  ensure(); cur=opts||{};
  if(custom){ render(anchor); return; }
  render(anchor);
  loadCustom().then(function(){ if(cur===opts) render(anchor); });
}
window.CalPane={version:VERSION,open:open,close:close,iconHtml:iconHtml,ICONS:DEFAULT_ICONS,inkFor:function(hex){
  var m=/^#?([0-9a-f]{6})$/i.exec(hex||''); if(!m) return '#1f2a44';
  var n=parseInt(m[1],16),l=(0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255; return l>0.6?'#1f2a44':'#ffffff';
},preload:loadCustom};
})();
