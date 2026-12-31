/* Fill the Gaps nudge strip for Todays Tasks, v1.2 (Dec 31, 2026, Scott: Timing suggests what the Mac was doing in each gap; one tap fills the tags and
   minutes in, nothing is saved until he taps Save. Minutes per bucket only, never titles or app names. Adds a Mission 193 tag.)
   v1.1 (Nov 29, 2026: pick more than one tag and type the minutes for each, tap the date to see that day).
   v1.0 (Nov 28, 2026).
   Scott, Nov 28: "prompt me when there are larger than normal gaps as a rule, that way we can help
   fill in more of the empty spaces." His threshold is 60 minutes. He chose the quiet strip on Todays
   Tasks, showing anything still untagged from the past fortnight, not just yesterday.
   Shadow root, so none of the page styles leak in or out. */
/* Shared with gap-filler.html: what the Mac was doing during a gap, from the private timing_hours table. */
window.PYGapMac=(function(){
 var MAP={'Day Job: Working':'Day Job','Day Job: In meetings':'Day Job','Project YOU':'Project YOU','TreadWell':'TreadWell','Mission 193':'Mission 193','Family':'Family','Learning':'Learning','Travel planning':'Travel'};
 var H={};
 function next(ds){var d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
 function load(sb,from,to){H={};var end=next(to);
  function page(o){return sb.from('timing_hours').select('day,hour,bucket,minutes').gte('day',from).lte('day',end).order('day').order('hour').order('bucket').range(o,o+999).then(function(r){
   if(r.error)throw r.error;(r.data||[]).forEach(function(x){var k=x.day+'|'+x.hour;(H[k]=H[k]||[]).push([x.bucket,+x.minutes||0])});
   return (r.data||[]).length===1000?page(o+1000):true})}
  return page(0).catch(function(){H={}})}
 function forGap(g){var s=g.start_min,e=s+g.mins,by={},other=0,t=0;
  for(var h=Math.floor(s/60);h*60<e;h++){var ds=g.day;for(var n=Math.floor(h/24);n>0;n--)ds=next(ds);
   var part=(Math.min(e,h*60+60)-Math.max(s,h*60))/60;
   (H[ds+'|'+(h%24)]||[]).forEach(function(x){var m=x[1]*part,k=MAP[x[0]];if(k)by[k]=(by[k]||0)+m;else other+=m;t+=m})}
  if(t<10)return null;
  /* tags are offered in 5 minute steps and can never add up to more than the gap */
  var tags=Object.keys(by).filter(function(k){return by[k]>=5}).sort(function(a,b){return by[b]-by[a]}),mins={},room=g.mins;
  tags=tags.filter(function(k){var m=Math.min(room,Math.max(5,Math.round(by[k]/5)*5));if(m<=0)return false;mins[k]=m;room-=m;return true});
  if(!tags.length)return null;
  return {tags:tags,mins:mins,other:Math.round(other/5)*5}}
 return {load:load,forGap:forGap}})();
(function(){
var DAYS=14, MINGAP=60;
var TAGS=["Getting ready","Eating","Commute","Family","Social","Downtime","Chores","Exercise","Project YOU","TreadWell","Mission 193","Day Job","Learning","Recreation","Travel"];
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var CSS="\n:host{display:block;margin:8px 0}\n*{box-sizing:border-box}\n"+
".s{background:var(--c,#fff);border:1px solid #e3e7ee;border-radius:10px;font-family:Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#1f2a44;overflow:hidden}\n"+
".hd{all:unset;display:flex;align-items:center;gap:9px;width:100%;padding:9px 13px;cursor:pointer;font-size:12.5px}\n"+
".hd:focus-visible{outline:2px solid #3f6f8f;outline-offset:-3px}\n"+
".dot{width:7px;height:7px;border-radius:99px;background:#b8801f;flex:none}\n"+
".hd b{font-weight:700}.hd .m{color:#5b6472;font-weight:400}\n"+
".cv{margin-left:auto;color:#9aa6b4;font-size:11px;transition:transform .2s}\n.s.o .cv{transform:rotate(180deg)}\n"+
".bd{display:none;border-top:1px solid #eef0f5;padding:4px 13px 11px}\n.s.o .bd{display:block}\n"+
".g{padding:9px 0;border-bottom:1px solid #f1f3f8}.g:last-child{border-bottom:0}\n"+
".gt{font-size:12.5px;margin-bottom:6px}.gt b{font-weight:700}.gt span{color:#5b6472}\n"+
".gt .sg{color:#3f6f8f;font-weight:700;margin-left:6px}\n"+
".pl{display:flex;gap:5px;flex-wrap:wrap}\n"+
".p{all:unset;font-family:inherit;font-size:11.5px;color:#5b6472;background:#f3f5f9;border:1px solid #e3e7ee;border-radius:99px;padding:4px 10px;cursor:pointer}\n"+
".p:hover{border-color:#3f6f8f;color:#1f2a44}.p.sug{border-style:dashed;border-color:#3f6f8f;color:#3f6f8f}\n"+
".p.on{background:#3f6f8f;border-color:#3f6f8f;color:#fff}\n"+
".dt{all:unset;font-weight:700;cursor:pointer;border-bottom:1px dotted #9aa6b4}.dt:hover{color:#3f6f8f;border-bottom-color:#3f6f8f}\n"+
".mn{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin-top:8px;font-size:11.5px;color:#5b6472}\n"+
".mn label{display:inline-flex;align-items:center;gap:5px}.mn input{width:46px;font:inherit;font-size:12px;padding:3px 5px;border:1px solid #cfd6e0;border-radius:6px;text-align:right}\n"+
".mn .lf{font-weight:700}.mn .lf.bad{color:#b8461f}\n"+
".sv{all:unset;font-family:inherit;font-size:11.5px;font-weight:700;color:#fff;background:#1f7a4d;border-radius:99px;padding:4px 12px;cursor:pointer}\n"+
".p:focus-visible{outline:2px solid #3f6f8f;outline-offset:1px}\n"+
".mc{display:flex;flex-wrap:wrap;gap:5px 10px;align-items:center;font-size:11.5px;color:#5b6472;margin-bottom:7px}.mc b{color:#1f2a44}\n"+
".us{all:unset;font-family:inherit;font-size:11.5px;font-weight:700;color:#3f6f8f;border:1px solid #3f6f8f;border-radius:99px;padding:3px 11px;cursor:pointer}.us:hover{background:#3f6f8f;color:#fff}.us:focus-visible{outline:2px solid #3f6f8f;outline-offset:1px}\n"+
".mo{display:block;margin:9px 0 0;font-size:11.5px;color:#3f6f8f;text-decoration:none;font-weight:700}\n"+
"@media (prefers-color-scheme: dark){:host-context(body){}\n"+
".s{background:#1a212c;border-color:#2c3644;color:#e6ebf3}.bd{border-top-color:#222c38}\n"+
".g{border-bottom-color:#222c38}.hd .m,.gt span,.mc{color:#9aa6b6}.mc b{color:#e6ebf3}.us{color:#7fb0d0;border-color:#7fb0d0}\n"+
".p{background:#141a23;border-color:#2c3644;color:#9aa6b6}}\n";
var G=[],open=false,host,root,pend=0,PICK={},MINS={},USE={};
function key(g){return g.day+"|"+g.start_min}
function hm(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),x=m%60;return (h%12||12)+(x?':'+('0'+x).slice(-2):'')+(h>=12?'pm':'am')}
function dur(m){var h=Math.floor(m/60),x=m%60;return h?(h+'h'+(x?' '+x+'m':'')):(x+'m')}
function lab(ds){var d=new Date(ds+'T12:00:00');return DN[d.getDay()]+' '+MN[d.getMonth()]+' '+d.getDate()}
function wknd(ds){var d=new Date(ds+'T12:00:00');return d.getDay()===0||d.getDay()===6}
function iso(d){return d.toISOString().slice(0,10)}
/* same guess the Fill the Gaps page makes, so the two never disagree */
function suggest(g,all){var mid=g.start_min+g.mins/2,w=wknd(g.day),sc={},best=null,bv=0;
 var cnt={};
 all.forEach(function(o){if(!o.tag)return;var om=o.start_min+o.mins/2,n=Math.abs(om-mid);if(n>120)return;
  var k=(120-n)/120;if(wknd(o.day)===w)k*=1.8;sc[o.tag]=(sc[o.tag]||0)+k;cnt[o.tag]=(cnt[o.tag]||0)+1});
 for(var t in sc){if(sc[t]>bv){bv=sc[t];best=t}}
 /* two examples minimum: one tagged gap is a coincidence, not a pattern */
 return (best&&cnt[best]>=2&&bv>=0.9)?best:null}
function save(g,tries){tries=tries||0;pend++;
 window.sb.from('gap_tags').upsert({day:g.day,start_min:g.start_min,mins:g.mins,tag:g.tag,tags:g.tags||[g.tag],tag_mins:g.tag_mins||(function(o){o[g.tag]=g.mins;return o})({}),updated_at:new Date().toISOString()},{onConflict:'day,start_min'})
  .then(function(r){pend--;if(r&&r.error)throw r.error})
  .catch(function(){pend--;if(tries<4)setTimeout(function(){save(g,tries+1)},1200*(tries+1))})}
/* v1.1: two or more tags, Scott types the minutes for each (his Nov 29 call). Starts as an even split. */
function defMins(g,pk){var k=key(g),m=MINS[k]||(MINS[k]={}),base=Math.floor(g.mins/pk.length/5)*5,used=0;
 pk.forEach(function(t,i){if(m[t]==null){m[t]=(i===pk.length-1)?null:base}});
 pk.forEach(function(t){if(m[t]!=null)used+=m[t]});pk.forEach(function(t){if(m[t]==null)m[t]=Math.max(0,g.mins-used)});
 for(var x in m){if(pk.indexOf(x)<0)delete m[x]}return m}
function left(g){var m=MINS[key(g)]||{},u=0;for(var x in m)u+=(+m[x]||0);return g.mins-u}
function leftTxt(g){var l=left(g);return l===0?'all '+dur(g.mins)+' accounted for':(l>0?dur(l)+' left':dur(-l)+' over')}
function minsRow(g,pk){var m=defMins(g,pk),l=left(g);
 return '<div class="mn">'+pk.map(function(t){return '<label>'+t+' <input type="number" min="0" step="5" inputmode="numeric" data-d="'+g.day+'" data-s="'+g.start_min+'" data-t="'+t+'" value="'+m[t]+'">m</label>'}).join('')+
  '<span class="lf'+(l<0?' bad':'')+'">'+leftTxt(g)+'</span><button class="sv" type="button" data-d="'+g.day+'" data-s="'+g.start_min+'">Save'+(pk.length>1?' '+pk.length+' tags':'')+'</button></div>'}
function macTxt(g){var m=window.PYGapMac.forGap(g);if(!m)return '';
 return '<div class="mc"><span>On your Mac: '+m.tags.map(function(t){return '<b>'+t+' '+dur(m.mins[t])+'</b>'}).join(', ')+(m.other>=5?', '+dur(m.other)+' other':'')+'</span>'+
  (USE[key(g)]?'':'<button class="us" type="button" data-d="'+g.day+'" data-s="'+g.start_min+'">Use these</button>')+'</div>'}
function render(){
 var un=G.filter(function(g){return !g.tag});
 if(!un.length){host.style.display='none';return}
 host.style.display='';
 var mins=un.reduce(function(a,g){return a+g.mins},0);
 var h='<div class="s'+(open?' o':'')+'"><button class="hd" type="button" data-act="t" aria-expanded="'+open+'">'+
   '<span class="dot"></span><b>'+un.length+' gap'+(un.length>1?'s':'')+'</b>'+
   '<span class="m">still to account for, '+dur(mins)+' in the last fortnight</span>'+
   '<span class="cv">&#9660;</span></button><div class="bd">';
 un.slice(0,6).forEach(function(g){var sg=suggest(g,G);
  var pk=PICK[key(g)]||[];
  h+='<div class="g"><div class="gt"><button class="dt" type="button" title="Show this day on the calendar" data-d="'+g.day+'" data-s="'+g.start_min+'" data-m="'+g.mins+'">'+lab(g.day)+'</button> <span>'+hm(g.start_min)+' to '+hm(g.start_min+g.mins)+', '+dur(g.mins)+'</span>'+
     (sg?'<span class="sg">looks like '+sg+'</span>':'')+'</div>'+macTxt(g)+'<div class="pl">'+
     TAGS.map(function(t){return '<button class="p'+(pk.indexOf(t)>-1?' on':(sg===t?' sug':''))+'" type="button" aria-pressed="'+(pk.indexOf(t)>-1)+'" data-d="'+g.day+'" data-s="'+g.start_min+'" data-t="'+t+'">'+t+'</button>'}).join('')+
     (pk.length===1&&!USE[key(g)]?'<button class="sv" type="button" data-d="'+g.day+'" data-s="'+g.start_min+'">Save</button>':'')+
     '</div>'+(pk.length>1||(pk.length&&USE[key(g)])?minsRow(g,pk):'')+'</div>'});
 if(un.length>6)h+='<a class="mo" href="gap-filler.html">See all '+un.length+' on Fill the Gaps</a>';
 else h+='<a class="mo" href="gap-filler.html">Open Fill the Gaps</a>';
 root.innerHTML='<style>'+CSS+'</style>'+h+'</div></div>';
}
function boot(){
 host=document.getElementById('gapNudgeHost');
 if(!host||host.getAttribute('data-on'))return;
 host.setAttribute('data-on','1');host.style.display='none';
 root=host.attachShadow({mode:'open'});
 try{open=localStorage.getItem('pygap_open')==='1'}catch(e){}
 root.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.p');
  function find(el){return G.filter(function(x){return x.day===el.getAttribute('data-d')&&x.start_min==el.getAttribute('data-s')})[0]}
  /* v1.1: pills toggle, so a gap can be Eating AND Family. Save files them all at once. */
  if(b){var g=find(b);if(g){var k=key(g),t=b.getAttribute('data-t'),a=PICK[k]||[],i=a.indexOf(t);
    if(i>-1)a.splice(i,1);else a.push(t);if(a.length)PICK[k]=a;else{delete PICK[k];delete USE[k];delete MINS[k]}render()}return}
  var us=e.target.closest&&e.target.closest('.us');
  if(us){var g3=find(us),mm=g3&&window.PYGapMac.forGap(g3);if(mm){var k3=key(g3);PICK[k3]=mm.tags.slice();MINS[k3]=JSON.parse(JSON.stringify(mm.mins));USE[k3]=true;render()}return}
  var sv=e.target.closest&&e.target.closest('.sv');
  if(sv){var g2=find(sv),k2=g2&&key(g2);if(g2&&PICK[k2]){var pk2=PICK[k2];g2.tags=pk2.slice();g2.tag=g2.tags[0];
    var tm={};if(pk2.length===1&&!USE[k2])tm[pk2[0]]=g2.mins;else pk2.forEach(function(x){tm[x]=Math.max(0,+(MINS[k2]||{})[x]||0)});
    g2.tag_mins=tm;delete PICK[k2];delete MINS[k2];delete USE[k2];render();save(g2)}return}
  var dt=e.target.closest&&e.target.closest('.dt');
  if(dt){if(typeof window.cxJumpTo==='function')window.cxJumpTo(dt.getAttribute('data-d'),+dt.getAttribute('data-s'),+dt.getAttribute('data-m'));return}
  if(e.target.closest&&e.target.closest('[data-act="t"]')){open=!open;try{localStorage.setItem('pygap_open',open?'1':'0')}catch(x){}render()}});
 root.addEventListener('input',function(e){var el=e.target;if(!el||el.tagName!=='INPUT')return;
  var g=G.filter(function(x){return x.day===el.getAttribute('data-d')&&x.start_min==el.getAttribute('data-s')})[0];if(!g)return;
  (MINS[key(g)]=MINS[key(g)]||{})[el.getAttribute('data-t')]=Math.max(0,parseInt(el.value,10)||0);
  var lf=el.closest('.mn').querySelector('.lf');lf.textContent=leftTxt(g);lf.className='lf'+(left(g)<0?' bad':'')});
 var to=new Date(),from=new Date(Date.now()-DAYS*864e5);
 window.sb.rpc('py_gaps',{p_from:iso(from),p_to:iso(to),p_min:MINGAP})
  .then(function(r){if(r.error)throw r.error;G=r.data||[];render();return window.PYGapMac.load(window.sb,iso(from),iso(to)).then(render)})
  .catch(function(){host.style.display='none'});
}
function go(){var sb=window.sb;if(!sb)return;
 if(sb.auth&&sb.auth.getSession){sb.auth.getSession().then(function(r){
   if(r&&r.data&&r.data.session)boot();else sb.auth.onAuthStateChange(function(ev,s){if(s)boot()})}).catch(boot)}
 else boot()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
