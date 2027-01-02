/* master-plan-bridge.js - Project YOU - v1.0 - Jan 2, 2027
   Lets the Master plan pages run inside Project YOU. They were written for a claude.ai page with its own
   private storage; this file gives them the same storage calls over Scott's private tables instead
   (mp_docs for saved answers, mp_pages for the pages). Both tables answer only his sign-in.
   No Master plan content is in this file or anywhere else on the public site. */
(function(){
  'use strict';
  var HOST='https://arnjntspmrhigodlssbn.supabase.co/rest/v1/';
  var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM';
  var OLD=/^https:\/\/claude\.ai\/(?:code\/)?artifact\/(?:GQiFNCkPLwvKqW3DEZyNkn|7cc89b3c-d732-4a82-91d2-0ebc979c7ebf)\/?/;
  var FILE=(new URLSearchParams(location.search).get('f')||'index.html');
  if(!/^[a-z0-9-]+\.html$/.test(FILE)) FILE='index.html';

  /* my-sign-in.js swaps the public key for his sign-in on every one of these calls */
  function call(path,opt){
    opt=opt||{}; var h={apikey:KEY,Authorization:'Bearer '+KEY};
    for(var k in opt.headers||{}) h[k]=opt.headers[k];
    return fetch(HOST+path,{method:opt.method||'GET',headers:h,body:opt.body,cache:'no-store'}).then(function(r){
      if(!r.ok){ var e=new Error('storage '+r.status); e.status=r.status; throw e; }
      return opt.method==='POST'?r:r.json();
    });
  }
  function snap(path,row){
    var id=path.split('/').pop(), d=row?row.data:undefined;
    return {id:id,exists:!!row,data:function(){ return d===undefined?undefined:JSON.parse(JSON.stringify(d)); },metadata:{fromCache:false}};
  }
  var subs={}, seen={}, timer=0;
  function tell(path,row){ seen[path]=row?row.version:0; (subs[path]||[]).slice().forEach(function(f){ try{ f(snap(path,row)); }catch(e){ console.error(e); } }); }
  function read(path){ return call('mp_docs?select=path,data,version&retired_at=is.null&path=eq.'+encodeURIComponent(path)).then(function(a){ return a[0]||null; }); }
  function poll(){
    var all=Object.keys(subs).filter(function(p){ return subs[p].length; }); if(!all.length||document.hidden) return;
    call('mp_docs?select=path,version&retired_at=is.null&path=in.('+all.map(function(p){ return '"'+encodeURIComponent(p)+'"'; }).join(',')+')').then(function(rows){
      var v={}; rows.forEach(function(r){ v[r.path]=r.version; });
      all.forEach(function(p){ if(seen[p]!==undefined&&(v[p]||0)!==seen[p]) read(p).then(function(r){ tell(p,r); }).catch(function(){}); });
    }).catch(function(){});
  }
  function doc(path){
    return {
      id:path.split('/').pop(), path:path,
      get:function(){ return read(path).then(function(r){ return snap(path,r); }); },
      set:function(obj){
        var copy=JSON.parse(JSON.stringify(obj));
        return call('mp_docs?on_conflict=path&select=version',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},
          body:JSON.stringify({path:path,data:copy,retired_at:null})}).then(function(r){ return r.json(); }).then(function(a){
            if(!a.length) throw new Error('not saved');
            if(subs[path]) tell(path,{data:copy,version:a[0].version}); });
      },
      onSnapshot:function(fn,bad){
        (subs[path]=subs[path]||[]).push(fn);
        read(path).then(function(r){ seen[path]=r?r.version:0; fn(snap(path,r)); }).catch(function(e){ if(bad) bad(e); });
        if(!timer) timer=setInterval(poll,30000);
        return function(){ subs[path]=subs[path].filter(function(f){ return f!==fn; }); };
      }
    };
  }
  var db={doc:doc,collection:function(name){ return {doc:function(id){ return doc(name+'/'+id); },
    get:function(){ return call('mp_docs?select=path,data,version&retired_at=is.null&order=path&path=like.'+encodeURIComponent(name)+'/*').then(function(rows){
      var d=rows.map(function(r){ return snap(r.path,r); }); return {docs:d,empty:!d.length,size:d.length,forEach:function(f){ d.forEach(f); }}; }); }}; }};

  /* Speak buttons: the browser's own dictation, the same one Todays Tasks uses */
  function dictation(){
    var R=window.SpeechRecognition||window.webkitSpeechRecognition; if(!R) return null;
    var part=[],fin=[],st=[],rec=null;
    function say(l,x){ l.forEach(function(f){ f(x); }); }
    return {onPartial:function(f){ part.push(f); },onFinal:function(f){ fin.push(f); },onState:function(f){ st.push(f); },
      start:function(){ return new Promise(function(ok,no){
        rec=new R(); rec.continuous=true; rec.interimResults=true; rec.lang='en-US';
        rec.onstart=function(){ say(st,{state:'listening'}); ok(); };
        rec.onresult=function(e){ for(var i=e.resultIndex;i<e.results.length;i++){ var t=e.results[i][0].transcript.trim(); say(e.results[i].isFinal?fin:part,{text:t}); } };
        rec.onerror=function(e){ no(new Error(e.error==='not-allowed'?'dismissed':e.error)); };
        rec.onend=function(){ say(st,{state:'idle'}); };
        rec.start(); }); },
      stop:function(){ if(rec) rec.stop(); return Promise.resolve(); }};
  }
  window.claude={use:function(what){ return Promise.resolve(what==='db'?db:what==='dictation'?dictation():null); }};

  /* ---- moving between the Master plan's own pages ---- */
  function place(v){
    v=String(v); var m, rest;
    if(OLD.test(v)) v=v.replace(OLD,'')||'index.html';
    if(v.charAt(0)==='#') return {f:FILE,h:v};
    m=/^(?:\.\/)?([a-z0-9-]+\.html)?(#.*)?$/.exec(v); if(!m) return null;
    return {f:m[1]||FILE,h:m[2]||''};
  }
  function url(p){ return 'master-plan-view.html?f='+p.f+p.h; }
  function go(v){
    var p=place(v); if(!p){ location.href=v; return; }
    if(p.f===FILE&&p.h) location.hash=p.h; else if(p.f===FILE) location.reload(); else location.href=url(p);
  }
  Object.defineProperty(window,'__mpHref',{configurable:true,set:go,get:function(){ return location.href; }});
  window.__mpGo=go; window.__mpPath='/'+FILE;
  function note(){ try{ if(parent!==window) parent.postMessage({mpAt:{f:FILE,h:location.hash}},location.origin); }catch(e){} }
  /* Writing the page into this window clears earlier listeners, so this runs again from inside it. */
  window.__mpStart=function(){
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
      var h=a.getAttribute('href'); if(h.charAt(0)==='#') return;
      var p=place(h); if(!p) return;
      e.preventDefault();
      if(e.metaKey||e.ctrlKey||e.shiftKey){ window.open('master-plan.html#'+p.f+(p.h?'/'+p.h.slice(1):'')); return; }
      go(h);
    });
    window.addEventListener('hashchange',note);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) poll(); });
    window.addEventListener('focus',poll);
    note();
  };
  var FIT='<style>.l-tlnav{display:none!important}</style>';
  function fix(html){
    html=html.replace(/\blocation\.pathname\b/g,'__mpPath').replace(/\blocation\.href\s*=(?!=)/g,'window.__mpHref=').replace(/\blocation\.replace\(/g,'window.__mpGo(');
    var add='<script>__mpStart()<\/script>'+FIT;
    return /<head[^>]*>/i.test(html)?html.replace(/<head[^>]*>/i,function(x){ return x+add; }):add+html;
  }
  /* The pages are big. The frame around this one keeps each for 10 minutes, so going back is instant. */
  var store; try{ store=parent!==window&&parent.__mpCache; }catch(e){}
  store=store||{};
  function load(f){
    var c=store[f]; if(c&&Date.now()-c.t<6e5) return Promise.resolve(c.h);
    return call('mp_pages?select=html&path=eq.'+encodeURIComponent(f)).then(function(a){ if(!a.length) throw new Error('none'); store[f]={t:Date.now(),h:a[0].html}; return a[0].html; });
  }
  window.__mpOpen=function(){
    /* wait until this small page has finished arriving, or the new page would be added under it */
    var ready=document.readyState==='loading'?new Promise(function(ok){ document.addEventListener('DOMContentLoaded',function(){ setTimeout(ok,0); }); }):Promise.resolve();
    Promise.all([load(FILE),ready]).then(function(x){ var html=x[0];
      html=fix(html); document.open(); document.write(html); document.close();
      setTimeout(function(){ ['index.html','diary.html','boards.html'].reduce(function(q,f){ return q.then(function(){ return f===FILE?0:load(f); }); },Promise.resolve()).catch(function(){}); },2500);
    }).catch(function(e){
      var m=document.getElementById('mpmsg'); if(!m) return;
      m.textContent=e.status===401||e.message==='none'?'The Master plan is private. Sign in at the top of this page, or on Todays Tasks, to open it.':'The Master plan did not load. Check your connection, then reload this page.';
      if(e.message==='none'&&window.__mySignIn&&window.__mySignIn.signedIn()) m.textContent='This sign-in cannot open the Master plan.';
      if(e.status!==401){ var b=document.createElement('button'); b.type='button'; b.textContent='Try again'; b.onclick=function(){ location.reload(); }; m.appendChild(document.createElement('br')); m.appendChild(b); }
    });
  };
})();
