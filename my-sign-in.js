/* my-sign-in.js - Project YOU - v1.1 - Dec 30, 2026
   One home for "read my private data with my sign-in".
   Many pages and small helpers ask the database for data with only the site's public key.
   Scott is locking his private tables to his own sign-in, so those requests must carry it.
   This file adds the saved sign-in to any database request that has only the public key.
   - Signed out: requests go out exactly as before.
   - A request that already carries a sign-in is left alone.
   - Page storage (pages, treadwell_pages, wizard_questions, sm_stage) answers only the public key, so it is skipped.
   - A page with data-ask on this script tag shows a small sign-in bar when the database refuses it.
   - v1.1: private photos. The photo folders answer only his sign-in, but pages still write the plain address
     (.../object/public/meals/x.jpg). This file swaps each one for a private link that works for a day,
     wherever it appears: pictures, links and backgrounds. Signed out, nothing is swapped and no photo opens.
     photo_thumbs holds small copies for the Annual Calendar; a missing one is made here from the full photo.
   Load it in the <head>, before anything that fetches. nav-config.js loads it on every other page. */
(function(){
  'use strict';
  if(window.__mySignIn) return;
  var HOST='https://arnjntspmrhigodlssbn.supabase.co', STORE='sb-arnjntspmrhigodlssbn-auth-token';
  var SKIP=/\/rest\/v1\/(pages|treadwell_pages|wizard_questions|sm_stage)(\?|$)/;
  var USE=/^https:\/\/arnjntspmrhigodlssbn\.supabase\.co\/(rest\/v1\/|storage\/v1\/object\/(?!public\/))/;
  var realFetch=window.fetch.bind(window), me=document.currentScript;
  var ASK=!!(me&&me.hasAttribute('data-ask')), lastKey='', shown=false, busy=null;

  function read(){ try{ var s=JSON.parse(localStorage.getItem(STORE)); return s&&s.access_token?s:null; }catch(e){ return null; } }
  function fresh(s){ return s&&s.expires_at&&s.expires_at*1000>Date.now()+30000; }
  function save(s){ if(!s.expires_at) s.expires_at=Math.floor(Date.now()/1000)+(s.expires_in||3600); localStorage.setItem(STORE,JSON.stringify(s)); }

  /* Same lock name the sign-in library uses, so two tabs never renew at the same moment. */
  function locked(fn){ return navigator.locks&&navigator.locks.request ? navigator.locks.request('lock:'+STORE,fn) : fn(); }
  function renew(key){
    if(busy) return busy;
    busy=locked(function(){
      var s=read(); if(!s||fresh(s)) return s;
      return realFetch(HOST+'/auth/v1/token?grant_type=refresh_token',{method:'POST',
        headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})})
        .then(function(r){ return r.ok?r.json():null; })
        .then(function(n){ if(n&&n.access_token){ save(n); return n; } return null; });
    }).catch(function(){ return null; }).then(function(s){ busy=null; return s; });
    return busy;
  }
  function session(key){ var s=read(); if(!s) return Promise.resolve(null); return fresh(s)?Promise.resolve(s):renew(key); }

  window.fetch=function(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||String(input);
    if(ONE.test(url)&&!(init&&init.method&&init.method!=='GET')) return session(PUB).then(function(s){
      return s?realFetch(url.replace('/object/public/','/object/authenticated/'),{headers:heads(s)}):realFetch(input,init); });
    if(!USE.test(url)||SKIP.test(url)) return realFetch(input,init);
    var isReq=typeof Request!=='undefined'&&input instanceof Request;
    var h=new Headers((init&&init.headers)||(isReq?input.headers:undefined));
    var key=h.get('apikey')||'', auth=(h.get('Authorization')||'').replace(/^Bearer\s+/i,'');
    if(key) lastKey=key;
    if(!key||(auth&&auth!==key)) return realFetch(input,init);
    return session(key).then(function(s){
      if(!s) return realFetch(input,init);
      h.set('Authorization','Bearer '+s.access_token);
      return realFetch(input,Object.assign({},init,{headers:h}));
    }).then(function(r){ if(r.status===401) refused(); return r; });
  };

  /* ---- private photos ---- */
  var PUB='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM', FOLD='photobooth|meals|board_tiles|safari_photos|social_photos|todo_photos|photo_thumbs';
  var PRE=HOST+'/storage/v1/object/public/', ONE=new RegExp('^'+PRE.replace(/[.]/g,'\\.')+'('+FOLD+')/([^?#]+)');
  var ANY=new RegExp(PRE.replace(/[.]/g,'\\.')+'(?:'+FOLD+')/[^\\s"\'()<>]+','g');
  var BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var CACHE='py-photo-links', links={}, wait={}, timer=0, waiting=[];
  try{ links=JSON.parse(localStorage.getItem(CACHE))||{}; }catch(e){}
  function known(u){ var k=links[u]; return k&&k[1]>Date.now()?k[0]:null; }
  function part(u){ var m=ONE.exec(u); if(!m) return null; try{ return {b:m[1],p:decodeURIComponent(m[2])}; }catch(e){ return {b:m[1],p:m[2]}; } }
  function keep(){
    var now=Date.now(), a=Object.keys(links).filter(function(u){ return links[u][1]>now; });
    if(a.length>1500){ a.sort(function(x,y){ return links[y][1]-links[x][1]; }); a.length=1000; }
    var o={}; a.forEach(function(u){ o[u]=links[u]; }); links=o;
    try{ localStorage.setItem(CACHE,JSON.stringify(o)); }catch(e){}
  }
  function heads(s,more){ var h={apikey:PUB,Authorization:'Bearer '+s.access_token}; for(var k in more||{}) h[k]=more[k]; return h; }
  function sign(s,b,paths){
    return realFetch(HOST+'/storage/v1/object/sign/'+b,{method:'POST',headers:heads(s,{'Content-Type':'application/json'}),
      body:JSON.stringify({expiresIn:86400,paths:paths})}).then(function(r){ return r.ok?r.json():[]; }).catch(function(){ return []; });
  }
  function ask(u){ if(wait[u]===undefined){ wait[u]=1; if(!timer) timer=setTimeout(send,15); } }
  function send(){
    timer=0; var by={}, n=0;
    Object.keys(wait).forEach(function(u){ if(wait[u]!==1) return; var p=part(u); if(!p){ wait[u]=0; return; }
      wait[u]=2; (by[p.b]=by[p.b]||[]).push({u:u,p:p.p}); n++; });
    if(!n) return;
    session(PUB).then(function(s){
      Object.keys(by).forEach(function(b){
        for(var i=0;i<by[b].length;i+=200) (function(some){
          (s?sign(s,b,some.map(function(x){ return x.p; })):Promise.resolve([])).then(function(rows){
            var got={}, until=Date.now()+20*3600e3, lost=[];
            (rows||[]).forEach(function(r){ if(r&&r.signedURL) got[r.path]=HOST+'/storage/v1'+r.signedURL; });
            some.forEach(function(x){ if(got[x.p]){ links[x.u]=[got[x.p],until]; delete wait[x.u]; } else { wait[x.u]=0; lost.push(x); } });
            keep(); settle();
            if(b==='photo_thumbs'&&s){ scan(document); if(rows&&rows.length) make(s,lost); }
          });
        })(by[b].slice(i,i+200));
      });
    });
  }
  /* small copies, made once: 96 by 96, cut from the middle of the full photo */
  function make(s,list){
    var x=list.shift(); if(!x) return;
    realFetch(HOST+'/storage/v1/object/authenticated/photobooth/'+x.p.split('/').map(encodeURIComponent).join('/'),{headers:heads(s)})
      .then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(createImageBitmap).then(function(im){
        var c=document.createElement('canvas'), d=Math.min(im.width,im.height); c.width=c.height=96;
        var g=c.getContext('2d'); g.imageSmoothingQuality='high';
        g.drawImage(im,(im.width-d)/2,(im.height-d)/2,d,d,0,0,96,96);
        return new Promise(function(y){ c.toBlob(y,'image/jpeg',.8); });
      }).then(function(b){
        return realFetch(HOST+'/storage/v1/object/photo_thumbs/'+x.p.split('/').map(encodeURIComponent).join('/'),
          {method:'POST',headers:heads(s,{'Content-Type':'image/jpeg','cache-control':'max-age=31536000'}),body:b});
      }).then(function(r){ if(r.ok){ delete wait[x.u]; ask(x.u); } }).catch(function(){}).then(function(){ make(s,list); });
  }
  /* put the private link where the plain address was, unless the page has changed it meanwhile */
  function put(el,at,v){ if(el.getAttribute(at)!==v) el.setAttribute(at,v); }
  function swap(el,at){
    var v=el.getAttribute(at); if(!v||v.indexOf('/storage/v1/object/public/')<0) return;
    if(!read()) return;
    var all=v.match(ANY); if(!all) return;
    var miss=all.filter(function(u){ return !known(u)&&wait[u]!==0; });
    if(!miss.length){ put(el,at,v.replace(ANY,function(u){ return known(u)||u; })); return; }
    miss.forEach(ask);
    var hold=at==='href'?v:v.replace(ANY,BLANK); if(at!=='href') put(el,at,hold);
    waiting.push({el:el,at:at,v:v,hold:hold,all:all});
  }
  function settle(){
    waiting=waiting.filter(function(w){
      if(w.all.some(function(u){ return !known(u)&&wait[u]!==0; })) return true;
      if(w.el.getAttribute(w.at)===w.hold) put(w.el,w.at,w.v.replace(ANY,function(u){ return known(u)||u; }));
      return false;
    });
  }
  var LOOK='img[src*="/object/public/"],a[href*="/object/public/"],[style*="/object/public/"]';
  function visit(el){ if(el.nodeType!==1) return;
    if(el.tagName==='IMG') swap(el,'src'); else if(el.tagName==='A') swap(el,'href');
    if(el.hasAttribute('style')) swap(el,'style'); }
  function scan(root){ if(root.nodeType===1) visit(root); if(root.querySelectorAll) [].forEach.call(root.querySelectorAll(LOOK),visit); }
  function watch(root){
    scan(root);
    new MutationObserver(function(ms){ ms.forEach(function(m){
      if(m.type==='attributes'){ var t=m.target; if(m.attributeName==='style'||(t.tagName==='IMG'&&m.attributeName==='src')||(t.tagName==='A'&&m.attributeName==='href')) swap(t,m.attributeName); }
      else [].forEach.call(m.addedNodes,scan);
    }); }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src','href','style']});
  }
  if(window.MutationObserver) watch(document);

  function refused(){
    if(!ASK||shown||read()&&fresh(read())) return; shown=true;
    var go=function(){
      var b=document.createElement('form'); b.id='mysignin'; b.setAttribute('aria-label','Sign in');
      b.style.cssText='position:sticky;top:0;z-index:9999;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;background:#1f2a44;color:#fff;padding:8px 14px;font:14px/1.4 Arial,Helvetica,sans-serif';
      b.innerHTML='<b>Sign in to see your data on this page.</b>'
        +'<input type="email" name="email" autocomplete="username" placeholder="Email" aria-label="Email" required>'
        +'<input type="password" name="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required>'
        +'<button type="submit">Sign in</button><span role="status"></span>';
      [].forEach.call(b.querySelectorAll('input'),function(i){ i.style.cssText='font:16px Arial,sans-serif;padding:5px 9px;border:1px solid #8a93a5;border-radius:6px;background:#fff;color:#1f2a44;width:190px;max-width:100%'; });
      b.querySelector('button').style.cssText='font:700 14px Arial,sans-serif;padding:7px 14px;border:0;border-radius:6px;background:#8fc1de;color:#14203a;cursor:pointer';
      b.onsubmit=function(e){
        e.preventDefault(); var say=b.querySelector('span'); say.textContent='Signing in...';
        realFetch(HOST+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:lastKey,'Content-Type':'application/json'},
          body:JSON.stringify({email:b.email.value.trim(),password:b.password.value})})
        .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
        .then(function(x){ if(x.ok&&x.j.access_token){ save(x.j); location.reload(); } else say.textContent='That did not work. Check the email and password.'; })
        .catch(function(){ say.textContent='No connection. Try again.'; });
      };
      document.body.insertBefore(b,document.body.firstChild);
    };
    if(document.body) go(); else document.addEventListener('DOMContentLoaded',go);
  }
  window.__mySignIn={version:'1.1',signedIn:function(){ return !!read(); }};
})();
