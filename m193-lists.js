/* m193-lists.js - v1.0 - Dec 30, 2026. Best-of lists with ticking, for the Mission 193 dashboard (travel.html).
   Nothing personal is written here: places and ticks are read from Scott's own tables after he signs in.
   Ticks are rows in m193_list_ticks. A tick is never deleted: unticking stores "not been". */
(function(){
'use strict';
const NAMES={locations:'MTP regions',tccs:'Travelers’ Century Club',whss:'World Heritage Sites',festivals:'Best festivals',trekkings:'Best treks',ichs:'Living traditions',restaurants:'Best restaurants',hotels:'Best hotels'},L=Object.keys(NAMES);
const PT={locations:'mtp',tccs:'tcc',whss:'whs',festivals:'fest',ichs:'ich'},LP={mtp:'locations',tcc:'tccs',whs:'whss',fest:'festivals',ich:'ichs'};
const ALIAS={'St. Kitts and Nevis':'Saint Kitts and Nevis','St. Vincent and Grenadines':'Saint Vincent and the Grenadines','Federated States of Micronesia':'Micronesia','England':'United Kingdom','Türkiye':'Turkey','Ireland, Republic of':'Ireland','Czech Republic':'Czechia'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),f=n=>n.toLocaleString('en-US'),fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let o,T={},P=null,D={},err='',note=null,tm,yr='';
const S={k:'',v:'mine',c:'',q:'',o:{}};
const fix=n=>{n=String(n||'').trim();return !o.C[n]&&ALIAS[n]&&o.C[ALIAS[n]]?ALIAS[n]:n};
const V=()=>new Set([...Object.values(o.C).filter(c=>c.v).map(c=>c.n),...o.D.terr]);
const row=(id,t,c,x)=>({id,t:String(t).trim(),cs:[...new Set(String(c||'').split('|').map(fix).filter(Boolean))],x:x||''});
const cs=r=>r.cs.length?r.cs:['Everywhere'];
const tick=(k,r)=>T[k+'.'+r.id]||{};
const been=(k,r)=>tick(k,r).been===true;
const open=(k,r)=>{const t=tick(k,r);return !!t.close&&t.been==null};
const nice=n=>o.nice(n);
function lists(){ /* five lists come from the map's own points, three from the list table */
 if(!P||!o.D.pts)return null;
 L.forEach(k=>{if(D[k])return;const a=PT[k]?(o.D.pts[PT[k]]||[]).map(p=>row(p.id,p.t,p.c,k==='festivals'?p.i:'')):(P[k]||[]).map(r=>row(r[0],r[1],r[2]));D[k]=a.sort((a,b)=>fold(a.t).localeCompare(fold(b.t)))});
 return D}
async function load(){
 const all=async()=>{let out=[];for(let i=0;;i+=1000){const{data,error}=await o.sb.from('m193_list_ticks').select('list,item,been,close,why,year').order('list').order('item').range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out}};
 try{const[t,p]=await Promise.all([all(),o.sb.from('m193_list_places').select('list,items')]);if(p.error)throw p.error;
  t.forEach(r=>T[r.list+'.'+r.item]=r);P=Object.fromEntries(p.data.map(r=>[r.list,r.items]))}catch(e){console.error(e);err=e.message||'no connection'}
 draw();o.redraw()}
const Q=()=>L.flatMap(k=>D[k].filter(r=>tick(k,r).close).map(r=>[k,r]));
function rail(){const left=Q().filter(([k,r])=>open(k,r)).length;return`<button class="bl-q" data-bl-l="q" aria-pressed="${S.k==='q'}">Close matches<small>${left?left+' left':'done'}</small></button>`+L.map(k=>{const b=D[k].filter(r=>been(k,r)).length,n=D[k].length;return`<button data-bl-l="${k}" aria-pressed="${S.k===k}">${esc(NAMES[k])}<small>${f(b)} of ${f(n)}</small><i><u style="width:${b?Math.max(1.5,b/n*100):0}%"></u></i></button>`}).join('')}
function qv(){const q=Q(),done=q.filter(([k,r])=>!open(k,r)).length;return`<div class="bl-tl"><h3>Is this one yours?<small>${done} of ${q.length} answered</small></h3></div>`+q.map(([k,r])=>{const t=tick(k,r),c=cs(r).map(nice).join(', ');return`<div class="bl-m"><div><span class="bl-k">${esc(NAMES[k])}</span><br><b>${esc(r.t)}</b>${r.t===c?'':', '+esc(c)}<small>${esc(t.why)}.</small></div><span class="bl-yn"><button data-bl-y="${k}.${r.id}" aria-pressed="${t.been===true}">Yes</button><button data-bl-n="${k}.${r.id}" aria-pressed="${t.been===false}">No</button></span></div>`}).join('')}
function item(k,r){const t=tick(k,r),id=k+'.'+r.id,sub=[cs(r).length>1?cs(r).map(nice).join(', '):'',r.x].filter(Boolean).join(' · ');
 const y=t.been===true?(yr===id?`<input class="bl-yi" type="number" inputmode="numeric" min="1960" max="2040" value="${t.year||''}" data-bl-yv="${id}" aria-label="Year you were at ${esc(r.t)}" placeholder="Year">`:`<button class="bl-yb" data-bl-yr="${id}" aria-label="${t.year?'Change the year, '+t.year:'Add a year'}">${t.year||'+ year'}</button>`):'';
 return`<div class="bl-r"><label><input type="checkbox" data-bl-t="${id}"${t.been===true?' checked':''}><span>${esc(r.t)}${sub?`<small>${esc(sub)}</small>`:''}${t.why&&(t.been===true||open(k,r))?`<small>${open(k,r)?'Close match: ':''}${esc(t.why)}</small>`:''}</span></label>${y}</div>`}
function lv(vis){const k=S.k,all=D[k],q=fold(S.q),cts=new Set();all.forEach(r=>cs(r).forEach(c=>cts.add(c)));
 const mine=r=>cs(r).some(c=>vis.has(c)),m=all.filter(r=>(!S.c||cs(r).includes(S.c))&&(!q||fold(r.t+' '+cs(r).join(' ')).includes(q))&&(S.v==='all'||S.v==='been'&&been(k,r)||S.v==='mine'&&mine(r)||S.v==='left'&&!been(k,r)&&mine(r)));
 const g={};m.forEach(r=>{const h=S.c||cs(r).find(c=>vis.has(c))||cs(r)[0];(g[h]=g[h]||[]).push(r)});const gs=Object.keys(g).sort((a,b)=>vis.has(b)-vis.has(a)||a.localeCompare(b)),force=!!(q||S.c||gs.length<4);
 const body=gs.slice(0,force?12:999).map(c=>{const rs=g[c],op=force||(S.o[c]??S.v==='been'),b=rs.filter(r=>been(k,r)).length;return`<div class="bl-cg"><button data-bl-g="${esc(c)}" aria-expanded="${!!op}"><span>${op?'▾':'▸'} ${esc(nice(c))}</span>${vis.has(c)?'<small class="bl-ok">✓ been</small>':''}<em>${b} of ${rs.length}</em></button>${op?`<div class="bl-rs">${rs.map(r=>item(k,r)).join('')}</div>`:''}</div>`}).join('')+(force&&gs.length>12?`<p class="bl-mt">${f(gs.length-12)} more countries match. Type a little more to narrow it.</p>`:'');
 return`<div class="bl-tl"><h3>${esc(NAMES[k])}<small>${f(m.length)} ${m.length===1?'place':'places'} in ${f(gs.length)} ${gs.length===1?'country':'countries'}</small></h3><div class="bl-seg">${[['mine','Countries I’ve been to'],['left','Not ticked there yet'],['been','Ticked'],['all','Everything']].map(x=>`<button data-bl-v="${x[0]}" aria-pressed="${S.v===x[0]}">${x[1]}</button>`).join('')}</div><select aria-label="Country"><option value="">Every country</option>${[...cts].sort((a,b)=>a.localeCompare(b)).map(c=>`<option value="${esc(c)}"${c===S.c?' selected':''}>${esc(nice(c))}</option>`).join('')}</select><input type="search" placeholder="Search this list" aria-label="Search this list" value="${esc(S.q)}"></div>`+(body||`<p class="bl-mt">${S.v==='been'?'Nothing ticked on this list yet.':'Nothing here matches.'}</p>`)}
function inner(){
 if(err)return`<p class="bl-mt">Your lists could not be opened (${esc(err)}). Reload the page to try again.</p>`;
 if(!lists())return'<p class="bl-mt">Loading your lists…</p>';
 if(!S.k)S.k=Q().some(([k,r])=>open(k,r))?'q':'locations';
 return`<div class="bl-g"><div class="bl-card bl-ls">${rail()}</div><div class="bl-card bl-p">${S.k==='q'?qv():lv(V())}</div></div>`+(note?`<div class="bl-toast" role="status"><span>${esc(note.t)}</span>${note.b.map((b,i)=>`<button data-bl-a="${i}">${esc(b[0])}</button>`).join('')}</div>`:'')}
function draw(){const e=document.getElementById('blx');if(!e)return;const side=document.getElementById('side'),y=side?side.scrollTop:0,wy=scrollY,a=document.activeElement,search=a&&a.matches('#blx input[type=search]'),pos=search?a.selectionStart:0,ls=e.querySelector('.bl-ls'),lx=ls?ls.scrollLeft:0;
 e.innerHTML=inner();bind(e);if(side)side.scrollTop=y;if(scrollY!==wy)scrollTo(0,wy);const nl=e.querySelector('.bl-ls');if(nl)nl.scrollLeft=lx;
 if(search){const i=e.querySelector('input[type=search]');if(i){i.focus({preventScroll:true});try{i.setSelectionRange(pos,pos)}catch(x){}}}
 const yi=e.querySelector('.bl-yi');if(yi)yi.focus({preventScroll:true})}
function say(t,b,stay){note={t,b};clearTimeout(tm);if(!stay)tm=setTimeout(()=>{note=null;draw()},6000);draw()}
async function save(k,id,change){const key=k+'.'+id,old=T[key];T[key]={list:k,item:id,...old,...change};draw();o.redraw();
 const{error}=await o.sb.from('m193_list_ticks').upsert({list:k,item:id,...change,updated_at:new Date().toISOString()},{onConflict:'list,item'});
 if(error){if(old)T[key]=old;else delete T[key];say('Not saved: '+error.message,[],false);o.redraw();return false}
 o.said('Saved');return true}
async function set(key,v){const[k,i]=key.split('.'),id=+i,r=D[k].find(r=>r.id===id),was=tick(k,r).been??null;
 if(!await save(k,id,{been:v}))return;
 const undo=['Undo',()=>{note=null;save(k,id,{been:was})}];
 if(v!==true)return say(v===false?`${r.t} is not ticked.`:'Back to not answered.',[undo]);
 const vis=V(),un=cs(r).filter(c=>o.C[c]);
 if(un.length===1&&!cs(r).some(c=>vis.has(c))){const n=un[0];return say(`Ticked ${r.t}. ${nice(n)} is not on Where I’ve Been. Turn it green too?`,[['Yes, turn it green',()=>green(n)],['No, only this place',()=>{note=null;draw()}],undo],true)}
 say(`Ticked ${r.t}.`,[undo])}
async function green(n){note=null;draw();const res=await o.addCountry(n);if(!res.ok)return say('Not saved: '+res.msg,[],false);say(`${nice(n)} is now on Where I’ve Been.`,[['Undo',async()=>{note=null;const u=await res.undo();u.ok?say(`${nice(n)} is off again.`,[]):say('Not undone: '+u.msg,[])}]])}
function bind(e){if(e.dataset.bound)return;e.dataset.bound=1;
 e.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.blL){S.k=d.blL;S.c=S.q='';S.o={};S.v='mine';yr='';draw();if(innerWidth<761){const s=e.querySelector('.bl-ls'),a=s.querySelector('[aria-pressed=true]');s.scrollLeft=a.offsetLeft-s.offsetLeft-20}}
  else if(d.blV){S.v=d.blV;S.o={};draw()}else if(d.blG!==undefined){S.o[d.blG]=b.getAttribute('aria-expanded')!=='true';draw()}
  else if(d.blY){const t=T[d.blY];set(d.blY,t&&t.been===true?null:true)}else if(d.blN){const t=T[d.blN];set(d.blN,t&&t.been===false?null:false)}
  else if(d.blYr){yr=d.blYr;draw()}else if(d.blA!==undefined&&note){note.b[+d.blA][1]()}});
 e.addEventListener('change',ev=>{ev.stopPropagation();const t=ev.target;if(t.dataset.blT)set(t.dataset.blT,t.checked);else if(t.matches('select')){S.c=t.value;if(S.c&&S.v!=='been')S.v='all';draw()}else if(t.dataset.blYv)year(t)});
 e.addEventListener('input',ev=>{ev.stopPropagation();const t=ev.target;if(t.matches('input[type=search]')){S.q=t.value;if(S.q&&S.v!=='been')S.v='all';draw()}});
 e.addEventListener('keydown',ev=>{const t=ev.target;if(!t.dataset.blYv)return;if(ev.key==='Enter'){ev.preventDefault();t.blur()}if(ev.key==='Escape'){ev.stopPropagation();yr='';draw()}});
 e.addEventListener('focusout',ev=>{const t=ev.target;if(t.dataset.blYv&&yr===t.dataset.blYv&&t.isConnected)setTimeout(()=>{if(yr===t.dataset.blYv){yr='';draw()}},150)})}
