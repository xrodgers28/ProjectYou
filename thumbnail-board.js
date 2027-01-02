/* thumbnail-board.js v2.4, Jan 2 2027: a card with a film or picture never shows its drawing, a soft still of the film stands in until it loads; the small labels are off unless marks:true (Scott). Scott, Jan 2 2027: a change to Travel Rituals is made here, in the template, so every board has it. v2.3: no numbers beside the headlines, and marks:false leaves out the small labels; adding one is now a pale dashed box after the last card, like the Photo Picker's (Scott). v2.2: another page that shows the top ideas gets the shortlist first, then the ideas, so it is never empty. v2.1: Ideas come first and the Shortlist second; picks saved by v2.0 are swapped once to match, and the X sits last in the row of tiny buttons (Scott). v2.0: a Choose page has three places only: Shortlist, the rest, and Parked (closed). Tiny buttons move a card to the other two, and Undo takes a move back. With more in the settings there are no tabs: the other parts are small links at the bottom (Scott). v1.10: a mock-up can be a still picture as well as a film. It takes the place of the drawing, and a tap opens it large (Scott). v1.9: a tiny Park button under each card moves it to a closed Parked section, which opens with a tap; Put back returns it to its place, and the tabs show only their names, no numbers (Scott). v1.8: a thumbnail film holds still and only plays while the mouse is on it (Scott); on a touch screen it holds still and a tap opens the pop-up. v1.7: the film takes the place of the drawing in the thumbnail, silent and looping (Scott); the drawing stays underneath in case a film cannot load. v1.6: a picture can play a film. Tap it and the film opens in a pop-up (Scott). v1.5: the star IS the shortlist (upper left), a small X deletes (upper right), and a speech bubble opens the comment box. Anything shortlisted with the old button counts as starred. v1.4: small pale buttons (see the css). v1.3: paler sources (see the css). v1.2: the text style covers every tab, sources are dimmed, and a record shows its when and verdict only if asked. v1.1: Source Sans is the standard text under the pictures (Scott picked it from six on the real page). v1.0, same day. Scott: "let's make that a master template, because I'm going to use this template for something else as well."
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
     more:{title, links:[[label,address]]}    leave the row of tabs out: the first tab is the page, and the others, plus any links, sit in one small line at the bottom
     marks:true    shows a small colored label beside a title (the field pick in the content); without it they are left out
     tabs:[{id,kind,label,data,...}]    shown in this order; data names a part of the content }

   KINDS OF TAB, and what the content for each looks like:
     browse  pictures to look through.   {items:[card], notesTitle, notes:[text]}   or {sections:[{t, items:[card]}]}
     pick    pictures to choose from, in three places: the ideas, the Shortlist, and Parked. Tiny buttons (or the star) move a card, a speech bubble is a comment, an X deletes, and you can add your own. Groups in the content only set the order.   {sections:[{t, items:[card]}]}   extra settings: one, many, add, old, start (true: the first group begins as the ideas, and the groups after it begin on the shortlist), star, hist (earlier verdict shown on each card; leave out for a cleaner card), links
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
const card=(c,pick)=>`<article class="c" id="${(pick?'my-':'')+slug(c.t)}"${c.film?` data-film="${esc(c.film)}" data-small="${esc(c.small||c.film)}"${c.still?` data-still="${esc(c.still)}"`:''}`:''}>${pic(c)}<h3>${esc(c.t)}${c.pick?` <i>${esc(c.pick)}</i>`:''}</h3>${c.who?`<p class="who">${esc(c.who)}</p>`:''}<p class="say">${esc(c.say)}</p>${c.old?`<p class="old"><b>Before:</b> ${esc(c.old)}</p>`:''}${c.src&&c.src.length?`<p class="src">${pick?'Inspired by '+src(c.src).join(' and '):src(c.src).join(' · ')}</p>`:''}${pick?`<div class="kb"><button type="button" class="k" data-n="${esc(c.t)}" aria-pressed="false"></button><button type="button" class="dl">Delete</button></div>`:''}</article>`;
const secs=(d,pick)=>(d.sections||[{items:d.items}]).map(s=>`<section${s.t?'':' class="nt"'}>${s.t?`<h2>${esc(s.t)}</h2>`:''}<div class="g${s.t?' g2':''}">${s.items.map(c=>card(c,pick)).join('')}</div></section>`).join('');
const DRAW={
 browse:d=>secs(d)+(d.notes?`<section><h2>${esc(d.notesTitle||'Good to know')}</h2><ul>${d.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:''),
 pick:(d,t)=>`<button type="button" class="tg" id="tg"></button>${secs(d,1)}<section id="dsec" hidden><h2>Deleted ${esc(t.many)}</h2><div class="g g2" id="dg"></div></section><section id="mine"><h2>My list</h2><textarea id="out" readonly aria-label="My shortlist"></textarea><button type="button" class="cp" id="cp">Copy my list</button></section>`,
 names:(d,t)=>{const n=(x,i)=>`<div class="nm" data-v="${esc(x.t)}" data-d="${x.keep?'keep':'new'}"><b>${i+1}. ${esc(x.t)}</b><span class="t">${esc(x.d)}</span><div class="nb">${[['keep','Keep'],['remove','Remove'],['back','Put back']].map(([s,w])=>`<button type="button" data-s="${s}" aria-label="${w} ${esc(x.t)}">${w}</button>`).join('')}</div></div>`;
  return`<section><h2>${esc(t.keepTitle||'Shortlisted names')}</h2><div class="os ns" id="z-keep"></div><p class="em" id="e-keep">Nothing here yet. Tap Keep on a name below.</p></section><section><h2>${esc(t.newTitle||'To decide')}</h2><div class="os ns" id="z-new">${d.items.map(n).join('')}</div><p class="em" id="e-new">You have been through all of these.</p></section><section id="rs"><h2>Removed</h2><div class="os ns" id="z-remove"></div></section><section><h2>${esc(t.listTitle||'My names')}</h2><textarea id="no" readonly aria-label="My name shortlist"></textarea><button type="button" class="cp" id="np">Copy my names</button></section>`},
 record:()=>''};
/* inside a tab, ids become data-r, so one board can hold several tabs of the same kind */
const own=p=>$$('[id]',p).forEach(e=>{if(!e.matches('article')){e.dataset.r=e.id;e.removeAttribute('id')}});

