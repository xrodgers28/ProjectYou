/* What I made: history view, v1.2 (Jan 2, 2027). One list (made_items) and one set of pictures (made_shots), shared with the weekly banner.
   A row shows here when built_on is set. done_on empty = In progress. level 3/2/1 = Core, Useful, Just for fun. Nothing is ever deleted. */
(function(){
var S=window.MADE_HISTORY,host=null,root=null,items=[],shots={},tab='All',wait=0,err='',loading=false,back=null;
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function db(){return window.sb&&window.sb.from?window.sb:null}
function today(){try{return PY.today()}catch(e){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date(Date.now()-72e5))}}
function day(k){return new Date(k+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})}
function days(a,b){var n=Math.round((Date.parse(b)-Date.parse(a))/864e5)+1;return n+(n===1?' day':' days')}
function lev(n){return S.levels.filter(function(l){return l.n===n})[0]||S.levels[1]}
function color(p){var h=S.projects.filter(function(x){return x.name===p})[0];return h?h.color:'#7a6bb5'}
var CSS=":host{all:initial}.ov{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#eef1f6;color:#1f2a44;font:14px/1.3 'Source Sans 3',Arial,sans-serif}*{box-sizing:border-box}main{width:90%;margin:0 auto;padding:12px 0 50px}"
+".top{display:flex;gap:12px;align-items:center;justify-content:space-between}h1{font-size:26px;color:#2f5a74;margin:0}.x{font:inherit;font-weight:700;color:#2f5a74;background:#fff;border:1px solid #c9d2de;border-radius:8px;min-height:44px;padding:0 14px;cursor:pointer}.sub{color:#5b6472;margin:2px 0 8px;font-size:14px}"
+".bar{background:#1c1b1a;border-radius:8px;padding:3px 6px;display:flex;gap:4px;flex-wrap:wrap}.bar button{background:none;border:0;color:#fff;font:inherit;font-weight:700;font-size:12.5px;min-height:30px;padding:0 12px;border-radius:6px;cursor:pointer}.bar button[aria-pressed=true]{background:#fff;color:#1c1b1a}.bar i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}"
+".key{font-size:12px;color:#8790a0;margin:6px 0 0}h2{font-size:16px;margin:12px 0 8px}.now{display:grid;grid-template-columns:repeat(auto-fill,200px);gap:10px 16px}.done{display:grid;grid-template-columns:repeat(auto-fill,174px);gap:10px 12px}"
+".card{position:relative;min-width:0}.card>a{display:block;position:relative;border-radius:4px;overflow:hidden;text-decoration:none}.card>a::before{content:'';display:block;height:4px;width:100%;background:var(--p)}.card.r2>a::before{width:50%}.card.r1>a::before{opacity:.25}"
+".card img,.card .ph{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border:1px solid #d5dbe5;border-top:0;background:#fff}.card .ph{display:flex;align-items:center;justify-content:center;color:#8790a0;font-size:12px}.card.r3>a{box-shadow:0 2px 7px #1f2a4426}"
+".when{position:absolute;left:0;right:0;bottom:0;padding:3px 6px;background:#1f2a44e6;color:#fff;font-size:11.5px;opacity:0;transition:opacity .15s;pointer-events:none}.card:hover .when,.card:focus-within .when{opacity:1}"
+".card b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;line-height:16px;height:32px;margin:5px 0 1px}.card p{height:30px;font-size:12.5px;line-height:15px;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}"
+".mini{position:relative;margin-top:3px;font:inherit;font-size:11px;line-height:15px;padding:0 6px;color:#8790a0;background:#fff;border:1px solid #dfe3e9;border-radius:5px;cursor:pointer}.mini::after{content:'';position:absolute;inset:-10px -4px}"
+".done .card>a{filter:saturate(.3);opacity:.65;transition:filter .15s,opacity .15s}.done .card b{color:#6b7385}.done .card:hover>a,.done .card:focus-within>a{filter:none;opacity:1}.done .card:hover b,.done .card:focus-within b{color:#1f2a44}"
+".pin{position:absolute;top:10px;right:6px;z-index:2;width:12px;height:12px;border-radius:50%;border:1px solid #3d4657;background:transparent;padding:0;cursor:pointer}.pin::after{content:'';position:absolute;inset:-14px}"
+".pop{position:absolute;top:26px;right:2px;z-index:3;display:flex;gap:2px;background:#fff;border:1px solid #c9d2de;border-radius:9px;padding:3px;box-shadow:0 6px 16px #1f2a4433}.pop[hidden]{display:none}.opt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:44px;min-height:44px;background:none;border:0;border-radius:7px;cursor:pointer;font:inherit;font-size:11px;color:#5b6472;padding:0 4px}.opt[aria-pressed=true]{background:#eef1f6;color:#1f2a44}.opt i{width:13px;height:13px;border-radius:50%;border:1.5px solid var(--p)}"
+".empty{border:1px dashed #9aa6b4;border-radius:10px;padding:12px;color:#5b6472}.err{background:#fdecec;border:1px solid #e5a3a3;border-radius:8px;padding:8px 12px;margin:8px 0}.toast{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#1f2a44;color:#fff;border-radius:8px;padding:8px 14px;font-size:13px}.toast:empty{display:none}"
+"@media(hover:none){.when{opacity:1}}@media(max-width:600px){.now,.done{grid-template-columns:repeat(2,minmax(0,1fr))}}";
function say(m){var t=root.querySelector('.toast');t.textContent=m}
function save(x,patch,msg){var sb=db(),old={};for(var k in patch){old[k]=x[k];x[k]=patch[k]}
 patch.updated_at=new Date().toISOString();err='';
 sb.from('made_items').update(patch).eq('id',x.id).select('id').then(function(r){if(r.error||!r.data||!r.data.length){for(var k in old)x[k]=old[k];err='That did not save. Check you are signed in, then try again.';say('');draw()}},function(){for(var k in old)x[k]=old[k];err='That did not save. Check your connection, then try again.';say('');draw()});
 if(msg)say(msg)}
