/* thumbnail-board.js v1.10, Jan 2 2027: a mock-up can be a still picture as well as a film. It takes the place of the drawing, and a tap opens it large (Scott). v1.9: a tiny Park button under each card moves it to a closed Parked section, which opens with a tap; Put back returns it to its place, and the tabs show only their names, no numbers (Scott). v1.8: a thumbnail film holds still and only plays while the mouse is on it (Scott); on a touch screen it holds still and a tap opens the pop-up. v1.7: the film takes the place of the drawing in the thumbnail, silent and looping (Scott); the drawing stays underneath in case a film cannot load. v1.6: a picture can play a film. Tap it and the film opens in a pop-up (Scott). v1.5: the star IS the shortlist (upper left), a small X deletes (upper right), and a speech bubble opens the comment box. Anything shortlisted with the old button counts as starred. v1.4: small pale buttons (see the css). v1.3: paler sources (see the css). v1.2: the text style covers every tab, sources are dimmed, and a record shows its when and verdict only if asked. v1.1: Source Sans is the standard text under the pictures (Scott picked it from six on the real page). v1.0, same day. Scott: "let's make that a master template, because I'm going to use this template for something else as well."
   THE MASTER for every Thumbnail Board page: all the function is here, all the look is in thumbnail-board.css. Nothing about any one place, person or project belongs in either file.
   A page = a copy of thumbnail-board.html that loads its own settings file (copy thumbnail-board-settings.js). Change this file and every board changes.

   SETTINGS: window.BOARD = {
     title, version            heading and version badge
     name, lead                one line under the heading; name is bold
     wait                      shown while it loads
     size                      thumbnail width in pixels (180 when left out)
     text                      style of the words under the pictures: now, sf, roboto, plex, archivo, barlow or source (source when left out; now is Arial)
     tryText                   true shows a row of buttons to try each text style on the real page; the choice is kept with the other taps
     key                       where taps are kept in this browser, for a board without a sign-in. One key per board.
     store:{url,key,table,data,picks,films}   private board: content and taps live in a table (k, v, updated_at) and need a sign-in
     data:{...}                the content, for a board without a sign-in
     tabs:[{id,kind,label,data,...}]    shown in this order; data names a part of the content }

   KINDS OF TAB, and what the content for each looks like:
     browse  pictures to look through.   {items:[card], notesTitle, notes:[text]}   or {sections:[{t, items:[card]}]}
     pick    pictures to choose from: a star is the shortlist, a speech bubble is a comment, Park tucks a card away in a closed section, an X deletes, and you can add your own.   {sections:[{t, items:[card]}]}   extra settings: one, many, add, old, star, hist (earlier verdict shown on each card; leave out for a cleaner card), links
     names   words to keep or remove.    {items:[{t, d, pick, keep}]}   extra settings: keepTitle, newTitle, listTitle
     record  a plain list to look back on.   [[group, name, text, when, verdict, quote]]   extra settings: note, jump (id of a pick tab), star, labels (true shows when and verdict), links
   FILMS, in any browse or pick tab: give the card film:address, or, for a private board, name a part of the content with films on the tab, {card title: file name} or {card title: {film:file name, small:name of a small copy for the thumbnail}} or, for a still picture, {picture:file name, small:name of a small copy}}, and the private storage place with films in store. On a card the small copy is small:address.
   card = {t:title, who, say, img:address or svg:drawing, film:address, small:address, alt, href, src:[[label, address]], pick:small label, old:earlier wording}. An address that starts with # jumps to that card in another tab.
   A part of the content may also be ready-made HTML (older boards). Only use that for content you wrote yourself. */
{
const S=window.BOARD,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),url=u=>/^(https?:|data:image\/|#|[\w./-]+$)/i.test(u||'')?esc(u):'#',slug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cap=t=>t[0].toUpperCase()+t.slice(1),mk=(c,n,o={})=>Object.assign(document.createElement(c),{className:n},o),list=a=>a.map(v=>'- '+v).join('\n')||'- none yet',flip=(a,n)=>a.includes(n)?a.filter(x=>x!==n):[...a,n];
const say=h=>{$('#page').innerHTML='<p class="wait" role="status">'+h+'</p>'};
document.title=S.title+' · Project YOU';$('#bt').textContent=S.title;$('#bv').textContent=S.version;$('#login h1').textContent=S.title;$('#page').style.setProperty('--tile',(S.size||180)+'px');say(esc(S.wait||'Opening…'));
let busy=false,up=false,ST=null,tm=0,dirty=false,stamp=null,redraw=()=>{};
/* where things are kept: a private table behind a sign-in, or this browser */
const P=S.store,sb=P&&supabase.createClient(P.url,P.key),LS='thumbnail-board:'+(S.key||S.title);
const put=async(v,at)=>{if(P)return(await sb.from(P.table).upsert({k:P.picks,v,updated_at:at})).error;try{localStorage.setItem(LS,JSON.stringify(v))}catch(e){return e}};
async function go(){if(busy||up)return;busy=true;$('#login').classList.add('hidden');$('#app').classList.remove('hidden');
 try{let D=S.data;if(P){const{data,error}=await sb.from(P.table).select('k,v,updated_at').in('k',[P.data,P.picks]);if(error)throw error;const c=data.find(r=>r.k===P.data),p=data.find(r=>r.k===P.picks);
   if(!c)return say('This account cannot read this page. Please sign in with yours.');D=c.v;ST=p?p.v:null;stamp=p?p.updated_at:null}
  else try{ST=JSON.parse(localStorage.getItem(LS))}catch(e){ST=null}
  show(D);up=true}
 catch(e){console.error(e);say('This page did not load. Check your connection and reload it.')}finally{busy=false}}
function out(){up=false;ST=null;$('#page').innerHTML='';$('#app').classList.add('hidden');$('#login').classList.remove('hidden')}
$('#lf').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('#email').value.trim(),password:$('#pass').value});if(error)$('#loginErr').textContent=error.message;else go()};
/* saving: every tap is kept. A failed save says so and is tried again on the next tap or when the page comes back. */
const note=(t,bad)=>{const s=$('#saved');if(s){s.textContent=t;s.className=bad?'bad':''}};
async function save(){clearTimeout(tm);tm=0;if(!up||!dirty)return;dirty=false;const at=new Date().toISOString(),error=await put(JSON.parse(JSON.stringify(ST)),at);
 if(error){console.error(error);dirty=true;note('Not saved yet. Check your connection, then tap anything to try again.',1)}else{stamp=at;if(!dirty)note(P?'Saved to your account':'Saved in this browser')}}