function year(t){const key=t.dataset.blYv,[k,i]=key.split('.'),n=t.value===''?null:Math.round(+t.value);yr='';if(n!==null&&!(n>=1960&&n<=2040))return say('That year does not look right.',[]);save(k,+i,{year:n})}
const css=`#blx{margin-top:4px}#blx h3,#blx p{margin:0}#blx button,#blx input,#blx select{font:inherit;color:inherit;cursor:pointer}#blx button{background:none;border:0;padding:0;text-align:left}#blx :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.bl-g{display:grid;grid-template-columns:270px minmax(0,1fr);gap:16px;align-items:start;margin-bottom:70px}.bl-card{background:var(--card);border:1px solid var(--line);border-radius:12px}.bl-ls{overflow:hidden}
#blx .bl-ls button{display:grid;grid-template-columns:1fr auto;gap:1px 8px;width:100%;padding:8px 12px;border-bottom:1px solid var(--line);font-size:13.5px;border-left:3px solid transparent}#blx .bl-ls button:last-child{border-bottom:0}#blx .bl-ls button:hover{background:var(--soft)}#blx .bl-ls button[aria-pressed=true]{background:var(--accentbg);border-left-color:var(--accent);font-weight:700}.bl-ls small{font-weight:400;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}.bl-ls i{grid-column:1/-1;height:3px;border-radius:3px;background:var(--line);overflow:hidden}.bl-ls i u{display:block;height:100%;background:var(--been)}
.bl-ls .bl-q small{border:1px solid var(--line);font-weight:700;border-radius:9px;padding:0 7px;background:var(--soft)}
.bl-tl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line)}#blx .bl-tl h3{font-size:15px;flex:1 1 100%;margin:0}.bl-tl h3 small{font-weight:400;color:var(--muted);font-size:12.5px;margin-left:6px}
.bl-seg{display:flex;gap:5px;flex-wrap:wrap}#blx .bl-seg button{border:1px solid var(--line);border-radius:7px;font-size:12px;padding:5px 9px;background:var(--soft)}#blx .bl-seg button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on);font-weight:700}
#blx .bl-tl input,#blx .bl-tl select{height:29px;border:1px solid var(--line);border-radius:7px;background:var(--card);font-size:12.5px;padding:0 8px;min-width:0}#blx .bl-tl input{flex:1 1 140px}#blx .bl-tl select{flex:0 1 170px}
#blx .bl-cg>button{display:flex;gap:8px;align-items:center;width:100%;padding:7px 12px;background:var(--soft);border-bottom:1px solid var(--line);font-weight:700;font-size:13px}.bl-cg>button small{font-weight:400;color:var(--muted);font-size:12px}.bl-cg>button em{font-style:normal;font-weight:400;margin-left:auto;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}#blx .bl-cg>button .bl-ok{color:var(--been)}
.bl-rs{columns:2;column-gap:0}.bl-r{display:flex;gap:6px;align-items:flex-start;break-inside:avoid;border-bottom:1px solid var(--line)}.bl-r:hover{background:var(--soft)}.bl-r label{flex:1;min-width:0;display:flex;gap:9px;align-items:flex-start;padding:6px 12px;font-size:13.5px;line-height:1.35;cursor:pointer;overflow-wrap:anywhere}#blx .bl-r input[type=checkbox]{appearance:none;flex:none;width:17px;height:17px;border:1.5px solid var(--muted);border-radius:5px;margin:0;display:grid;place-items:center}#blx .bl-r input[type=checkbox]:checked{background:var(--been);border-color:var(--been)}.bl-r input:checked::after{content:"";width:8px;height:4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg) translate(1px,-1px)}.bl-r small{color:var(--muted);font-size:12px;display:block}
#blx .bl-yb{flex:none;font-size:11.5px;color:var(--muted);padding:6px 10px}#blx .bl-yi{flex:none;width:68px;margin:3px 8px 0 0;height:28px;border:1px solid var(--accent);border-radius:6px;background:var(--card);padding:0 6px;font-size:13px}
.bl-m{padding:9px 12px;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:center;font-size:13.5px}.bl-m div{flex:1;min-width:0}.bl-m small{display:block;color:var(--muted);font-size:12.5px}.bl-m .bl-k{font-size:11px;color:var(--accent);font-weight:700}
.bl-yn{flex:none;display:flex;gap:5px}#blx .bl-yn button{border:1px solid var(--line);border-radius:7px;font-size:12px;padding:5px 10px;font-weight:700}#blx .bl-yn button[aria-pressed=true]{background:var(--been);border-color:var(--been);color:#fff}#blx .bl-yn button[data-bl-n][aria-pressed=true]{background:var(--muted);border-color:var(--muted)}
.bl-mt{padding:22px 14px;color:var(--muted);font-size:13.5px}
.bl-toast{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:var(--ink);color:var(--card);border-radius:10px;padding:10px 14px;font-size:13px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;z-index:60;width:max-content;max-width:92vw}#blx .bl-toast button{font-weight:700;text-decoration:underline;padding:6px 0}
@media(max-width:760px){.bl-g{grid-template-columns:minmax(0,1fr)}.bl-ls{display:flex;overflow-x:auto;scrollbar-width:none}#blx .bl-ls button{flex:none;width:auto;min-width:138px;border-bottom:0;border-right:1px solid var(--line);border-left:0;font-size:13px;padding:9px 11px}#blx .bl-ls button[aria-pressed=true]{box-shadow:inset 0 -3px var(--accent)}.bl-rs{columns:1}.bl-r label{padding:11px 12px}#blx .bl-r input[type=checkbox]{width:20px;height:20px}#blx .bl-yb{padding:12px 12px}#blx .bl-yi{height:38px;font-size:16px;margin-top:5px}#blx .bl-seg button,#blx .bl-yn button{padding:9px 12px;font-size:12.5px}#blx .bl-tl input,#blx .bl-tl select{height:38px;font-size:16px;flex:1 1 45%}.bl-m{align-items:flex-start;flex-wrap:wrap}.bl-m div{flex:1 1 100%}#blx .bl-cg>button{padding:11px 12px}}`;
window.BL={
 init(opts){o=opts;const s=document.createElement('style');s.textContent=css;document.head.append(s);load()},
 view(){queueMicrotask(()=>{const e=document.getElementById('blx');if(e)bind(e)});return`<div id="blx">${inner()}</div>`},
 draw,
 got(layer,id){const t=T[LP[layer]+'.'+id];return !!t&&t.been===true}
};
})();