function card(x,fin){var c=E('div','card r'+x.level),a=E('a');c.style.setProperty('--p',color(x.label));
 if(x.path&&x.path.indexOf('tw:')!==0){a.href=x.path;a.target='_blank';a.rel='noopener'}a.setAttribute('aria-label',(a.href?'Open ':'Picture of ')+x.title);if(!a.href)a.title='This one lives in your TreadWell folder, so it cannot open from here.';
 if(shots[x.path]){var i=E('img');i.src=shots[x.path];i.alt='';a.append(i)}else a.append(E('div','ph','No picture yet'));
 a.append(E('span','when',x.dates_rough?'Built about '+day(x.built_on):fin?(x.built_on===x.done_on?day(x.built_on):day(x.built_on)+' to '+day(x.done_on))+' · '+days(x.built_on,x.done_on):'Began '+day(x.built_on)+' · '+days(x.built_on,today())+' so far'));
 var h=E('b',null,x.title);h.title=x.title;c.append(a,h);if(!fin)c.append(E('p',null,x.blurb||''));
 var m=E('button','mini',fin?'Reopen':'Finish for now');m.type='button';m.onclick=function(){save(x,{done_on:fin?null:today()},x.title+(fin?': back in progress':': finished for now'));draw()};c.append(m);
 var pin=E('button','pin'),pop=E('div','pop');pin.type='button';pin.setAttribute('aria-label','Set level for '+x.title+', now '+lev(x.level).name);pin.setAttribute('aria-expanded','false');pop.hidden=true;
 S.levels.forEach(function(l){var o=E('button','opt');o.type='button';o.append(E('i'),E('span',null,l.short));o.setAttribute('aria-label',l.name);o.setAttribute('aria-pressed',x.level===l.n);
  o.onclick=function(){save(x,{level:l.n},x.title+': '+l.name);c.className='card r'+l.n;pop.hidden=true;pin.setAttribute('aria-expanded','false');[].forEach.call(pop.children,function(k){k.setAttribute('aria-pressed',k===o)});clearTimeout(wait);wait=setTimeout(function(){say('');draw()},1800)};pop.append(o)});
 pin.onclick=function(){var shut=pop.hidden;closePops();pop.hidden=!shut;pin.setAttribute('aria-expanded',shut)};c.append(pin,pop);return c}