function show(D){
const B=$('#page'),seen={};
/* the first tab of a kind keeps its taps at the top level; another one of the same kind keeps its own under more[its id] */
const TS=S.tabs.map((t,i)=>{const t2={one:'idea',many:'ideas',...t,i,d:D[t.data]},k=t.kind;if(seen[k])t2.key=t.id;seen[k]=1;return t2});
B.innerHTML='<p class="lead"></p><div class="tabs" role="tablist">'+TS.map(t=>`<button type="button" role="tab" id="t${t.i}" aria-controls="p${t.i}">${esc(t.label)}</button>`).join('')+'</div>'+(S.tryText?`<div class="tx" role="group" aria-label="Text under the pictures">Try the text under the pictures: ${TX.map(([k,n,f])=>`<button type="button" data-tx="${k}" style="font-family:${/,/.test(f||'')?f:`'${f||n.slice(2)}'`}">${n}</button>`).join('')}</div>`:'')+'<p id="saved" role="status"></p><div class="bar" hidden><div><nav aria-label="On this page"><button type="button" data-j="i"></button><button type="button" data-j="s">Shortlist</button><button type="button" data-j="p">Parked</button></nav><span class="bm" aria-live="polite"></span><button type="button" data-j="m">See and copy my list</button></div></div><div class="bk" hidden><button type="button">‹ Back to <span></span></button><h2></h2></div>'+TS.map(t=>`<div id="p${t.i}" class="tp-${t.kind}" role="tabpanel" aria-labelledby="t${t.i}"></div>`).join('');
const L=$('.lead',B);if(S.name)L.innerHTML=`<b>${esc(S.name)}</b> `;L.append(S.lead||D.lead||'');
const T=$$('[role=tab]',B),bar=$('.bar',B);let cur=0,y0=0;const M=S.more,bk=$('.bk',B),low=t=>t.label.replace(/^[A-Z](?=[a-z ])/,c=>c.toLowerCase());if(M){$('.tabs',B).hidden=true;$('span',bk).textContent=low(TS[0]);B.insertAdjacentHTML('beforeend',`<p class="more">${esc(M.title||'More')}: ${[...TS.slice(1).map(t=>`<a href="#${esc(t.id)}" data-m="${t.i}">${esc(t.label)}</a>`),...(M.links||[]).map(([l,u])=>`<a href="${url(u)}">${esc(l)}</a>`)].join(' · ')}</p>`)}
const slot=t=>{if(!t.key)return ST;ST.more=ST.more||{};return ST.more[t.key]=ST.more[t.key]||{}};
TS.forEach(t=>{t.p=$('#p'+t.i);t.p.innerHTML=typeof t.d==='string'?t.d:DRAW[t.kind](t.d,t);own(t.p);$$('h2>small',t.p).forEach(x=>x.remove());if(S.marks!==true)$$('h3>i,.nm b>i',t.p).forEach(x=>x.remove());t.r=n=>$(`[data-r="${n}"]`,t.p)});
const tab=i=>{cur=i;T.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;TS[j].p.hidden=i!==j});const t=TS[i];bar.hidden=t.kind!=='pick';if(t.kind==='pick')$('[data-j=i]',bar).textContent=cap(t.many);if(M){bk.hidden=!i;$('h2',bk).textContent=t.label;$('.more',B).hidden=!!i}if(S.tryText)$('.tx',B).hidden=!/pick|browse/.test(t.kind);if(t.onshow)t.onshow()};
T.forEach((b,i)=>{b.onclick=()=>{tab(i);history.replaceState(null,'','#'+TS[i].id);if(scrollY>b.offsetTop)scrollTo(0,0)};b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=T[(i+d+T.length)%T.length];n.click();n.focus()}}});
const shade=c=>{const d=c.closest('details');if(d)d.open=true};
$$('[data-m]',B).forEach(a=>a.onclick=e=>{e.preventDefault();y0=scrollY;T[a.dataset.m].click();scrollTo(0,0)});$('button',bk).onclick=()=>{T[0].click();scrollTo({top:y0,behavior:'instant'})};
$$('[data-go]',B).forEach(a=>a.onclick=e=>{e.preventDefault();if(!cur)y0=scrollY;const c=document.getElementById(a.getAttribute('href').slice(1)),p=c&&c.closest('[role=tabpanel]');if(!p)return;tab(TS.findIndex(t=>t.p===p));shade(c);c.scrollIntoView()});
$$('[data-j]',bar).forEach(b=>b.onclick=()=>TS[cur].jump(b.dataset.j));
const cpy=(o,b)=>{o.focus();o.select();const t=b.textContent,d=()=>{b.textContent='Copied';setTimeout(()=>b.textContent=t,1600)};if(navigator.clipboard)navigator.clipboard.writeText(o.value).then(d,()=>document.execCommand('copy')&&d());else if(document.execCommand('copy'))d()};
const when=(t,w)=>{const m=Object.keys(t.links||{}).find(k=>w.startsWith(k));return m?`<a href="${url(t.links[m])}" target="_blank" rel="noopener">${esc(w)}</a>`:esc(w)};
const KIND={
browse(t){t.fix=t.draw=()=>{}},

record(t){const O=t.d||[],star=D[t.star]||[];
 t.p.innerHTML=(t.note?`<p class="on">${esc(t.note)}</p>`:'')+[...new Set(O.map(x=>x[0]))].map(g=>{const l=O.filter(x=>x[0]===g);return`<section><h2>${esc(g)}</h2>${l.map(x=>`<div class="or"><div>${t.jump?`<button type="button" data-oj="${esc(x[1])}">${esc(x[1])}</button>`:`<b>${esc(x[1])}</b>`}${star.includes(x[1])?'<span class="os1" title="On your shortlist">★</span>':''}<p>${esc(x[2])}</p></div><div>${t.labels?`<small>${when(t,x[3]||'')}${x[4]?(x[3]?'. ':'')+esc(x[4]):''}</small>`:''}${x[5]?`<q>${esc(x[5])}</q>`:''}</div></div>`).join('')}</section>`}).join('');
 $$('[data-oj]',t.p).forEach(b=>b.onclick=()=>{const j=TS.find(x=>x.id===t.jump),h=j&&j.H.find(h=>h.n===b.dataset.oj);if(!h)return;T[j.i].click();shade(h.a);h.a.scrollIntoView({block:'center'});h.st.offsetParent&&h.st.focus({preventScroll:true})});t.fix=t.draw=()=>{}},

pick(t){const r=t.r,one=t.one,many=t.many,hist=D[t.hist]||{},A=()=>slot(t),g1=$('.g',t.p),first=t.start&&g1?$$('.k',g1).map(k=>k.dataset.n):[];
 /* tools */
 const tools=mk('div','tools'),tg=r('tg');tg.replaceWith(tools);if(t.old){tools.append(tg);tg.textContent='Show '+t.old;tg.setAttribute('aria-pressed','false');tg.onclick=()=>{const v=t.p.classList.toggle('show');tg.textContent=(v?'Hide ':'Show ')+t.old;tg.setAttribute('aria-pressed',v)}}
 /* the last box in the ideas: a pale plus that turns into two lines to fill in */
 const ab=mk('div','ab'),addW=(/^[aeiou]/i.test(one)?'Add an ':'Add a ')+one;ab.innerHTML=`<button type="button" data-r="an" aria-expanded="false"><span aria-hidden="true">+</span>${esc(addW)}</button><form data-r="af" hidden><input data-r="afn" maxlength="80" placeholder="Name of the ${esc(one)}" aria-label="Name of the ${esc(one)}" required><textarea data-r="afd" maxlength="240" placeholder="What it is, in one sentence" aria-label="What it is"></textarea><div><button class="pk">Add</button><button type="button" class="pk" data-r="ax">Cancel</button></div></form>`;const an=$('button',ab);
 /* one page, three places: the ideas, the Shortlist, and Parked, which stays closed until it is tapped. Deleted cards and the list as text are closed too. */
 const old=$$('section',t.p).filter(s=>!/^(dsec|mine)$/.test(s.dataset.r)),open=(k,h,e)=>`<section data-r="${k}s"><h2>${h}</h2><div class="g g2" data-r="${k}g"></div><p class="em" data-r="${k}e">${e}</p></section>`,fold=(k,h)=>`<details class="pks" data-r="${k}s"><summary><h2>${h}</h2></summary><div class="g g2" data-r="${k}g"></div></details>`;
 tools.insertAdjacentHTML('afterend',`${open('i',esc(cap(many)),'You have sorted them all.')}${open('s','Shortlist','Nothing here yet. Tap Shortlist under any '+esc(one)+'.')}${fold('p','Parked')}${fold('d','Deleted')}${fold('m','My list as text')}`);
 r('mg').replaceWith(r('out'),r('cp'));
 const grow=x=>{if(!x.offsetParent)return;x.style.height='auto';x.style.height=Math.max(21,x.scrollHeight+2)+'px'};t.onshow=()=>$$('.cm',t.p).forEach(x=>x.value&&grow(x));
 const X='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>',BUB='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h9a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H8l-3.2 2.7V11H3.5A1.5 1.5 0 0 1 2 9.5V4a1.5 1.5 0 0 1 1.5-1.5z"/></svg>';
 const NAME={star:'Shortlist',idea:cap(many),park:'Parked',del:'Deleted'},BOX={star:'s',idea:'i',park:'p',del:'d'},LISTS=['star','park','del'],at=n=>{const s=A();return LISTS.find(l=>s[l].includes(n))||'idea'};
 const draw=()=>{const s=A(),P={star:[],idea:[],park:[],del:[]};H.forEach(h=>{const w=at(h.n),on=w==='star',gone=w==='del';P[w].push(h.n);r(BOX[w]+'g').append(h.a);if(w==='idea'&&t.add!==false)r('ig').append(ab);
   h.st.textContent=on?'★':'☆';h.st.setAttribute('aria-pressed',on);h.st.title=on?'Take off my shortlist':'Add to my shortlist';h.st.setAttribute('aria-label','Shortlist: '+h.n);
   for(const[k,b]of h.mv){b.hidden=k===w||gone;b.setAttribute('aria-label',(k==='idea'?'Back to '+many+': ':b.textContent+' ')+h.n)}
   if(document.activeElement!==h.cm)h.cm.value=s.c[h.n]||'';const has=!!h.cm.value.trim(),op=h.open??has;h.cm.hidden=!op;h.cb.classList.toggle('has',has);h.cb.setAttribute('aria-expanded',op);h.cb.title=has?'My comment':'Add a comment';h.cb.setAttribute('aria-label',(has?'My comment on ':'Add a comment to ')+h.n);if(gone)h.d.textContent='Put back';else h.d.innerHTML=X;h.d.title=gone?'':'Delete';h.d.setAttribute('aria-label',(gone?'Put back ':'Delete ')+h.n)});
  for(const w in P){const k=BOX[w],n=P[w].length;const e=r(k+'e');if(e)e.hidden=n>0;else{r(k+'s').hidden=!n;if(!n)r(k+'s').open=false}}
  $('[data-j=p]',bar).hidden=!P.park.length;
  const cs=Object.entries(s.c).filter(([,x])=>x.trim());s.short=[...s.star];s.top=[...P.star,...P.idea].map(n=>({t:n,b:$('.say',H.find(h=>h.n===n).a).textContent}));
  r('out').value=`${t.listHead||'My '+many}, ${many} (${P.idea.length}):\n${list(P.idea)}\n\nShortlist (${P.star.length}):\n${list(P.star)}${P.park.length?`\n\nParked (${P.park.length}):\n${list(P.park)}`:''}${P.del.length?`\n\nDeleted (${P.del.length}):\n${list(P.del)}`:''}${cs.length?`\n\nComments:\n${cs.map(([n,x])=>`- ${n}: ${x.trim()}`).join('\n')}`:''}`};
 /* a move keeps the page still under the finger, says where the card went, and can be undone */
 const hold=(box,f)=>{const y=box.getBoundingClientRect().top;f();scrollBy({top:box.getBoundingClientRect().top-y,behavior:'instant'})};
 const move=(h,to)=>{const s=A(),box=h.a.closest('section,details'),was=LISTS.map(l=>[l,[...s[l]]]),near=h.a.nextElementSibling||h.a.previousElementSibling;
  hold(box,()=>{LISTS.forEach(l=>s[l]=s[l].filter(n=>n!==h.n));if(to!=='idea')s[to].push(h.n);draw()});const nh=near&&H.find(x=>x.a===near);if(nh)(nh.mv.find(([,b])=>!b.hidden)||[0,nh.d])[1].focus({preventScroll:true});
  const m=$('.bm',bar),u=mk('button','',{type:'button',textContent:'Undo'});m.textContent=h.n+(to==='idea'?' is back in ':to==='del'?' is in ':' moved to ')+NAME[to]+' ';m.append(u);u.onclick=()=>{const s=A();hold(box.hidden?r('is'):box,()=>{was.forEach(([l,v])=>s[l]=v);draw()});m.textContent='';keep()};keep()};
 const act=h=>{h.st.onclick=()=>move(h,at(h.n)==='star'?'idea':'star');for(const[k,b]of h.mv)b.onclick=()=>move(h,k);h.d.onclick=()=>move(h,at(h.n)==='del'?'idea':'del');h.cm.oninput=()=>{const v=h.cm.value,s=A();s.c=Object.fromEntries([...Object.entries(s.c).filter(([n])=>n!==h.n),...(v.trim()?[[h.n,v]]:[])]);grow(h.cm);draw();h.cm.focus({preventScroll:true});keep()};h.cb.onclick=()=>{h.open=h.cm.hidden;draw();if(h.open){if(h.cm.value)grow(h.cm);h.cm.focus({preventScroll:true})}}};
 /* every card gets the star, what was said before, a speech bubble with its comment box, tiny buttons for the other two places, and a tiny X last */
 const wire=(a,n)=>{const kb=$('.kb',a),d=$('.dl',a),cb=mk('button','cb',{type:'button',innerHTML:BUB}),st=mk('button','st',{type:'button'}),cm=mk('textarea','cm',{rows:1,placeholder:'Add a comment'}),e=hist[n],mv=[['idea',cap(many)],['star','Shortlist'],['park','Park']].map(([k,w])=>[k,mk('button','pk',{type:'button',textContent:w})]),ft=mk('div','ft'),h={n,a,d,st,cb,cm,mv};d.className='pk dx';ft.append(cb,...mv.map(m=>m[1]),d);cm.setAttribute('aria-label','Comment on '+n);st.dataset.n=n;a.prepend(st);
  if(e)kb.insertAdjacentHTML('beforebegin',`<p class="hs">${when(t,e[0])}${e[1]?': '+esc(e[1]):''}.${e[2]?` <q>${esc(e[2])}</q>`:''}</p>`);kb.replaceWith(ft,cm);act(h);return h};
 const H=t.H=$$('.k',t.p).map(x=>wire(x.closest('article'),x.dataset.n));
 H.forEach(h=>r('ig').append(h.a));if(t.add!==false)r('ig').append(ab);old.forEach(s=>s.remove());r('dsec').remove();r('mine').remove();
 const mine=()=>{for(const m of A().add)if(!H.some(h=>h.n===m.n)){const a=mk('article','c');a.innerHTML=`<h3>${esc(m.n)}</h3><p class="say">${esc(m.d)}</p><div class="kb"><button type="button" class="k"></button><button type="button" class="dl"></button></div>`;r('ig').append(a);H.push(wire(a,m.n))}};
 /* {star:[the shortlist], short:[the same, for older copies of this page], park:[names], del:[names], c:{name:comment}, add:[{n,d}], sorted:1 once the groups have been shared out, flip:1 once that is the v2.1 way round (a v2.0 pick without it is swapped once), top:[{t,b}] what another page may show: the shortlist first, then the ideas}. A name is in one list at most. */
 t.fix=()=>{const s=A();s.add=s.add||[];mine();const ok=(a,...no)=>[...new Set(a||[])].filter(n=>H.some(h=>h.n===n)&&!no.some(l=>l.includes(n)));s.del=ok(s.del);s.park=ok(s.park,s.del);const all=H.map(h=>h.n),was=[...(s.star||D[t.star]||[]),...(s.short||[])];s.star=ok(!first.length||s.flip?was:s.sorted?all.filter(n=>!was.includes(n)):[...was,...all.filter(n=>!first.includes(n)&&!s.add.some(m=>m.n===n))],s.del,s.park);s.sorted=s.flip=1;s.short=[...s.star];s.c=s.c||{}};t.draw=draw;
 t.jump=k=>{const x=r(k+'s');if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView()};
 const af=$('form',ab),afn=$('input',ab),openF=v=>{af.hidden=!v;an.hidden=v;an.setAttribute('aria-expanded',v);if(v)afn.focus();else an.focus({preventScroll:true})};an.onclick=()=>openF(true);$('[data-r=ax]',af).onclick=()=>{af.reset();openF(false)};af.onkeydown=e=>{if(e.key==='Escape')openF(false)};
 af.onsubmit=e=>{e.preventDefault();const n=afn.value.trim();if(!n)return;if(H.some(h=>h.n.toLowerCase()===n.toLowerCase())){afn.setCustomValidity('There is already one with that name.');afn.reportValidity();return}A().add.push({n,d:$('textarea',af).value.trim()});mine();draw();af.reset();openF(false);keep()};afn.oninput=()=>afn.setCustomValidity('');
 r('cp').onclick=e=>cpy(r('out'),e.currentTarget)},

names(t){const r=t.r,A=()=>slot(t),NB=$$('.nm',t.p),num=v=>parseInt(NB.find(w=>w.dataset.v===v).textContent);
 /* names:[{v,s,p}]: s is keep, new or remove, p is where it was before */
 t.fix=()=>{const s=A();s.names=(s.names||[]).filter(m=>NB.some(x=>x.dataset.v===m.v));NB.forEach(x=>{if(!s.names.some(m=>m.v===x.dataset.v))s.names.push({v:x.dataset.v,s:x.dataset.d})})};
 const draw=t.draw=()=>{const of=s=>A().names.filter(m=>m.s===s).map(m=>m.v);['keep','new','remove'].forEach(s=>{const k=of(s);if(s==='new')k.sort((a,b)=>num(a)-num(b));k.forEach(v=>r('z-'+s).append(NB.find(x=>x.dataset.v===v)));const e=r('e-'+s);if(e)e.hidden=k.length>0});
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
/* in the thumbnail: a soft still (field still, a tiny picture as a data address) shows from the first moment and the small copy covers it once it can play; the drawing is never shown. It holds still on its first picture, and plays while the mouse (or the keyboard) is on it */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const thumb=async(b,f)=>{try{const v=mk('video','tv',{muted:true,loop:true,playsInline:true,preload:'auto',tabIndex:-1});v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.onloadeddata=()=>{v.onloadeddata=null;$('.lo',b).after(v);const c=b.closest('article'),on=()=>{if(!calm)v.play().catch(()=>{})},off=()=>{v.pause();v.currentTime=0};
  c.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const w=e.target.closest('.fl,.st,.dl');if(w&&v.paused)on();else if(!w&&!v.paused)off()});c.addEventListener('pointerleave',off);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))on()});b.addEventListener('blur',off);if(b.matches(':hover')&&matchMedia('(hover:hover)').matches)on()};v.src=await at(f);v.load()}catch(e){console.error(e)}};
