/* this-week-panel.js v1.0, Dec 1, 2026, Scott: the This Week meet-ups panel (Confirmed + Waiting on a reply),
   shared so any page can mount it. Reads and writes the SAME saved list as the habits dashboard (table
   social_bullpen, kind 'now'), so a change on either page shows on the other. It refreshes itself every
   20 seconds, whenever the tab comes back into view, and right after its own saves.
   Use: PYThisWeek.mount(hostElement, {sb: supabaseClient, follow: elementWhoseVisibilityToMatch}) */
(function(){
'use strict';
if(window.PYThisWeek) return;
var DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
var GC={}; /* group dot colours are a dashboard detail; one calm grey dot here */
var CSS=''+
'.ptw{margin:0 0 14px;border:1.5px dashed #c9d2dc;border-radius:18px;background:#fafbfd;padding:14px 16px 16px;font-family:inherit}'+
'.ptw *{box-sizing:border-box}'+
'.ptw-hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}'+
'.ptw-hd h4{margin:0;font-size:17px;font-weight:800;color:#1b2237}'+
'.ptw-upd{font-size:10.5px;color:#9aa5b3;margin-left:2px}'+
'.ptw-sp{flex:1}'+
'.ptw-add{font:inherit;font-size:13px;font-weight:800;color:#3f6786;background:#fff;border:1.5px dashed #aab6c3;border-radius:20px;padding:6px 16px;cursor:pointer}'+
'.ptw-addbox{display:none;gap:6px;align-items:center;margin:0 0 10px}'+
'.ptw-addbox.open{display:flex}'+
'.ptw-addbox input{flex:1;min-width:0;font:inherit;font-size:13px;padding:6px 10px;border:1px solid #c9d2dc;border-radius:10px}'+
'.ptw-addbox button{font:inherit;font-size:12px;font-weight:800;border:1px solid #3f6786;background:#3f6786;color:#fff;border-radius:10px;padding:6px 12px;cursor:pointer}'+
'.ptw-lanes{display:flex;gap:0}'+
'.ptw-lane{padding:2px 12px 6px 0;min-height:60px}'+
'.ptw-lane.l{flex:0 0 26%;border-right:1.5px dotted #c9d2dc;margin-right:12px}'+
'.ptw-lane.m{flex:1}'+
'.ptw-lane.over{background:#eef3f8;border-radius:10px}'+
'.ptw-lab{font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#9aa5b3;margin-bottom:8px}'+
'.ptw-row{display:flex;flex-direction:column;gap:8px;align-items:flex-start}'+
'.ptw-none{font-size:14px;color:#c0c8d2}'+
'.ptw-chip{position:relative;display:inline-flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #e1e6ec;border-radius:22px;padding:9px 12px;font-size:15px;color:#1b2237;cursor:grab;max-width:100%}'+
'.ptw-chip.seen{background:#fff7cc;border-color:#ecd86a}'+
'.ptw-chip.dragging{opacity:.4}'+
'.ptw-dot{width:11px;height:11px;border-radius:50%;background:#d5dbe3;flex:0 0 auto}'+
'.ptw-tk{color:#7a6a00;font-weight:800}'+
'.ptw-day{position:relative;display:inline-block}'+
'.ptw-daybtn{font:inherit;font-size:12.5px;font-weight:800;color:#9aa5b3;background:#fff;border:1.5px dashed #c9d2dc;border-radius:20px;padding:4px 11px;cursor:pointer}'+
'.ptw-day.set .ptw-daybtn{color:#3f6786;border:1.5px solid #3f6786;border-style:solid}'+
'.ptw-menu{display:none;position:absolute;z-index:30;top:100%;left:0;margin-top:4px;background:#fff;border:1px solid #c9d2dc;border-radius:12px;padding:6px;box-shadow:0 6px 18px rgba(20,30,50,.14);white-space:nowrap}'+
'.ptw-day.open .ptw-menu{display:flex;flex-wrap:wrap;gap:4px;width:210px}'+
'.ptw-menu button{font:inherit;font-size:12px;font-weight:700;border:1px solid #d5dbe3;background:#fff;border-radius:9px;padding:4px 8px;cursor:pointer}'+
'.ptw-menu button.on{background:#3f6786;color:#fff;border-color:#3f6786}'+
'.ptw-x{font:inherit;font-size:16px;line-height:1;color:#9aa5b3;background:none;border:none;cursor:pointer;padding:0 2px}'+
'.ptw-x:hover{color:#c0392b}'+
'.ptw-nv{text-decoration:underline}'+
'.ptw-say{font-size:10.5px;color:#9aa5b3;margin-top:6px;min-height:13px}';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function todayYmd(){return (window.PY&&PY.today)?PY.today():new Date().toISOString().slice(0,10);}
function addDays(ymd,n){var p=ymd.split('-').map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]+n));return d.toISOString().slice(0,10);}
function mondayOf(ymd){var p=ymd.split('-').map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay();return addDays(ymd,-((d+6)%7));}
function norm(n){return String(n||'').trim().toLowerCase().replace(/\s+/g,' ');}
function etStamp(){try{return new Date().toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).replace(' AM','am').replace(' PM','pm')+' EST';}catch(e){return '';}}