function closePops(){[].forEach.call(root.querySelectorAll('.pop'),function(p){p.hidden=true});[].forEach.call(root.querySelectorAll('.pin'),function(p){p.setAttribute('aria-expanded','false')})}
function draw(){if(!root)return;var main=root.querySelector('main');main.textContent='';
 var top=E('div','top'),x=E('button','x','Close');x.type='button';x.onclick=close;top.append(E('h1',null,S.title),x);main.append(top);
 var first=items.reduce(function(a,i){return !a||i.built_on<a?i.built_on:a},'');main.append(E('p','sub',first?day(first)+', '+first.slice(0,4)+' to '+day(today())+', '+today().slice(0,4):''));
 if(err)main.append(E('div','err',err));
 if(loading){main.append(E('div','empty','Looking up what you made…'));return}
 var bar=E('div','bar');['All'].concat(S.projects.map(function(p){return p.name})).forEach(function(n){var b=E('button',null,n);b.type='button';b.setAttribute('aria-pressed',tab===n);if(n!=='All'){var d=E('i');d.style.background=color(n);b.prepend(d)}b.onclick=function(){tab=n;draw()};bar.append(b)});main.append(bar);
 main.append(E('p','key','Line: full is Core, half is Useful, faint is Just for fun. Tap the circle on a picture to change it.'));
 [[false,'In progress','now'],[true,'Finished for now','done']].forEach(function(k){var l=items.filter(function(i){return !!i.done_on===k[0]&&(tab==='All'||i.label===tab)}).sort(function(a,b){var x=a.done_on||a.built_on,y=b.done_on||b.built_on;return x<y?1:x>y?-1:b.id-a.id});
  main.append(E('h2',null,k[1]));if(!l.length){main.append(E('div','empty',err&&!items.length?'Nothing to show.':'Nothing here yet.'));return}var g=E('div',k[2]);l.forEach(function(i){g.append(card(i,k[0]))});main.append(g)})}
function load(){var sb=db();if(!sb){err='Sign in to Project YOU to see this.';loading=false;draw();return}
 loading=true;err='';draw();
 sb.from('made_items').select('id,title,label,path,built_on,done_on,level,blurb,dates_rough').not('built_on','is',null).eq('dismissed',false).then(function(r){
  if(r.error){err='I could not load the list. Check you are signed in.';loading=false;draw();return}
  items=r.data||[];loading=false;draw();
  var paths=items.map(function(i){return i.path}).filter(Boolean);if(paths.length)sb.from('made_shots').select('path,img').in('path',paths).then(function(s){(s.data||[]).forEach(function(p){if(p.img)shots[p.path]=p.img});draw()})
 },function(){err='I could not load the list. Check your connection.';loading=false;draw()})}
function close(){if(!host)return;host.remove();host=root=null;clearTimeout(wait);document.removeEventListener('keydown',esc);document.documentElement.style.overflow='';
 if(location.hash==='#made-history')try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(back&&back.focus)back.focus()}
function esc(e){if(e.key!=='Escape')return;if(root.querySelector('.pop:not([hidden])'))closePops();else close()}
function open(){if(host)return;back=document.activeElement;
 if(!document.getElementById('mh-font')){var f=E('link');f.id='mh-font';f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;700&display=swap';document.head.append(f)}
 host=E('div');host.id='madeHistory';root=host.attachShadow({mode:'open'});var st=E('style',null,CSS),ov=E('div','ov'),t=E('div','toast');ov.setAttribute('role','dialog');ov.setAttribute('aria-label',S.title);t.setAttribute('role','status');ov.append(E('main'),t);root.append(st,ov);
 ov.addEventListener('click',function(e){if(!e.target.closest('.pin,.pop'))closePops()});document.addEventListener('keydown',esc);document.documentElement.style.overflow='hidden';document.body.append(host);
 try{history.replaceState(null,'','#made-history')}catch(e){}
 load()}
window.MadeHistory={open:open,close:close};
})();