const swap=async(b,f)=>{try{const i=mk('img','ti',{alt:''});i.onload=()=>$('.lo',b).after(i);i.src=await at(f)}catch(e){console.error(e)}};
TS.forEach(t=>{const F=D[t.films]||{};$$('article',t.p).forEach(a=>{const h=$('h3',a),n=(t.H||[]).find(h=>h.a===a)?.n||(h?h.firstChild.textContent.trim():''),q=F[n]||{},pic=q.picture,f=pic||a.dataset.film||q.film||F[n],p=$('.ph',a);if(!f||!p)return;
 const b=mk('button','ph fl',{type:'button',title:pic?'See it large':'Play the film'});b.innerHTML=a.dataset.still||q.still?`<img class="lo" alt="" src="${esc(a.dataset.still||q.still)}">`:'<span class="lo"></span>';if(!pic)b.insertAdjacentHTML('beforeend','<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M9.8 7.8v8.4l6.6-4.2z"/></svg>');b.setAttribute('aria-label',(pic?'See the picture large: ':'Play the film: ')+n);p.replaceWith(b);b.onclick=()=>play(n,f,pic);(pic?swap:thumb)(b,a.dataset.small||q.small||f)})});
if($('.fl',B))B.append(fd);
const words=()=>{const k=S.tryText&&ST.text||S.text||'source';B.dataset.text=k;$$('[data-tx]',B).forEach(b=>b.setAttribute('aria-pressed',b.dataset.tx===k))};$$('[data-tx]',B).forEach(b=>b.onclick=()=>{ST.text=b.dataset.tx;words();keep()});
redraw=()=>{if(!ST||typeof ST!=='object')ST={};words();TS.forEach(t=>{t.fix();t.draw()})};
const pn=$('.pynav'),stick=()=>B.style.setProperty('--stick',(pn&&/sticky|fixed/.test(getComputedStyle(pn).position)?pn.offsetHeight:0)+'px');stick();addEventListener('load',()=>setTimeout(stick,300));addEventListener('resize',stick);
redraw();tab(Math.max(0,TS.findIndex(t=>'#'+t.id===location.hash)))}
if(P){sb.auth.onAuthStateChange((e,s)=>{if(!s)out()});sb.auth.getSession().then(({data:{session}})=>session?go():out())}else go();
}
