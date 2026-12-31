/* m193-lists.js - v2.0 - Dec 30, 2026. Best-of lists for the Mission 193 dashboard (travel.html).
   Two ways in: "Pick a place" (map first, the default) and "Browse" (photo cards).
   Nothing personal is written here: places, ticks and Someday entries live in Scott's own tables, read after he signs in.
   Ticks are rows in m193_list_ticks. A tick is never deleted: unticking stores "not been".
   v1.0 (lists grouped by country) is kept in git history. */
(function(){
'use strict';
const NAMES={locations:'MTP regions',tccs:'Travelers’ Century Club',whss:'World Heritage Sites',festivals:'Best festivals',trekkings:'Best treks',ichs:'Living traditions',restaurants:'Best restaurants',hotels:'Best hotels'},L=Object.keys(NAMES);
const KIND={whss:'World Heritage',ichs:'Living tradition',festivals:'Festival',trekkings:'Trek',restaurants:'Restaurant',hotels:'Hotel',locations:'MTP region',tccs:'Century Club'};
const PT={locations:'mtp',tccs:'tcc',whss:'whs',festivals:'fest',ichs:'ich'},LP={mtp:'locations',tcc:'tccs',whs:'whss',fest:'festivals',ich:'ichs'};
const ALIAS={'St. Kitts and Nevis':'Saint Kitts and Nevis','St. Vincent and Grenadines':'Saint Vincent and the Grenadines','Federated States of Micronesia':'Micronesia','England':'United Kingdom','Türkiye':'Turkey','Ireland, Republic of':'Ireland','Czech Republic':'Czechia'};
const SIGHTS=['whss','ichs','festivals','trekkings','restaurants','hotels'],THEMES=['Nature','Old places','Festivals','Music and dance','Craft','Food and drink','Rituals and customs','Treks','Stays'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),f=n=>n.toLocaleString('en-US'),fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let o,T={},P=null,AB=null,abReq=null,I=null,by={},err='',note=null,tm,yr='',back=null,shown=null;
const adding=new Set();
let last='';try{last=localStorage.getItem('m193-bl-country')||''}catch(e){}
const S={m:'b',co:last||'Japan',mo:'',areas:null,prog:false,open:'',A:{th:new Set(),co:'',mo:'',list:'',show:'',sort:'pop',q:'',n:24}};
const fix=n=>{n=String(n||'').trim();return !o.C[n]&&ALIAS[n]&&o.C[ALIAS[n]]?ALIAS[n]:n};
const V=()=>new Set([...Object.values(o.C).filter(c=>c.v).map(c=>c.n),...o.D.terr]);
const nice=n=>o.nice(n);
const tick=x=>T[x.key]||{};
const been=x=>tick(x).been===true;
const open=x=>{const t=tick(x);return !!t.close&&t.been==null};
/* ---------- data ---------- */
async function load(){
 const all=async()=>{let out=[];for(let i=0;;i+=1000){const{data,error}=await o.sb.from('m193_list_ticks').select('list,item,been,close,why,year').order('list').order('item').range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out}};
 try{const[t,p]=await Promise.all([all(),o.sb.from('m193_list_places').select('list,items')]);if(p.error)throw p.error;
  t.forEach(r=>T[r.list+'.'+r.item]=r);P=Object.fromEntries(p.data.map(r=>[r.list,r.items]))}catch(e){console.error(e);err=e.message||'no connection'}
 draw();o.redraw()}
/* photos, links and descriptions are large, so they are only fetched when the lists are opened */
function about(){if(abReq)return;abReq=(async()=>{try{const{data,error}=await o.sb.from('m193_list_about').select('list,items');if(error)throw error;AB=Object.fromEntries(data.map(r=>[r.list,r.items]))}catch(e){console.error(e);err=e.message||'no connection'}draw()})()}
function theme(k,d){if(k==='whss')return d.g==='Cultural'?'Old places':'Nature';if(k==='festivals')return'Festivals';if(k==='trekkings')return'Treks';if(k==='hotels')return'Stays';if(k==='restaurants')return'Food and drink';if(k!=='ichs')return'';
 const[a='',b='']=String(d.g||'').split('|');for(const s of[a,b+' '+(d.d||'').slice(0,200)]){if(/culinar|food|gastronom|cuisine|bread|beverage|drink|cooking|wine|beer|coffee|meal/i.test(s))return'Food and drink';if(/music|dance|song|singing|instrument/i.test(s))return'Music and dance';if(/craft|weaving|textile|pottery|technical skills|embroider|carpet/i.test(s))return'Craft'}return'Rituals and customs'}
function items(){
 if(I)return I;if(!P||!AB||!o.D.pts)return null;const out=[];
 const add=(k,id,t,c,info)=>{const d=(AB[k]||{})[id]||{},x={key:k+'.'+id,k,id,t:String(t).trim(),c:[...new Set(String(c||'').split('|').map(fix).filter(Boolean))],i:d.i,u:d.u,d:d.d,x:d.x||(k==='festivals'?info:'')||'',g:d.g,v:d.v||0,a:d.a,o:d.o,y:d.y,danger:d.danger};x.th=theme(k,d);x.f=fold(x.t+' '+x.c.join(' ')+' '+x.x);out.push(x);by[x.key]=x};
 L.forEach(k=>{if(PT[k])(o.D.pts[PT[k]]||[]).forEach(p=>add(k,p.id,p.t,p.c,p.i));else(P[k]||[]).forEach(r=>add(k,r[0],r[1],r[2]))});
 return I=out.sort((a,b)=>b.v-a.v||a.t.localeCompare(b.t))}
const countries=()=>[...new Set(I.flatMap(x=>x.c))].sort((a,b)=>nice(a).localeCompare(nice(b)));
/* ---------- Someday: the same list the Someday tab uses ---------- */
const plain=s=>fold(String(s||'').replace(/^#\d+\s*/,''));
const some=x=>(o.D.some||[]).find(s=>plain(s.t)===plain(x.t)&&(!s.c||!x.c.length||x.c.includes(fix(s.c))));
const CAT=x=>x.k==='restaurants'?'Restaurants':x.k==='hotels'?'Places to stay':x.k==='festivals'?'Festivals and events':x.k==='trekkings'||x.th==='Nature'?'Nature and wildlife':'Cities and culture';
async function addSome(x){
 if(some(x))return say(`${x.t} is already on your Someday list. You can remove it under Someday.`,[]);
 if(adding.has(x.key))return;adding.add(x.key);
 const lat=x.a??null,lng=x.o??null,country=x.c[0]||null,category=CAT(x),city=['restaurants','hotels','trekkings'].includes(x.k)&&x.x?x.x:null;
 const{data,error}=await o.sb.from('future_travel').insert({place:x.t,country,city,category,flag:'📍',lat,lng,url:x.u||null,...(x.k==='restaurants'?{kind:'restaurant'}:{})}).select('id').single();
 adding.delete(x.key);
 if(error)return say('Not saved: '+error.message,[]);
 const entry={id:data.id,t:x.t,c:country||'',k:category,p:lat==null||lng==null?null:M193_MAP.at(lng,lat)};(o.D.some=o.D.some||[]).push(entry);o.said('Saved');
 say(`${x.t} is on your Someday list.`,[['Undo',async()=>{note=null;const r=await o.sb.from('future_travel').delete().eq('id',data.id);if(r.error)return say('Not undone: '+r.error.message,[]);const i=o.D.some.findIndex(s=>s.id===data.id);if(i>=0)o.D.some.splice(i,1);say(`${x.t} is off your Someday list.`,[])}]])}
/* ---------- pieces ---------- */
const src=x=>`https://mtp.travel/files/preview?uuid=${encodeURIComponent(x.i)}&size=medium`;
const pic=x=>`<span class="bl-ph"><span>No photo</span>${x.i?`<img loading="lazy" alt="" src="${src(x)}" onerror="this.remove()">`:''}</span>`;
const where=x=>[['hotels','restaurants','trekkings'].includes(x.k)&&x.x&&!x.c.includes(x.x)?x.x:'',x.c.map(nice).slice(0,3).join(', ')+(x.c.length>3?` and ${x.c.length-3} more`:'')].filter(Boolean).join(' · ');
const extra=x=>x.k==='festivals'&&x.x?' · '+esc(x.x):'';
const first=s=>{const t=String(s).replace(/\s+/g,' '),m=t.match(/^.{40,190}?[.!?](?=\s|$)/);return m?m[0]:t.length>170?t.slice(0,t.lastIndexOf(' ',165))+'…':t};
const link=x=>/^https?:/.test(x.u||'')?`<a href="${esc(x.u)}" target="_blank" rel="noopener">Its own website</a>`:`<a href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(x.t+' '+(x.c[0]||''))}" target="_blank" rel="noopener">Search Wikipedia</a>`;
const yearCtl=x=>{const t=tick(x);return t.been!==true?'':yr===x.key?`<input class="bl-yi" type="number" inputmode="numeric" min="1960" max="2040" value="${t.year||''}" data-bl-yv="${x.key}" aria-label="Year you were at ${esc(x.t)}" placeholder="Year">`:`<button class="bl-yb" data-bl-yr="${x.key}" aria-label="${t.year?'Change the year, '+t.year:'Add a year'}">${t.year||'+ year'}</button>`};
const why=x=>tick(x).why&&(been(x)||open(x))?`<span class="bl-why">${open(x)?'Close match: ':''}${esc(tick(x).why)}</span>`:'';
const acts=x=>`<div class="bl-acts"><button class="bl-b" data-bl-been="${x.key}" aria-pressed="${been(x)}">${been(x)?'✓ Been':'I’ve been'}</button><button class="bl-b bl-some" data-bl-some="${x.key}" aria-pressed="${!!some(x)}">${some(x)?'✓ Someday':'+ Someday'}</button>${yearCtl(x)}</div>`;
const card=x=>`<article class="bl-pc${been(x)?' done':''}"><button class="bl-open" data-bl-open="${x.key}">${pic(x)}<span class="bl-tx"><span class="bl-kd">${KIND[x.k]}${extra(x)}</span><span class="bl-h">${esc(x.t)}</span><span class="bl-wh">${esc(where(x))}</span>${x.d?`<span class="bl-d">${esc(first(x.d))}</span>`:''}${why(x)}</span></button>${x.d?'':`<div class="bl-ln">${link(x)}</div>`}${acts(x)}</article>`;
const opts=(list,val,first,label=v=>v)=>`<option value="">${first}</option>`+list.map(v=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(label(v))}</option>`).join('');
/* ---------- Pick a place ---------- */
function area(x){return`<div class="bl-r"><label><input type="checkbox" data-bl-t="${x.key}"${been(x)?' checked':''}><span>${esc(x.t)}${why(x)}</span></label>${yearCtl(x)}<button class="bl-see" data-bl-open="${x.key}" aria-label="Photo of ${esc(x.t)}">Photo</button></div>`}
function areas(co){const all=I.filter(x=>x.c.includes(co)&&(x.k==='locations'||x.k==='tccs'));if(!all.length)return'';
 const op=S.areas??all.length<=12;
 return`<div class="bl-card bl-areas"><button class="bl-ah" data-bl-areas aria-expanded="${op}"><b>${op?'▾':'▸'} Areas to count</b><small>${all.filter(been).length} of ${all.length} ticked</small></button>${op?['locations','tccs'].map(k=>{const a=all.filter(x=>x.k===k).sort((p,q)=>p.t.localeCompare(q.t));return a.length?`<h4>${NAMES[k]} <small>${a.filter(been).length} of ${a.length}</small></h4><div class="bl-rs">${a.map(area).join('')}</div>`:''}).join(''):''}</div>`}
function side(){const co=S.co,all=I.filter(x=>x.c.includes(co)&&SIGHTS.includes(x.k)),g={};all.forEach(x=>{if(S.mo&&x.k==='festivals'&&!x.x.includes(S.mo))return;(g[x.th]=g[x.th]||[]).push(x)});
 const order=THEMES.filter(t=>g[t]).sort((a,b)=>S.mo?(b==='Festivals')-(a==='Festivals'):0),V_=V();
 return`<h3 class="bl-co">${esc(nice(co))}</h3><p class="bl-count">${f(all.length)} things to see and do, ${all.filter(been).length} ticked.${V_.has(co)?' It is on Where I’ve Been.':''}</p>${areas(co)}`+
 (order.map(t=>`<section class="bl-sec"><h4><span>${t} <small>${g[t].length}${t==='Festivals'&&S.mo?' in '+S.mo:''}</small></span>${g[t].length>3?`<button data-bl-all="${t}">See all ${g[t].length}</button>`:''}</h4><div class="bl-row" data-row="${esc(co+t)}">${g[t].slice(0,12).map(card).join('')}</div></section>`).join('')||'<p class="bl-mt">No sights on these lists for that choice.</p>')}
function pickV(){const n={};I.forEach(x=>SIGHTS.includes(x.k)&&x.c.forEach(c=>n[c]=(n[c]||0)+1));
 const top=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,8),vis=V(),dots=I.filter(x=>x.c.length===1&&x.c[0]===S.co&&SIGHTS.includes(x.k)&&x.a!=null).slice(0,250);
 return`<div class="bl-bar"><select data-bl-s="co" aria-label="Country">${opts(countries(),S.co,'Choose a country',c=>`${nice(c)} (${n[c]||0})`)}</select><select data-bl-s="bmo" aria-label="Month you are going">${opts(MONTHS,S.mo,'Going any time',m=>'Going in '+m)}</select></div><div class="bl-split"><div class="bl-left"><svg class="bl-map" viewBox="0 0 1600 874" role="img" aria-label="World map. Tap a country, or use the country menu.">${M193_MAP.land.map(l=>`<path d="${l[1]}" data-bl-co="${esc(l[0])}" class="${l[0]===S.co?'s':vis.has(l[0])?'v':''}"><title>${esc(nice(l[0]))}</title></path>`).join('')}${dots.map(x=>{const p=M193_MAP.at(x.o,x.a);return`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="${been(x)?'d':''}"/>`}).join('')}</svg><p class="bl-count">Tap a country. Green ones you have been to.</p><div class="bl-top">${top.map(c=>`<button class="bl-chip" data-bl-co="${esc(c)}" aria-pressed="${c===S.co}">${esc(nice(c))}<small>${n[c]}</small></button>`).join('')}</div></div><div class="bl-side">${S.co?side():'<p class="bl-mt">Choose a country to see what is there.</p>'}</div></div>`}
/* ---------- Browse ---------- */
function found(){const A=S.A,q=fold(A.q),vis=A.show==='mine'?V():null;
 let l=I.filter(x=>(A.list?x.k===A.list:SIGHTS.includes(x.k))&&(!A.th.size||A.th.has(x.th))&&(!A.co||x.c.includes(A.co))&&(!A.mo||x.k==='festivals'&&x.x.includes(A.mo))&&(!A.show||A.show==='been'&&been(x)||A.show==='left'&&!been(x)||A.show==='mine'&&!been(x)&&x.c.some(c=>vis.has(c)))&&(!q||x.f.includes(q)));
 if(A.sort==='rare')l=l.filter(x=>x.v>0).sort((a,b)=>a.v-b.v);else if(A.sort==='az')l=[...l].sort((a,b)=>a.t.localeCompare(b.t));
 else if(!A.th.size&&!q&&!A.list){const g={};l.forEach(x=>(g[x.th]=g[x.th]||[]).push(x));const m=[];for(let i=0;m.length<l.length;i++)THEMES.forEach(t=>g[t]&&g[t][i]&&m.push(g[t][i]));l=m}return l}
function grid(){const l=found(),A=S.A;return`<p class="bl-count">${f(l.length)} to explore${A.mo?'. Only festivals have a month':''}</p><div class="bl-cards">${l.slice(0,A.n).map(card).join('')}</div>${l.length>A.n?'<button class="bl-more" data-bl-more>Show 24 more</button>':''}`}
function browseV(){const A=S.A,areaList=A.list==='locations'||A.list==='tccs',sel=(k,val,label,html)=>`<select data-bl-s="${k}" aria-label="${label}">${html}</select>`;
 return`${areaList?'':`<div class="bl-bar bl-chips">${THEMES.map(t=>`<button class="bl-chip" data-bl-th="${t}" aria-pressed="${A.th.has(t)}">${t}</button>`).join('')}</div>`}<div class="bl-bar"><input type="search" placeholder="Search a place, country or city" aria-label="Search" value="${esc(A.q)}">${sel('aco',A.co,'Country',opts(countries(),A.co,'Anywhere',nice))}${sel('amo',A.mo,'Month',opts(MONTHS,A.mo,'Any month'))}${sel('list',A.list,'List',opts(L,A.list,'All sights',k=>NAMES[k]))}${sel('show',A.show,'Show',opts(['left','mine','been'],A.show,'Ticked or not',v=>({left:'Not ticked',mine:'Not ticked, in countries I’ve been to',been:'Ticked'})[v]))}<select data-bl-s="sort" aria-label="Order">${[['pop','Most travelers have been'],['rare','Few travelers have been'],['az','A to Z']].map(v=>`<option value="${v[0]}"${v[0]===A.sort?' selected':''}>${v[1]}</option>`).join('')}</select></div><div class="bl-grid">${grid()}</div>`}
/* ---------- close matches ---------- */
function queueV(){const q=I.filter(x=>tick(x).close),done=q.filter(x=>!open(x)).length;
 return`<div class="bl-card"><div class="bl-tl"><b>Is this one yours?</b> <small>${done} of ${q.length} answered</small></div>${q.map(x=>{const t=tick(x);return`<div class="bl-m"><div><span class="bl-kd">${KIND[x.k]}</span><br><button class="bl-name" data-bl-open="${x.key}">${esc(x.t)}</button> ${x.c.length&&!x.c.map(nice).includes(x.t)?esc(x.c.map(nice).join(', ')):''}<small>${esc(t.why||'')}.</small></div><span class="bl-yn"><button data-bl-y="${x.key}" aria-pressed="${t.been===true}">Yes</button><button data-bl-n="${x.key}" aria-pressed="${t.been===false}">No</button></span></div>`}).join('')}</div>`}
/* ---------- progress and detail ---------- */
function progress(){return`<div class="bl-prog">${L.map(k=>{const a=I.filter(x=>x.k===k),b=a.filter(been).length;return`<button data-bl-list="${k}"><span>${NAMES[k]}<b>${f(b)} of ${f(a.length)}</b></span><i><u style="width:${b?Math.max(1.5,b/a.length*100):0}%"></u></i></button>`}).join('')}</div>`}
function sheet(){const x=by[S.open];if(!x)return'';
 return`<div class="bl-ov" data-bl-ov><div class="bl-sheet" role="dialog" aria-modal="true" aria-label="${esc(x.t)}"><button class="bl-x" data-bl-close>Close</button>${pic(x)}<div class="bl-bd"><span class="bl-kd">${KIND[x.k]}${extra(x)}</span><h3>${esc(x.t)}</h3><div class="bl-wh">${esc(where(x))}</div>${why(x)}${acts(x)}${x.d?`<p class="bl-full">${esc(x.d)}</p><p class="bl-wh">${x.k==='whss'||x.k==='ichs'?'Description from UNESCO.':'Our own short description.'}</p>`:''}<p class="bl-wh">${[x.y?`Listed ${esc(x.y)}`:'',x.danger?'On the in-danger list':'',x.v?`${f(x.v)} MTP members have been`:''].filter(Boolean).join(' · ')}</p><p class="bl-ln">${link(x)}</p></div></div></div>`}
/* ---------- page ---------- */
function toast(){return note?`<div class="bl-toast" role="status"><span>${esc(note.t)}</span>${note.b.map((b,i)=>`<button data-bl-a="${i}">${esc(b[0])}</button>`).join('')}</div>`:''}
function inner(){
 if(err)return`<p class="bl-mt">Your lists could not be opened (${esc(err)}). Reload the page to try again.</p>`;
 if(!items())return'<p class="bl-mt">Loading your lists…</p>';
 const left=I.filter(open).length;
 return`<div class="bl-bar bl-hd"><span class="bl-seg" role="group" aria-label="View"><button data-bl-m="b" aria-pressed="${S.m==='b'}">Pick a place</button><button data-bl-m="a" aria-pressed="${S.m==='a'}">Browse</button></span><button class="bl-chip" data-bl-m="q" aria-pressed="${S.m==='q'}">Close matches<small>${left?left+' left':'done'}</small></button><button class="bl-chip" data-bl-prog aria-expanded="${S.prog}">How far you are<small>${f(I.filter(been).length)} ticked</small></button></div>${S.prog?progress():''}${S.m==='b'?pickV():S.m==='a'?browseV():queueV()}${sheet()}${toast()}`}
const panel=()=>document.getElementById('blx');
function draw(){const e=panel();if(!e)return;const sc=document.getElementById('side'),y=sc?sc.scrollTop:0,wy=scrollY,a=document.activeElement,search=a&&a.matches('#blx input[type=search]'),pos=search?a.selectionStart:0;
 const rows={};e.querySelectorAll('[data-row]').forEach(r=>rows[r.dataset.row]=r.scrollLeft);const sh=e.querySelector('.bl-sheet'),sy=sh&&shown===S.open?sh.scrollTop:0;
 let key='';if(a&&e.contains(a)&&!search){const n=[...a.attributes].find(n=>n.name.startsWith('data-bl-'));if(n&&a.tagName!=='path')key=`${a.tagName.toLowerCase()}[${n.name}="${CSS.escape(n.value)}"]`}
 const inSheet=a&&a.closest&&a.closest('.bl-sheet');
 e.innerHTML=inner();bind(e);subtitle(e);if(sc)sc.scrollTop=y;if(scrollY!==wy)scrollTo(0,wy);
 e.querySelectorAll('[data-row]').forEach(r=>r.scrollLeft=rows[r.dataset.row]||0);const ns=e.querySelector('.bl-sheet');if(ns)ns.scrollTop=sy;shown=S.open;
 if(search){const i=e.querySelector('input[type=search]');if(i){i.focus({preventScroll:true});try{i.setSelectionRange(pos,pos)}catch(x){}}}
 else if(key){const n=(inSheet&&ns?ns:e).querySelector(key);if(n)n.focus({preventScroll:true})}
 const yi=(ns||e).querySelector('.bl-yi');if(yi)yi.focus({preventScroll:true})}
/* the line under the page title is written by travel.html for the old list view */
function subtitle(e){const p=e.previousElementSibling;if(p&&p.classList.contains('ld'))p.textContent='Pick a place to see what is there, or browse everything. Tick what you have done, and save what you want to Someday.'}
const toTop=()=>{const e=panel();if(e)e.scrollIntoView({block:'start'})};
function say(t,b,stay){note={t,b};clearTimeout(tm);if(!stay)tm=setTimeout(()=>{note=null;draw()},7000);draw()}
/* ---------- saving ticks ---------- */
async function save(x,change){const old=T[x.key];T[x.key]={list:x.k,item:x.id,...old,...change};draw();o.redraw();
 const{error}=await o.sb.from('m193_list_ticks').upsert({list:x.k,item:x.id,...change,updated_at:new Date().toISOString()},{onConflict:'list,item'});
 if(error){if(old)T[x.key]=old;else delete T[x.key];say('Not saved: '+error.message,[]);o.redraw();return false}
 o.said('Saved');return true}
async function set(key,v){const x=by[key],was=tick(x).been??null;
 if(!await save(x,{been:v}))return;
 const undo=['Undo',()=>{note=null;save(x,{been:was})}];
 if(v!==true)return say(v===false?`${x.t} is not ticked.`:'Back to not answered.',[undo]);
 const vis=V(),un=x.c.filter(c=>o.C[c]);
 if(un.length===1&&!x.c.some(c=>vis.has(c))){const n=un[0];return say(`Ticked ${x.t}. ${nice(n)} is not on Where I’ve Been. Turn it green too?`,[['Yes, turn it green',()=>green(n)],['No, only this place',()=>{note=null;draw()}],undo],true)}
 say(`Ticked ${x.t}.`,[undo])}
async function green(n){note=null;draw();const res=await o.addCountry(n);if(!res.ok)return say('Not saved: '+res.msg,[]);say(`${nice(n)} is now on Where I’ve Been.`,[['Undo',async()=>{note=null;const u=await res.undo();u.ok?say(`${nice(n)} is off again.`,[]):say('Not undone: '+u.msg,[])}]])}
function year(t){const x=by[t.dataset.blYv],n=t.value===''?null:Math.round(+t.value);yr='';if(n!==null&&!(n>=1960&&n<=2040))return say('That year does not look right.',[]);save(x,{year:n})}
/* ---------- events ---------- */
function pickCo(c){S.co=c;S.areas=null;try{localStorage.setItem('m193-bl-country',c)}catch(e){}draw()}
function shut(){S.open='';yr='';draw();if(back){const n=panel()&&panel().querySelector(back);if(n)n.focus({preventScroll:true})}}
function bind(e){if(e.dataset.bound)return;e.dataset.bound=1;
 e.addEventListener('click',ev=>{ev.stopPropagation();const t=ev.target;
  if(t.matches('[data-bl-ov]'))return shut();
  if(t.tagName==='path'&&t.dataset.blCo)return pickCo(t.dataset.blCo);
  const b=t.closest('button');if(!b)return;const d=b.dataset,has=k=>k in d;
  if(has('blM')){S.m=d.blM;yr='';draw()}
  else if(has('blProg')){S.prog=!S.prog;draw()}
  else if(has('blList')){S.m='a';S.prog=false;Object.assign(S.A,{list:d.blList,co:'',mo:'',show:'',q:'',n:24});S.A.th.clear();draw()}
  else if(has('blCo'))pickCo(d.blCo)
  else if(has('blAreas')){S.areas=b.getAttribute('aria-expanded')!=='true';draw()}
  else if(has('blAll')){S.m='a';Object.assign(S.A,{co:S.co,mo:d.blAll==='Festivals'?S.mo:'',list:'',show:'',q:'',n:24});S.A.th.clear();S.A.th.add(d.blAll);draw();toTop()}
  else if(has('blTh')){S.A.th.has(d.blTh)?S.A.th.delete(d.blTh):S.A.th.add(d.blTh);S.A.n=24;draw()}
  else if(has('blMore')){S.A.n+=24;draw()}
  else if(has('blOpen')){back=`[data-bl-open="${d.blOpen}"]`;S.open=d.blOpen;draw();const c=e.querySelector('[data-bl-close]');if(c)c.focus({preventScroll:true})}
  else if(has('blClose'))shut()
  else if(has('blBeen'))set(d.blBeen,been(by[d.blBeen])?false:true)
  else if(has('blSome'))addSome(by[d.blSome])
  else if(has('blY'))set(d.blY,tick(by[d.blY]).been===true?null:true)
  else if(has('blN'))set(d.blN,tick(by[d.blN]).been===false?null:false)
  else if(has('blYr')){yr=d.blYr;draw()}
  else if(has('blA')&&note)note.b[+d.blA][1]()});
 e.addEventListener('change',ev=>{ev.stopPropagation();const t=ev.target,k=t.dataset.blS,v=t.value;
  if(t.dataset.blT)set(t.dataset.blT,t.checked);else if(t.dataset.blYv)year(t);
  else if(k==='co')pickCo(v);else if(k==='bmo'){S.mo=v;draw()}
  else if(k){const key={aco:'co',amo:'mo',list:'list',show:'show',sort:'sort'}[k];S.A[key]=v;S.A.n=24;if(key==='list'&&(v==='locations'||v==='tccs'))S.A.th.clear();draw()}});
 e.addEventListener('input',ev=>{ev.stopPropagation();const t=ev.target;if(t.matches('input[type=search]')){S.A.q=t.value;S.A.n=24;const g=e.querySelector('.bl-grid');g.innerHTML=grid()}});
 e.addEventListener('keydown',ev=>{const t=ev.target;
  if(ev.key==='Escape'){ev.stopPropagation();if(t.dataset.blYv){yr='';draw()}else if(S.open)shut();return}
  if(t.dataset.blYv&&ev.key==='Enter'){ev.preventDefault();t.blur()}});
 e.addEventListener('focusout',ev=>{const t=ev.target;if(t.dataset.blYv&&yr===t.dataset.blYv&&t.isConnected)setTimeout(()=>{if(yr===t.dataset.blYv){yr='';draw()}},150)})}
const css=`#blx{margin-top:4px;scroll-margin-top:90px;padding-bottom:70px}#blx h3,#blx h4,#blx p{margin:0}#blx button,#blx input,#blx select{font:inherit;color:inherit;cursor:pointer}#blx button{background:none;border:0;padding:0;text-align:left}#blx a{color:var(--accent)}#blx :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#blx .bl-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0}#blx .bl-bar select,#blx .bl-bar input{width:auto;margin:0;height:32px;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:0 8px;font-size:13px;min-width:0;max-width:100%}#blx .bl-bar input{flex:1 1 200px}
.bl-seg{display:inline-flex;border:1px solid var(--accent);border-radius:9px;overflow:hidden}#blx .bl-seg button{padding:6px 14px;font-size:13px;font-weight:700;background:var(--card)}#blx .bl-seg button[aria-pressed=true]{background:var(--accent);color:var(--on)}
#blx .bl-chip{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:5px 11px;font-size:12.5px}#blx .bl-chip[aria-pressed=true],#blx .bl-chip[aria-expanded=true]{background:var(--accent);border-color:var(--accent);color:var(--on);font-weight:700}.bl-chip small{opacity:.75;margin-left:5px}
.bl-count{color:var(--muted);font-size:13px}#blx p.bl-count{margin:2px 0 8px}
.bl-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:12px}
.bl-pc{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.bl-pc.done{border-color:var(--been)}#blx .bl-open{display:flex;flex-direction:column;flex:1;width:100%}
.bl-ph{position:relative;aspect-ratio:4/3;width:100%;background:var(--soft);display:grid;place-items:center;color:var(--muted);font-size:12px;overflow:hidden;flex:none}.bl-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bl-tx{display:block;padding:9px 11px 6px}.bl-tx>span{display:block}.bl-kd{font-size:11px;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.3px}.bl-h{font-weight:700;font-size:14.5px;line-height:1.25;margin:2px 0}.bl-wh{font-size:12px;color:var(--muted)}.bl-d{font-size:12.5px;margin-top:4px;line-height:1.4}.bl-why{display:block;font-size:12px;color:var(--muted);margin-top:4px}.bl-ln{padding:0 11px 8px;font-size:12.5px}
.bl-acts{display:flex;gap:5px;flex-wrap:wrap;align-items:center;padding:0 11px 11px}#blx .bl-acts .bl-b{border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-size:12px;font-weight:700;background:var(--card);white-space:nowrap}#blx .bl-acts .bl-b[aria-pressed=true]{background:var(--been);border-color:var(--been);color:#fff}#blx .bl-acts .bl-some[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on)}
#blx .bl-yb{flex:none;font-size:11.5px;color:var(--muted);padding:6px 8px}#blx .bl-yi{flex:none;width:68px;height:30px;border:1px solid var(--accent);border-radius:6px;background:var(--card);padding:0 6px;font-size:13px}
#blx .bl-more{display:block;margin:16px auto;border:1px solid var(--accent);border-radius:8px;padding:8px 18px;font-weight:700;color:var(--accent)}
.bl-split{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:16px;align-items:start}.bl-left{position:sticky;top:8px}.bl-side{min-width:0}
.bl-map{width:100%;height:auto;background:var(--sea);border:1px solid var(--line);border-radius:12px;display:block;touch-action:manipulation}.bl-map path{fill:var(--land);stroke:var(--coast);stroke-width:1;cursor:pointer}.bl-map path.v{fill:var(--been);fill-opacity:.55}.bl-map path.s{fill:var(--accent);fill-opacity:1}.bl-map circle{fill:var(--ink);pointer-events:none}.bl-map circle.d{fill:var(--been)}
.bl-top{display:flex;flex-wrap:wrap;gap:5px}#blx h3.bl-co{font-size:21px}
.bl-sec{margin-bottom:16px}#blx .bl-sec h4{font-size:14.5px;display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.bl-sec h4 small{color:var(--muted);font-weight:400}#blx .bl-sec h4 button{font-size:12.5px;font-weight:400;color:var(--accent);text-decoration:underline;padding:6px 0}.bl-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(190px,210px);gap:10px;overflow-x:auto;padding-bottom:6px}.bl-row .bl-acts{padding:0 8px 9px;gap:4px}#blx .bl-row .bl-acts .bl-b{padding:6px 7px;font-size:11.5px}
.bl-card{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}.bl-areas{margin-bottom:16px}#blx .bl-ah{display:flex;justify-content:space-between;gap:8px;width:100%;padding:10px 12px;background:var(--soft)}.bl-ah small{color:var(--muted)}#blx .bl-areas h4{font-size:12.5px;padding:8px 12px 4px;border-top:1px solid var(--line)}.bl-areas h4 small{font-weight:400;color:var(--muted)}
.bl-rs{columns:2;column-gap:0}.bl-r{display:flex;gap:4px;align-items:center;break-inside:avoid;border-top:1px solid var(--line)}.bl-r label{flex:1;min-width:0;display:flex;gap:9px;align-items:flex-start;padding:6px 12px;font-size:13.5px;line-height:1.35;cursor:pointer;overflow-wrap:anywhere}#blx .bl-r input[type=checkbox]{appearance:none;flex:none;width:17px;height:17px;border:1.5px solid var(--muted);border-radius:5px;margin:0;display:grid;place-items:center}#blx .bl-r input[type=checkbox]:checked{background:var(--been);border-color:var(--been)}.bl-r input:checked::after{content:"";width:8px;height:4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg) translate(1px,-1px)}#blx .bl-see{font-size:11.5px;color:var(--accent);padding:6px 10px}
.bl-tl{padding:10px 12px;border-bottom:1px solid var(--line)}.bl-tl small{color:var(--muted)}.bl-m{padding:9px 12px;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:center;font-size:13.5px}.bl-m div{flex:1;min-width:0}.bl-m small{display:block;color:var(--muted);font-size:12.5px}#blx .bl-name{font-weight:700;text-decoration:underline}
.bl-yn{flex:none;display:flex;gap:5px}#blx .bl-yn button{border:1px solid var(--line);border-radius:7px;font-size:12px;padding:5px 12px;font-weight:700}#blx .bl-yn button[aria-pressed=true]{background:var(--been);border-color:var(--been);color:#fff}#blx .bl-yn button[data-bl-n][aria-pressed=true]{background:var(--muted);border-color:var(--muted)}
.bl-prog{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px;margin-bottom:12px}#blx .bl-prog button{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 11px;font-size:12.5px}.bl-prog span{display:flex;justify-content:space-between;gap:8px}.bl-prog i{display:block;height:4px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:4px}.bl-prog u{display:block;height:100%;background:var(--been)}
.bl-ov{position:fixed;inset:0;background:rgba(10,14,24,.45);z-index:80;display:flex;justify-content:flex-end}.bl-sheet{position:relative;width:min(520px,100%);background:var(--card);overflow-y:auto;height:100%;overscroll-behavior:contain}.bl-sheet .bl-ph{aspect-ratio:3/2}.bl-bd{padding:14px 18px 60px}#blx .bl-bd h3{font-size:21px;line-height:1.2;margin:3px 0}.bl-bd .bl-acts{padding:12px 0}#blx .bl-full{margin:4px 0 8px;white-space:pre-line}.bl-bd .bl-ln{padding:10px 0}#blx .bl-x{position:absolute;top:10px;left:10px;z-index:2;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px 14px;font-weight:700}
.bl-mt{padding:22px 14px;color:var(--muted);font-size:13.5px}
.bl-toast{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:var(--ink);color:var(--card);border-radius:10px;padding:10px 14px;font-size:13px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;z-index:90;width:max-content;max-width:92vw}#blx .bl-toast button{font-weight:700;text-decoration:underline;padding:6px 0;color:var(--card)}
@media(max-width:820px){.bl-split{grid-template-columns:minmax(0,1fr);gap:8px}.bl-split>*{min-width:0}.bl-left{position:static}.bl-top,#blx .bl-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}.bl-top .bl-chip,.bl-chips .bl-chip{flex:none}.bl-rs{columns:1}.bl-r label{padding:11px 12px}#blx .bl-r input[type=checkbox]{width:20px;height:20px}#blx .bl-see,#blx .bl-yb{padding:12px 10px}#blx .bl-chip,#blx .bl-seg button{padding:10px 12px}#blx .bl-acts .bl-b,#blx .bl-row .bl-acts .bl-b{padding:10px 9px;font-size:12px}#blx .bl-yn button{padding:10px 14px}#blx .bl-bar select,#blx .bl-bar input{height:40px;font-size:16px}#blx .bl-bar select{flex:1 1 45%}#blx .bl-bar input{flex:1 1 100%}#blx .bl-yi{height:38px;font-size:16px}.bl-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.bl-cards .bl-h{font-size:13px}.bl-cards .bl-d{font-size:12px}.bl-m{align-items:flex-start;flex-wrap:wrap}.bl-m div{flex:1 1 100%}}
@media(max-width:440px){.bl-cards{grid-template-columns:minmax(0,1fr)}}`;
window.BL={
 init(opts){o=opts;const s=document.createElement('style');s.textContent=css;document.head.append(s);load()},
 view(){about();queueMicrotask(()=>{const e=panel();if(e){bind(e);subtitle(e)}});return`<div id="blx">${inner()}</div>`},
 draw,
 got(layer,id){const t=T[LP[layer]+'.'+id];return !!t&&t.been===true}
};
})();