function mount(host,opts){
  opts=opts||{}; var sb=opts.sb; if(!host||!sb) return;
  if(!document.getElementById('ptw-css')){var st=document.createElement('style');st.id='ptw-css';st.textContent=CSS;document.head.appendChild(st);}
  var S={ws:null,rows:[],never:[],seen:{},busy:false,say:''};
  host.innerHTML='<div class="ptw"><div class="ptw-hd"><h4>This Week</h4><span class="ptw-upd" id="ptwUpd"></span><span class="ptw-sp"></span>'+
    '<button type="button" class="ptw-add" id="ptwAdd">+ Add</button></div>'+
    '<div class="ptw-addbox" id="ptwBox"><input type="text" id="ptwIn" placeholder="Who are you seeing?" autocomplete="off"><button type="button" id="ptwGo">Add</button></div>'+
    '<div class="ptw-lanes" id="ptwLanes"></div><div class="ptw-say" id="ptwSay"></div></div>';
  var $=function(id){return host.querySelector('#'+id);};
  function say(t){S.say=t;var e=$('ptwSay');if(e)e.textContent=t;}
  function userBusy(){return !!(host.querySelector('.ptw-chip.dragging')||host.querySelector('.ptw-day.open')||document.activeElement===$('ptwIn'));}

  async function load(force){
    if(S.busy||(!force&&userBusy())) return; S.busy=true;
    try{
      S.ws=mondayOf(todayYmd());
      var a=await sb.from('social_bullpen').select('week_start,kind,person,state,day_tag,item_type,ev_kind,ev_with,ev_logged_on').eq('week_start',S.ws).eq('kind','now');
      var n=await sb.from('social_bullpen').select('person').eq('kind','never');
      var c=await sb.from('connections').select('person,happened_on,superseded').gte('happened_on',S.ws).limit(1000);
      if(a.error) throw a.error;
      S.rows=a.data||[]; S.never=(n.data||[]).map(function(r){return norm(r.person);});
      S.seen={}; (c.data||[]).forEach(function(r){ if(r.superseded) return; var k=norm(r.person); if(!S.seen[k]||S.seen[k]<r.happened_on) S.seen[k]=r.happened_on; });
      render(); var u=$('ptwUpd'); if(u) u.textContent='Updated '+etStamp();
    }catch(e){ say('Could not refresh: '+(e.message||e)); }
    S.busy=false;
  }
  function chip(r){
    var st=r.state, isEv=r.item_type==='event';
    var seen=isEv?(r.ev_logged_on||null):(S.seen[norm(r.person)]||null);
    var showDay=!seen;
    var day=r.day_tag||null;
    var opts2=DAYS.map(function(d){return '<button type="button" class="'+(d===day?'on':'')+'" data-pick="'+d+'">'+d+'</button>';}).join('')+(day?'<button type="button" data-pick="">Clear day</button>':'');
    return '<span class="ptw-chip'+(seen?' seen':'')+'" draggable="true" data-n="'+esc(r.person)+'" data-st="'+esc(st)+'"'+(seen?' title="You logged this on '+esc(seen)+'"':'')+'>'+
      '<span class="ptw-dot"></span>'+(isEv?'🎫 ':'')+esc(r.person)+
      (seen?' <span class="ptw-tk">✓</span>':'')+
      (showDay?'<span class="ptw-day'+(day?' set':'')+'"><button type="button" class="ptw-daybtn" data-daytoggle>'+esc(day||'+ day')+'</button><span class="ptw-menu">'+opts2+'</span></span>':'')+
      '<button type="button" class="ptw-x" title="Not this week" data-x>&times;</button>'+
      (seen?'':'<button type="button" class="ptw-x ptw-nv" title="Never suggest again" data-never>⊘</button>')+
      '</span>';
  }
  function render(){
    var live=S.rows.filter(function(r){return r.state!=='hidden'&&S.never.indexOf(norm(r.person))<0;});
    var conf=live.filter(function(r){return r.state==='confirmed';}).sort(function(a,b){
      var sa=(a.item_type==='event'?a.ev_logged_on:S.seen[norm(a.person)])?1:0, sb2=(b.item_type==='event'?b.ev_logged_on:S.seen[norm(b.person)])?1:0; return sa-sb2;});
    var wait=live.filter(function(r){return r.state==='asked';});
    /* a name he has already logged this week shows in Confirmed with a tick, like the dashboard */
    var lane=function(cls,st,lab,rows,empty){return '<div class="ptw-lane '+cls+'" data-state="'+st+'"><div class="ptw-lab">'+lab+'</div><div class="ptw-row">'+(rows.length?rows.map(chip).join(''):'<span class="ptw-none">'+empty+'</span>')+'</div></div>';};
    $('ptwLanes').innerHTML=lane('l','confirmed','Confirmed',conf,'drop a name here')+lane('m','asked','Waiting on a reply',wait,'nobody asked yet');
    say(S.say);
  }
  function find(name){return S.rows.filter(function(r){return r.person===name;})[0];}
  async function place(name,state,extra){
    var old=find(name)||{}; var now=new Date().toISOString();
    var row={week_start:S.ws,kind:'now',person:name,state:state,updated_at:now};
    if(old.item_type==='event'){row.item_type='event';row.ev_kind=old.ev_kind||null;row.ev_with=old.ev_with||null;row.ev_logged_on=old.ev_logged_on||null;}
    row.day_tag=(extra&&'day_tag' in extra)?extra.day_tag:(old.day_tag||null);
    S.rows=S.rows.filter(function(r){return r.person!==name;}); S.rows.push(row); render(); say('Saving...');
    await sb.from('social_bullpen').delete().eq('person',name).neq('kind','never').neq('week_start',S.ws);
    if(old.kind&&old.kind!=='now') await sb.from('social_bullpen').delete().eq('week_start',S.ws).eq('kind',old.kind).eq('person',name);
    var res=await sb.from('social_bullpen').upsert(row,{onConflict:'week_start,kind,person'});
    say(res.error?('Could not save: '+res.error.message):'Saved'); if(res.error) load(true);
  }
  async function setDay(name,day){
    var r=find(name); if(!r) return; r.day_tag=day||null; render(); say('Saving...');
    var res=await sb.from('social_bullpen').update({day_tag:day||null,updated_at:new Date().toISOString()}).eq('week_start',r.week_start).eq('kind',r.kind).eq('person',name);
    say(res.error?('Could not save: '+res.error.message):'Saved');
  }
  async function hide(name){ await place(name,'hidden'); }
  async function never(name){
    S.never.push(norm(name)); S.rows=S.rows.filter(function(r){return r.person!==name;}); render(); say('Saving...');
    await sb.from('social_bullpen').delete().eq('person',name).neq('kind','never');
    var res=await sb.from('social_bullpen').upsert({week_start:'2000-01-01',kind:'never',person:name,state:'never',updated_at:new Date().toISOString()},{onConflict:'week_start,kind,person'});
    say(res.error?('Could not save: '+res.error.message):(name+' will not be suggested again'));
  }
  async function add(){
    var inp=$('ptwIn'), n=(inp.value||'').trim(); if(!n) return; inp.value='';
    /* use the spelling already known for this person, so a variant never sits beside the old one */
    var known=S.rows.map(function(r){return r.person;}).filter(function(p){return norm(p)===norm(n);})[0]; if(known) n=known;
    $('ptwBox').classList.remove('open');
    await place(n,'asked');
    if(window.PYSocial){ try{ PYSocial.open({sb:sb,auto:false,title:'with '+n}); }catch(e){} }
  }

  /* clicks */
  host.addEventListener('click',function(ev){
    var t=ev.target;
    if(t.closest('#ptwAdd')){ var b=$('ptwBox'); b.classList.toggle('open'); if(b.classList.contains('open')) $('ptwIn').focus(); return; }
    if(t.closest('#ptwGo')){ add(); return; }
    var chipEl=t.closest('.ptw-chip');
    var dt=t.closest('[data-daytoggle]');
    if(dt){ var d=dt.closest('.ptw-day'); var was=d.classList.contains('open'); host.querySelectorAll('.ptw-day.open').forEach(function(x){x.classList.remove('open');}); if(!was) d.classList.add('open'); return; }
    var pk=t.closest('[data-pick]'); if(pk&&chipEl){ setDay(chipEl.dataset.n,pk.dataset.pick); return; }
    if(t.closest('[data-x]')&&chipEl){ hide(chipEl.dataset.n); return; }
    if(t.closest('[data-never]')&&chipEl){ never(chipEl.dataset.n); return; }
    host.querySelectorAll('.ptw-day.open').forEach(function(x){x.classList.remove('open');});
  });
  host.addEventListener('keydown',function(ev){ if(ev.target&&ev.target.id==='ptwIn'){ if(ev.key==='Enter'){ev.preventDefault();add();} if(ev.key==='Escape'){$('ptwBox').classList.remove('open');} } });
  /* drag a name between Confirmed and Waiting */
  var dragName=null;
  host.addEventListener('dragstart',function(ev){ var c=ev.target.closest&&ev.target.closest('.ptw-chip'); if(!c) return; dragName=c.dataset.n; c.classList.add('dragging'); try{ev.dataTransfer.setData('text/plain',dragName);ev.dataTransfer.effectAllowed='move';}catch(e){} });
  host.addEventListener('dragend',function(ev){ var c=ev.target.closest&&ev.target.closest('.ptw-chip'); if(c) c.classList.remove('dragging'); host.querySelectorAll('.ptw-lane.over').forEach(function(x){x.classList.remove('over');}); dragName=null; });
  host.addEventListener('dragover',function(ev){ var l=ev.target.closest&&ev.target.closest('.ptw-lane'); if(!l||!dragName) return; ev.preventDefault(); host.querySelectorAll('.ptw-lane.over').forEach(function(x){x.classList.remove('over');}); l.classList.add('over'); });
  host.addEventListener('drop',function(ev){ var l=ev.target.closest&&ev.target.closest('.ptw-lane'); if(!l||!dragName) return; ev.preventDefault(); var n=dragName; dragName=null; l.classList.remove('over'); var r=find(n); if(r&&r.state===l.dataset.state) { render(); return; } place(n,l.dataset.state); });

  /* keep it fresh by itself */
  var follow=opts.follow;
  function visible(){ if(document.hidden) return false; if(follow&&follow.offsetParent===null) return false; return true; }
  function sync(){ host.hidden=!!(follow&&follow.offsetParent===null); }
  setInterval(function(){ sync(); if(visible()) load(false); },20000);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden){ sync(); load(false); } });
  window.addEventListener('focus',function(){ sync(); load(false); });
  if(follow){ try{ new MutationObserver(sync).observe(follow.parentNode||document.body,{attributes:true,childList:true,subtree:false}); }catch(e){} }
  sync(); load(true);
  return {reload:function(){return load(true);}};
}
window.PYThisWeek={mount:mount,version:'v1.0'};
})();