const keep=()=>{dirty=true;note('Saving…');clearTimeout(tm);tm=setTimeout(save,500)};
addEventListener('pagehide',()=>{if(tm)save()});
/* taps made on another device show when you come back to this tab */
document.addEventListener('visibilitychange',async()=>{if(document.hidden){if(tm)save();return}if(!up)return;if(dirty)return save();if(!P)return;const{data}=await sb.from(P.table).select('v,updated_at').eq('k',P.picks);const r=data&&data[0];if(r&&!dirty&&+new Date(r.updated_at)!==+new Date(stamp)){ST=r.v;stamp=r.updated_at;redraw()}});

const TX=[['now','Now: Arial','Arial'],['sf','1 San Francisco','-apple-system,BlinkMacSystemFont,Inter,Arial'],['roboto','2 Roboto Condensed'],['plex','3 IBM Plex Condensed','IBM Plex Sans Condensed'],['archivo','4 Archivo Narrow'],['barlow','5 Barlow Semi Condensed'],['source','6 Source Sans','Source Sans 3']];
/* ---------- drawing the content ---------- */
const src=a=>(a||[]).map(([t,u])=>/^#/.test(u)?`<a href="${esc(u)}" data-go>${esc(t)}</a>`:`<a href="${url(u)}" target="_blank" rel="noopener">${esc(t)}</a>`);
const pic=c=>{const i=c.img?`<img loading="lazy" alt="${esc(c.alt||c.t)}" src="${url(c.img)}">`:c.svg||'';return!i?'':c.href?`<a class="ph" href="${url(c.href)}" target="_blank" rel="noopener">${i}</a>`:`<div class="ph">${i}</div>`};
const card=(c,pick)=>`<article class="c" id="${(pick?'my-':'')+slug(c.t)}"${c.film?` data-film="${esc(c.film)}" data-small="${esc(c.small||c.film)}"`:''}>${pic(c)}<h3>${esc(c.t)}${c.pick?` <i>${esc(c.pick)}</i>`:''}</h3>${c.who?`<p class="who">${esc(c.who)}</p>`:''}<p class="say">${esc(c.say)}</p>${c.old?`<p class="old"><b>Before:</b> ${esc(c.old)}</p>`:''}${c.src&&c.src.length?`<p class="src">${pick?'Inspired by '+src(c.src).join(' and '):src(c.src).join(' · ')}</p>`:''}${pick?`<div class="kb"><button type="button" class="k" data-n="${esc(c.t)}" aria-pressed="false"></button><button type="button" class="dl">Delete</button></div>`:''}</article>`;
const secs=(d,pick)=>(d.sections||[{items:d.items}]).map(s=>`<section${s.t?'':' class="nt"'}>${s.t?`<h2>${esc(s.t)} <small>${s.items.length}</small></h2>`:''}<div class="g${s.t?' g2':''}">${s.items.map(c=>card(c,pick)).join('')}</div></section>`).join('');
const DRAW={
 browse:d=>secs(d)+(d.notes?`<section><h2>${esc(d.notesTitle||'Good to know')}</h2><ul>${d.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:''),
 pick:(d,t)=>`<button type="button" class="tg" id="tg"></button>${secs(d,1)}<section id="dsec" hidden><h2>Deleted ${esc(t.many)} <small id="dc" aria-live="polite"></small></h2><div class="g g2" id="dg"></div></section><section id="mine"><h2>My list</h2><textarea id="out" readonly aria-label="My shortlist"></textarea><button type="button" class="cp" id="cp">Copy my list</button></section>`,
 names:(d,t)=>{const n=(x,i)=>`<div class="nm" data-v="${esc(x.t)}" data-d="${x.keep?'keep':'new'}"><b>${i+1}. ${esc(x.t)}</b><span class="t">${esc(x.d)}</span><div class="nb">${[['keep','Keep'],['remove','Remove'],['back','Put back']].map(([s,w])=>`<button type="button" data-s="${s}" aria-label="${w} ${esc(x.t)}">${w}</button>`).join('')}</div></div>`;
  return`<section><h2>${esc(t.keepTitle||'Shortlisted names')} <small id="c-keep" aria-live="polite"></small></h2><div class="os ns" id="z-keep"></div><p class="em" id="e-keep">Nothing here yet. Tap Keep on a name below.</p></section><section><h2>${esc(t.newTitle||'To decide')} <small id="c-new"></small></h2><div class="os ns" id="z-new">${d.items.map(n).join('')}</div><p class="em" id="e-new">You have been through all of these.</p></section><section id="rs"><h2>Removed <small id="c-remove"></small></h2><div class="os ns" id="z-remove"></div></section><section><h2>${esc(t.listTitle||'My names')}</h2><textarea id="no" readonly aria-label="My name shortlist"></textarea><button type="button" class="cp" id="np">Copy my names</button></section>`},
 record:()=>''};
/* inside a tab, ids become data-r, so one board can hold several tabs of the same kind */
const own=p=>$$('[id]',p).forEach(e=>{if(!e.matches('article')){e.dataset.r=e.id;e.removeAttribute('id')}});

function show(D){
const B=$('#page'),seen={};
/* the first tab of a kind keeps its taps at the top level; another one of the same kind keeps its own under more[its id] */
const TS=S.tabs.map((t,i)=>{const t2={one:'idea',many:'ideas',...t,i,d:D[t.data]},k=t.kind;if(seen[k])t2.key=t.id;seen[k]=1;return t2});
B.innerHTML='<p class="lead"></p><div class="tabs" role="tablist">'+TS.map(t=>`<button type="button" role="tab" id="t${t.i}" aria-controls="p${t.i}">${esc(t.label)}</button>`).join('')+'</div>'+(S.tryText?`<div class="tx" role="group" aria-label="Text under the pictures">Try the text under the pictures: ${TX.map(([k,n,f])=>`<button type="button" data-tx="${k}" style="font-family:${/,/.test(f||'')?f:`'${f||n.slice(2)}'`}">${n}</button>`).join('')}</div>`:'')+'<p id="saved" role="status"></p><div class="bar" hidden><div><span aria-live="polite"></span><a href="#">See and copy my list</a></div></div>'+TS.map(t=>`<div id="p${t.i}" class="tp-${t.kind}" role="tabpanel" aria-labelledby="t${t.i}"></div>`).join('');
const L=$('.lead',B);if(S.name)L.innerHTML=`<b>${esc(S.name)}</b> `;L.append(S.lead||D.lead||'');
const T=$$('[role=tab]',B),bar=$('.bar',B);let cur=0;
const slot=t=>{if(!t.key)return ST;ST.more=ST.more||{};return ST.more[t.key]=ST.more[t.key]||{}};
TS.forEach(t=>{t.p=$('#p'+t.i);t.p.innerHTML=typeof t.d==='string'?t.d:DRAW[t.kind](t.d,t);own(t.p);t.r=n=>$(`[data-r="${n}"]`,t.p)});
const tab=i=>{cur=i;T.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;TS[j].p.hidden=i!==j});const t=TS[i];bar.hidden=t.kind!=='pick';if(S.tryText)$('.tx',B).hidden=!/pick|browse/.test(t.kind);if(t.onshow)t.onshow()};
T.forEach((b,i)=>{b.onclick=()=>{tab(i);history.replaceState(null,'','#'+TS[i].id);if(scrollY>b.offsetTop)scrollTo(0,0)};b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=T[(i+d+T.length)%T.length];n.click();n.focus()}}});
const shade=c=>{const d=c.closest('details');if(d)d.open=true};
$$('[data-go]',B).forEach(a=>a.onclick=e=>{e.preventDefault();const c=document.getElementById(a.getAttribute('href').slice(1)),p=c&&c.closest('[role=tabpanel]');if(!p)return;tab(TS.findIndex(t=>t.p===p));shade(c);c.scrollIntoView()});
$('a',bar).onclick=e=>{e.preventDefault();TS[cur].r('mine').scrollIntoView()};
const cpy=(o,b)=>{o.focus();o.select();const t=b.textContent,d=()=>{b.textContent='Copied';setTimeout(()=>b.textContent=t,1600)};if(navigator.clipboard)navigator.clipboard.writeText(o.value).then(d,()=>document.execCommand('copy')&&d());else if(document.execCommand('copy'))d()};
const when=(t,w)=>{const m=Object.keys(t.links||{}).find(k=>w.startsWith(k));return m?`<a href="${url(t.links[m])}" target="_blank" rel="noopener">${esc(w)}</a>`:esc(w)};
const KIND={
browse(t){t.fix=t.draw=()=>{}},

record(t){const O=t.d||[],star=D[t.star]||[];
 t.p.innerHTML=(t.note?`<p class="on">${esc(t.note)}</p>`:'')+[...new Set(O.map(x=>x[0]))].map(g=>{const l=O.filter(x=>x[0]===g);return`<section><h2>${esc(g)} <small>${l.length}</small></h2>${l.map(x=>`<div class="or"><div>${t.jump?`<button type="button" data-oj="${esc(x[1])}">${esc(x[1])}</button>`:`<b>${esc(x[1])}</b>`}${star.includes(x[1])?'<span class="os1" title="On your shortlist">★</span>':''}<p>${esc(x[2])}</p></div><div>${t.labels?`<small>${when(t,x[3]||'')}${x[4]?(x[3]?'. ':'')+esc(x[4]):''}</small>`:''}${x[5]?`<q>${esc(x[5])}</q>`:''}</div></div>`).join('')}</section>`}).join('');
 $$('[data-oj]',t.p).forEach(b=>b.onclick=()=>{const j=TS.find(x=>x.id===t.jump),h=j&&j.H.find(h=>h.n===b.dataset.oj);if(!h)return;T[j.i].click();shade(h.a);h.a.scrollIntoView({block:'center'});h.st.offsetParent&&h.st.focus({preventScroll:true})});t.fix=t.draw=()=>{}},

pick(t){const r=t.r,one=t.one,many=t.many,hist=D[t.hist]||{},A=()=>slot(t),early=$('.g',t.p);
 /* tools, and a group at the top for cards added by hand */
 const tools=mk('div','tools'),tg=r('tg');tg.replaceWith(tools);if(t.old){tools.append(tg);tg.textContent='Show '+t.old;tg.setAttribute('aria-pressed','false');tg.onclick=()=>{const v=t.p.classList.toggle('show');tg.textContent=(v?'Hide ':'Show ')+t.old;tg.setAttribute('aria-pressed',v)}}
 const an=mk('button','tg',{type:'button',textContent:(/^[aeiou]/i.test(one)?'Add an ':'Add a ')+one});an.dataset.r='an';an.setAttribute('aria-expanded','false');if(t.add!==false)tools.append(an);
 tools.insertAdjacentHTML('afterend',`<form data-r="af" hidden><input data-r="afn" maxlength="80" placeholder="Name of the ${esc(one)}" aria-label="Name of the ${esc(one)}" required><input data-r="afd" maxlength="240" placeholder="What it is, in one sentence" aria-label="What it is"><button class="tg">Add</button></form><section hidden><h2>${esc(cap(many))} you added <small></small></h2><div class="g g2" data-r="ag"></div></section>`);
 const grow=x=>{if(!x.offsetParent)return;x.style.height='auto';x.style.height=Math.max(21,x.scrollHeight+2)+'px'};t.onshow=()=>$$('.cm',t.p).forEach(x=>x.value&&grow(x));
 r('dsec').insertAdjacentHTML('beforebegin',`<details class="pks" data-r="pks" hidden><summary><h2>Parked ${esc(many)} <small data-r="pc" aria-live="polite"></small></h2></summary><div class="g g2" data-r="pg"></div></details>`);
 const X='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>',BUB='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h9a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H8l-3.2 2.7V11H3.5A1.5 1.5 0 0 1 2 9.5V4a1.5 1.5 0 0 1 1.5-1.5z"/></svg>';
 const draw=()=>{const s=A(),del=s.del,park=s.park.filter(n=>!del.includes(n)),away=n=>del.includes(n)||park.includes(n);H.forEach(h=>{const gone=del.includes(h.n),pk=park.includes(h.n),on=s.star.includes(h.n);if(!gone&&!pk)h.g.append(h.a);h.pk.textContent=pk?'Put back':'Park';h.pk.title=pk?'':'Tuck this away under Parked '+many;h.pk.setAttribute('aria-label',(pk?'Put back ':'Park ')+h.n);h.st.textContent=on?'★':'☆';h.st.setAttribute('aria-pressed',on);h.st.title=on?'Take off my shortlist':'Add to my shortlist';h.st.setAttribute('aria-label','Shortlist: '+h.n);if(document.activeElement!==h.cm)h.cm.value=s.c[h.n]||'';const has=!!h.cm.value.trim(),op=h.open??has;h.cm.hidden=!op;h.cb.classList.toggle('has',has);h.cb.setAttribute('aria-expanded',op);h.cb.title=has?'My comment':'Add a comment';h.cb.setAttribute('aria-label',(has?'My comment on ':'Add a comment to ')+h.n);if(gone)h.d.textContent='Put back';else h.d.innerHTML=X;h.d.title=gone?'':'Delete';h.d.setAttribute('aria-label',(gone?'Put back ':'Delete ')+h.n)});
  del.forEach(n=>r('dg').append(H.find(h=>h.n===n).a));park.forEach(n=>r('pg').append(H.find(h=>h.n===n).a));r('pks').hidden=!park.length;if(!park.length)r('pks').open=false;r('pc').textContent=park.length;H.forEach(h=>{const s=h.g.parentNode,c=$('small',s);s.hidden=!h.g.children.length;if(c)c.textContent=h.g.children.length});
  r('dsec').hidden=!del.length;r('dc').textContent=del.length;const k=H.map(h=>h.n).filter(n=>s.star.includes(n)&&!away(n)),count=()=>{$('span',bar).textContent=k.length+' '+(k.length===1?one:many)+' on my shortlist'+(park.length?' · '+park.length+' parked':'')};t.count=count;if(cur===t.i)count();
  const cs=Object.entries(s.c).filter(([,x])=>x.trim()),base=H.filter(h=>(h.g===early||h.g.dataset.r==='ag')&&!away(h.n)).map(h=>h.n);
  s.top=[...new Set([...k,...base])].map(n=>({t:n,b:$('.say',H.find(h=>h.n===n).a).textContent}));
  r('out').value=`${t.listHead||'My '+many}, shortlist (${k.length}):\n${list(k)}${cs.length?`\n\nComments:\n${cs.map(([n,x])=>`- ${n}: ${x.trim()}`).join('\n')}`:''}${park.length?`\n\nParked (${park.length}):\n${list(park)}`:''}${del.length?`\n\nDeleted (${del.length}):\n${list(del)}`:''}`};
 const act=h=>{h.st.onclick=()=>{const s=A();s.star=flip(s.star,h.n);s.short=[...s.star];draw();h.st.focus({preventScroll:true});keep()};h.cm.oninput=()=>{const v=h.cm.value,s=A();s.c=Object.fromEntries([...Object.entries(s.c).filter(([n])=>n!==h.n),...(v.trim()?[[h.n,v]]:[])]);grow(h.cm);draw();h.cm.focus({preventScroll:true});keep()};h.cb.onclick=()=>{h.open=h.cm.hidden;draw();if(h.open){if(h.cm.value)grow(h.cm);h.cm.focus({preventScroll:true})}};h.pk.onclick=()=>{const y=scrollY,L=$$('.pk',h.a.parentNode),i=L.indexOf(h.pk);A().park=flip(A().park,h.n);draw();const nx=L[i+1]||L[i-1];if(nx&&nx.offsetParent)nx.focus({preventScroll:true});scrollTo({top:y,behavior:'instant'});keep()};h.d.onclick=()=>{const y=scrollY;A().del=flip(A().del,h.n);draw();scrollTo({top:y,behavior:'instant'});keep()}};
 /* every card gets the star, the X, what was said before, a speech bubble with its comment box, and Park */
 const wire=(a,n)=>{const kb=$('.kb',a),d=$('.dl',a),cb=mk('button','cb',{type:'button',innerHTML:BUB}),st=mk('button','st',{type:'button'}),cm=mk('textarea','cm',{rows:1,placeholder:'Add a comment'}),e=hist[n],pk=mk('button','pk',{type:'button'}),ft=mk('div','ft'),h={n,a,g:a.parentNode,d,st,cb,cm,pk};ft.append(cb,pk);cm.setAttribute('aria-label','Comment on '+n);st.dataset.n=n;a.prepend(st,d);
  if(e)kb.insertAdjacentHTML('beforebegin',`<p class="hs">${when(t,e[0])}${e[1]?': '+esc(e[1]):''}.${e[2]?` <q>${esc(e[2])}</q>`:''}</p>`);kb.replaceWith(ft,cm);act(h);return h};
 const H=t.H=$$('.k',t.p).map(x=>wire(x.closest('article'),x.dataset.n));
 const mine=()=>{for(const m of A().add)if(!H.some(h=>h.n===m.n)){const a=mk('article','c');a.innerHTML=`<h3>${esc(m.n)}</h3><p class="say">${esc(m.d)}</p><div class="kb"><button type="button" class="k"></button><button type="button" class="dl"></button></div>`;r('ag').prepend(a);H.unshift(wire(a,m.n))}};
 /* {short:[names], del:[names], park:[names tucked away], star:[the shortlist], short:[the same, for older copies of this page], c:{name:comment}, add:[{n,d}], top:[{t,b}] what another page may show as the shortlist} */
 t.fix=()=>{const s=A();s.add=s.add||[];mine();const ok=a=>(a||[]).filter(n=>H.some(h=>h.n===n));s.star=ok([...new Set([...(s.star||D[t.star]||[]),...(s.short||[])])]);s.short=[...s.star];s.c=s.c||{};s.del=ok(s.del);s.park=ok(s.park)};t.draw=draw;
 const af=r('af'),afn=r('afn'),openF=v=>{af.hidden=!v;an.setAttribute('aria-expanded',v);if(v)afn.focus()};an.onclick=()=>openF(af.hidden);
 af.onsubmit=e=>{e.preventDefault();const n=afn.value.trim();if(!n)return;if(H.some(h=>h.n.toLowerCase()===n.toLowerCase())){afn.setCustomValidity('There is already one with that name.');afn.reportValidity();return}A().add.push({n,d:r('afd').value.trim()});mine();draw();af.reset();openF(false);keep()};afn.oninput=()=>afn.setCustomValidity('');
 r('cp').onclick=e=>cpy(r('out'),e.currentTarget);const s0=t.onshow;t.onshow=()=>{s0();if(t.count)t.count()}},

names(t){const r=t.r,A=()=>slot(t),NB=$$('.nm',t.p),num=v=>parseInt(NB.find(w=>w.dataset.v===v).textContent);
 /* names:[{v,s,p}]: s is keep, new or remove, p is where it was before */
 t.fix=()=>{const s=A();s.names=(s.names||[]).filter(m=>NB.some(x=>x.dataset.v===m.v));NB.forEach(x=>{if(!s.names.some(m=>m.v===x.dataset.v))s.names.push({v:x.dataset.v,s:x.dataset.d})})};
 const draw=t.draw=()=>{const of=s=>A().names.filter(m=>m.s===s).map(m=>m.v);['keep','new','remove'].forEach(s=>{const k=of(s);if(s==='new')k.sort((a,b)=>num(a)-num(b));k.forEach(v=>r('z-'+s).append(NB.find(x=>x.dataset.v===v)));r('c-'+s).textContent=s==='new'?k.length+' left to decide':k.length;const e=r('e-'+s);if(e)e.hidden=k.length>0});
  const k=of('keep'),x=of('remove');r('rs').hidden=!x.length;r('no').value=`My shortlisted names (${k.length}):\n${list(k)}${x.length?`\n\nRemoved (${x.length}):\n${list(x)}`:''}`};
 NB.forEach(x=>$$('button',x).forEach(b=>b.onclick=()=>{const N=A().names,i=N.findIndex(m=>m.v===x.dataset.v),m=N[i],s=b.dataset.s;if(s==='back')m.s=m.p||'new';else{m.p=m.s;m.s=s;if(s==='keep'){N.splice(i,1);N.push(m)}}draw();keep()}));r('np').onclick=e=>cpy(r('no'),e.currentTarget)}};
TS.forEach(t=>KIND[t.kind](t));
/* films: the picture becomes a button, and one shared pop-up plays them all. Close with the X, Esc, or a tap outside. */
const fd=mk('dialog','film');fd.innerHTML='<div><p></p><button type="button" class="fx" aria-label="Close the film"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg></button></div><video controls playsinline preload="auto"></video><img alt="" hidden><p class="fm" role="status"></p>';
const fv=$('video',fd),fi=$('img',fd),fm=$('.fm',fd);let turn=0,still=false;
const stop=()=>{turn++;fv.pause();fv.removeAttribute('src');fv.load();fi.hidden=true;fi.removeAttribute('src')},bad=()=>{fv.hidden=fi.hidden=true;fm.textContent='This '+(still?'picture':'film')+' did not load. Close this, check your connection, and tap the picture again.'};
const at=async f=>{if(!P||!P.films||/^https?:/i.test(f))return f;const{data,error}=await sb.storage.from(P.films).createSignedUrl(f,3600);if(error)throw error;return data.signedUrl};
const play=async(n,f,pic)=>{const me=++turn;still=!!pic;fd.classList.toggle('still',still);$('p',fd).textContent=n;fd.setAttribute('aria-label',(still?'Picture: ':'Film: ')+n);$('.fx',fd).setAttribute('aria-label',still?'Close the picture':'Close the film');fv.hidden=still;fi.hidden=true;fm.textContent='Loading the '+(still?'picture':'film')+'…';fd.showModal();
 try{const u=await at(f);if(me!==turn)return;if(still){fi.alt=n;fi.src=u;return}fv.src=u;fv.play().catch(()=>{})}catch(e){if(me===turn){console.error(e);bad()}}};
fv.onloadeddata=()=>{fm.textContent='';fv.style.aspectRatio=fv.videoWidth+'/'+fv.videoHeight;fv.loop=fv.duration<15};fv.onerror=()=>{if(fv.getAttribute('src'))bad()};
fi.onload=()=>{fm.textContent='';fi.hidden=false;fd.style.setProperty('--r',fi.naturalWidth/fi.naturalHeight)};fi.onerror=()=>{if(fi.getAttribute('src'))bad()};
fd.onclose=()=>{if(!fd.open)stop()};fd.onclick=e=>{if(e.target===fd||e.target.closest('.fx'))fd.close()};
/* in the thumbnail: the small copy replaces the drawing once it can play, holds still on its first picture, and plays while the mouse (or the keyboard) is on it */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const thumb=async(b,f)=>{try{const v=mk('video','tv',{muted:true,loop:true,playsInline:true,preload:'auto',tabIndex:-1});v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.onloadeddata=()=>{v.onloadeddata=null;const old=$(':scope>svg:not(.pl),:scope>img',b);if(old)old.hidden=true,old.setAttribute('hidden','');b.prepend(v);const c=b.closest('article'),on=()=>{if(!calm)v.play().catch(()=>{})},off=()=>{v.pause();v.currentTime=0};
  c.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const w=e.target.closest('.fl,.st,.dl');if(w&&v.paused)on();else if(!w&&!v.paused)off()});c.addEventListener('pointerleave',off);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))on()});b.addEventListener('blur',off);if(b.matches(':hover')&&matchMedia('(hover:hover)').matches)on()};v.src=await at(f);v.load()}catch(e){console.error(e)}};
const swap=async(b,f)=>{try{const i=mk('img','ti',{alt:''});i.onload=()=>{const old=$(':scope>svg,:scope>img',b);if(old)old.hidden=true,old.setAttribute('hidden','');b.prepend(i)};i.src=await at(f)}catch(e){console.error(e)}};
TS.forEach(t=>{const F=D[t.films]||{};$$('article',t.p).forEach(a=>{const h=$('h3',a),n=(t.H||[]).find(h=>h.a===a)?.n||(h?h.firstChild.textContent.trim():''),q=F[n]||{},pic=q.picture,f=pic||a.dataset.film||q.film||F[n],p=$('.ph',a);if(!f||!p)return;
 const b=mk('button','ph fl',{type:'button',title:pic?'See it large':'Play the film'});b.append(...p.childNodes);if(!pic)b.insertAdjacentHTML('beforeend','<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M9.8 7.8v8.4l6.6-4.2z"/></svg>');b.setAttribute('aria-label',(pic?'See the picture large: ':'Play the film: ')+n);p.replaceWith(b);b.onclick=()=>play(n,f,pic);(pic?swap:thumb)(b,a.dataset.small||q.small||f)})});
if($('.fl',B))B.append(fd);
const words=()=>{const k=S.tryText&&ST.text||S.text||'source';B.dataset.text=k;$$('[data-tx]',B).forEach(b=>b.setAttribute('aria-pressed',b.dataset.tx===k))};$$('[data-tx]',B).forEach(b=>b.onclick=()=>{ST.text=b.dataset.tx;words();keep()});
redraw=()=>{if(!ST||typeof ST!=='object')ST={};words();TS.forEach(t=>{t.fix();t.draw()})};
const pn=$('.pynav'),stick=()=>B.style.setProperty('--stick',(pn&&/sticky|fixed/.test(getComputedStyle(pn).position)?pn.offsetHeight:0)+'px');stick();addEventListener('load',()=>setTimeout(stick,300));addEventListener('resize',stick);
redraw();tab(Math.max(0,TS.findIndex(t=>'#'+t.id===location.hash)))}
if(P){sb.auth.onAuthStateChange((e,s)=>{if(!s)out()});sb.auth.getSession().then(({data:{session}})=>session?go():out())}else go();
}
