/* What I made this week, habits dashboard banner. v2.7 (Dec 6, 2026).
   Scott's weekly highlight reel. The window shade suggests what he made that week, he taps the
   ones worth showing off (or types his own and tags it with a label), presses "Take screenshots
   and build banner", and the closed strip becomes a contact sheet of real screenshots of those
   pages. Once built, only a tiny grey Edit at the bottom right opens it again.
   Picks live in made_items, labels in made_labels, pictures in made_shots. A picked page with no
   picture yet asks for one (a made_shots row with no image) and the overnight job takes it.
   v2.7, Scott: tapping the banner (title or empty space) drops the window shade down again to pick other projects for the week. The
   Edit link is now a clear 'Change picks' button. Tapping a picture that links to a page still opens the page.
   v2.6, Scott: suggestions Claude added from its notes (Aug to mid Sep, chats it cannot search) carry a
   small amber "From Claude's notes, check this" line so he can confirm or x them.
   v2.5, Scott: the week arrows moved up to sit on the right of the "Tap the ones worth showing off" line,
   in the empty space there, instead of at the very bottom.
   v2.4, Scott: small week arrows at the bottom of the drop-down step back and forward a week at a
   time, so he can tidy past weeks without leaving it. It all feeds his Year In Review, so it is worth
   getting right. The dashboard's own week picker still moves the banner too.
   v2.3, Scott: every tick saves the moment he taps it, so nothing he picks is lost on a reload or
   when the page is updated. Before, ticks only saved when he pressed the build button.
   v2.2, Scott: every suggestion's wording can be changed. Tap the small pencil, type, press Enter (Esc
   cancels). The strip caption follows. The "Made Nov 23 to Nov 29" line in the shade is gone.
   v2.1, Scott: the banner follows the dashboard's week picker. Step back a week and it shows what he
   made that week (headline "What I made that week"). Weeks that have not happened yet show the current week.
   v2.0, Scott: a "Find my big builds" button in the shade asks Claude to search this week's chats.
   It goes to Claude's hourly to-do pickup (6am to 10pm), so new suggestions arrive within the hour;
   the button then reads "Asked Claude at 10:40pm". Big builds only, at most 6, never one he x'd.
   v1.9, Scott: every suggestion has a small x to take it off the list. It is hidden, not lost: the
   overnight job and Claude's chat search will not suggest it again, and an Undo shows for a moment.
   v1.8, Scott: the banner is always the same height, the one it had with four across. Everything
   stays on one row and the pictures get narrower as more are added, rather than wrapping onto a
   second row and making the banner taller. At six or more the titles are short, so the full title
   shows on rollover.
   v1.7, Scott: a tile only becomes a link when its picture belongs to a real page on the site. The
   TreadWell pictures and his own dropped-in ones are shown but not clickable, so there are no dead links.
   v1.6, Scott: he can drop in his own picture. The Add your own row has an "Add a picture" button,
   and any suggestion with no page of its own (his typed ones, and everything in TreadWell) shows a
   small "add a picture" where the picture note would be. The picture is shrunk on his screen before
   it is saved, so it is the same small size as the ones taken automatically.
   v1.5, Scott: a tile with no picture says what it is waiting for, "Not on the site yet" or
   "Picture on the way", instead of repeating its label, which read badly with several TreadWell ones.
   v1.4, Scott: the strip holds up to eight now instead of five. Five or more lay out in two even
   rows (five as 3 and 2, six as 3 and 3, seven as 4 and 3, eight as 4 and 4) and the pictures sit a
   little shorter so the banner does not get tall.
   v1.3, Scott: the small "picture ready" note beside each suggestion is tiny and grey again (an
   earlier edit dropped its styling by mistake).
   v1.2, Scott: opening the shade fetches every picture it already has, so "picture ready" and the
   live preview above are right before the button is pressed, not only after.
   v1.1, Scott: suggestion titles wrap instead of truncating, the repeated colour key at the bottom
   is gone (the label chips are the key), and the tiny grey button reads Close while the shade is open.
   Shadow root, so no page styles leak in or out. The week runs Monday to Sunday and the day ends
   at 2am Eastern (PY.today when present). */
(function(){
var MAX=8;
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var SPARE=['#7a6bb5','#c9742f','#5f8f4a','#b05070','#3f6f8f','#8a7355'];
var RE=/^\d{4}-\d{2}-\d{2}$/;
function today(){try{if(window.PY&&PY.today){var v=PY.today();if(RE.test(v))return v}}catch(e){}
 return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function d2(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function monday(s){var d=d2(s),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)}
function plus(s,n){var d=d2(s);d.setDate(d.getDate()+n);return iso(d)}
function pretty(s){var d=d2(s);return MO[d.getMonth()]+' '+d.getDate()}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]})}
function tint(hex){var h=String(hex||'#5b6472').replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
 var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
 return 'rgba('+r+','+g+','+b+',.14)'}

var CSS=".wrap{font-family:Roboto,Arial,sans-serif;color:#1f2a44;position:relative;-webkit-font-smoothing:antialiased}"
+"*{box-sizing:border-box}"
+".strip{display:flex;align-items:center;gap:14px;min-height:118px;padding:2px 0 10px}"
+".ttl{width:134px;flex:none}"
+".ttl b{display:block;font-size:19px;line-height:1.16;font-weight:700;letter-spacing:-.25px}"
+".ttl span{display:block;margin-top:6px;font-size:10.5px;color:#9aa6b4;letter-spacing:.5px;text-transform:uppercase}"
+".reel{flex:1;display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));gap:9px;min-width:0}"
+".tile{min-width:0;height:98px;border:1px solid #e3e7ee;border-radius:7px;overflow:hidden;position:relative;background:#f7f9fb;display:block;text-decoration:none;color:inherit}"
+".tile:hover{border-color:#c6d0dc}"+".strip.tap{cursor:pointer}"+".ttl em{display:block;margin-top:6px;font-style:normal;font-size:11px;color:#3f6f8f}"+".reel.many{gap:6px}"+".reel.many .cap{font-size:9.5px;padding:3px 5px;line-height:1.25}"
+".tile img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}"
+".note{width:100%;height:100%;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px 8px 26px;font-size:10.5px;color:#5b6472;line-height:1.35}"
+".cap{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.94);border-top:1px solid rgba(31,42,68,.07);font-size:10.5px;line-height:1.3;padding:4px 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+".pip{position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.92)}"
+".empty{flex:1;height:98px;border:1px dashed #d4dbe4;border-radius:7px;display:flex;align-items:center;justify-content:center;gap:12px;color:#9aa6b4;font-size:12.5px}"
+".edit{position:absolute;right:0;bottom:-6px;font:inherit;font-size:12px;color:#3f6f8f;background:#fff;border:1px solid #c6d0dc;border-radius:999px;padding:4px 12px;cursor:pointer}"
+".edit:hover{color:#1f2a44;border-color:#3f6f8f}"+".edit.up{top:4px;bottom:auto}"
+".shade{border-top:1px solid #e3e7ee;padding:12px 0 4px}"
+".ltop{display:flex;align-items:center;gap:10px;margin:0 0 9px}.ltop .lead{margin:0;flex:1}.ltop .wk{margin:0 0 0 auto;flex:none}"+".lead{margin:0 0 9px;font-size:12px;color:#5b6472}"
+".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(252px,1fr));gap:7px}"
+".opt{display:flex;align-items:flex-start;gap:8px;width:100%;text-align:left;font:inherit;font-size:12.5px;color:#1f2a44;background:#fff;border:1px solid #e3e7ee;border-radius:8px;padding:7px 9px;cursor:pointer}"
+".opt:hover{border-color:#c6d0dc}"
+".opt[aria-pressed=true]{border-color:#3f6f8f;box-shadow:inset 0 0 0 1px #3f6f8f}"
+".box{width:15px;height:15px;border-radius:4px;border:1.5px solid #c4ccd6;flex:none;display:flex;align-items:center;justify-content:center;font-size:10px;color:#fff;line-height:1}"
+".opt[aria-pressed=true] .box{background:#3f6f8f;border-color:#3f6f8f}"
+".pickbtn{flex:1;min-width:0;display:flex;align-items:flex-start;gap:8px;background:none;border:0;padding:0;font:inherit;font-size:12.5px;color:inherit;text-align:left;cursor:pointer}"+".opt .t{flex:1;min-width:0;line-height:1.3}"+".cam{font-size:9.5px;color:#b3bcc7;letter-spacing:.2px;white-space:nowrap;padding-top:2px}"+".camb{font:inherit;font-size:9.5px;color:#8d96a3;letter-spacing:.2px;white-space:nowrap;background:none;border:0;border-bottom:1px dotted #c6d0dc;padding:0 0 1px;margin-top:2px;cursor:pointer}"+".camb:hover{color:#3f6f8f;border-bottom-color:#3f6f8f}"+".b.on{border-color:#3f6f8f;color:#3f6f8f}"+".opt .t em{display:block;font-style:normal;font-size:9.5px;color:#b3bcc7;letter-spacing:.2px;margin-top:2px}"+".box{margin-top:1px}"

+".x{flex:none;width:18px;height:18px;margin:-1px -3px 0 0;border:0;border-radius:50%;background:none;color:#b3bcc7;font:inherit;font-size:14px;line-height:18px;text-align:center;cursor:pointer;padding:0}"+".x:hover{background:#f1f3f6;color:#c0453b}"+".undo{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:12px;color:#5b6472}"+".undo button{font:inherit;font-size:12px;color:#3f6f8f;background:none;border:0;border-bottom:1px dotted #3f6f8f;padding:0;cursor:pointer}"+".pen{flex:none;width:18px;height:18px;margin:-1px -2px 0 0;border:0;border-radius:50%;background:none;color:#b3bcc7;font:inherit;font-size:12px;line-height:18px;text-align:center;cursor:pointer;padding:0}"+".pen:hover{background:#f1f3f6;color:#3f6f8f}"+".ed{flex:1;min-width:0;font:inherit;font-size:12.5px;padding:3px 6px;border:1px solid #3f6f8f;border-radius:5px;color:#1f2a44;background:#fff}"+".ed:focus{outline:none}"+".dot{width:8px;height:8px;border-radius:50%;flex:none;display:inline-block}"
+".own{margin-top:10px;border:1px solid #e3e7ee;border-radius:8px;padding:9px 10px;background:#fbfcfd}"
+".own h4{margin:0 0 7px;font-size:10.5px;letter-spacing:.5px;text-transform:uppercase;color:#9aa6b4;font-weight:700}"
+".r{display:flex;gap:7px}"
+".r input{flex:1;min-width:0;font:inherit;font-size:12.5px;padding:6px 9px;border:1px solid #d8dfe8;border-radius:6px;color:#1f2a44;background:#fff}"
+".r input:focus{outline:none;border-color:#3f6f8f}"
+".b{font:inherit;font-size:12px;padding:6px 11px;border:1px solid #d8dfe8;border-radius:6px;background:#fff;color:#1f2a44;cursor:pointer;white-space:nowrap}"
+".b:hover{border-color:#3f6f8f;color:#3f6f8f}"
+".chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}"
+".chip{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:11.5px;padding:4px 10px;border-radius:999px;border:1px solid #e3e7ee;background:#fff;color:#5b6472;cursor:pointer}"
+".chip[aria-pressed=true]{border-color:#3f6f8f;color:#1f2a44;box-shadow:inset 0 0 0 1px #3f6f8f}"
+".err{margin:7px 0 0;font-size:12px;color:#c0453b;min-height:15px}"
+".foot{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:10px}"
+".legend{display:flex;gap:13px;flex-wrap:wrap;align-items:center;font-size:11px;color:#5b6472}"
+".legend span{display:inline-flex;align-items:center;gap:6px}"
+".st{font-size:11.5px;color:#9aa6b4}"
+".ask{font:inherit;font-size:12px;padding:7px 12px;border:1px solid #d8dfe8;border-radius:7px;background:#fff;color:#1f2a44;cursor:pointer}"+".ask:hover{border-color:#3f6f8f;color:#3f6f8f}"+".ask[disabled]{color:#8d96a3;background:#f7f9fb;cursor:default;border-color:#e3e7ee}"+".wk{display:flex;align-items:center;gap:4px;margin-top:10px;font-size:11.5px;color:#8d96a3}"+".wk button{font:inherit;font-size:13px;line-height:1;width:24px;height:24px;border:1px solid #e3e7ee;border-radius:6px;background:#fff;color:#5b6472;cursor:pointer;padding:0}"+".wk button:hover{border-color:#3f6f8f;color:#3f6f8f}"+".wk button[disabled]{opacity:.35;cursor:default}"+".wk span{min-width:112px;text-align:center}"+".go{margin-left:auto;font:inherit;font-size:12.5px;padding:8px 14px;border-radius:7px;border:1px solid #3f6f8f;background:#3f6f8f;color:#fff;cursor:pointer}"
+".go:hover{background:#35607c}.go[disabled]{opacity:.6;cursor:default}"
+"@media(max-width:760px){.strip{flex-direction:column;align-items:stretch;gap:9px}.ttl{width:auto}.reel{grid-template-columns:repeat(2,minmax(0,1fr))!important}.tile{height:86px}.go{margin-left:0;width:100%}}";

function mount(host){
 if(!host||host.getAttribute('data-mounted'))return;host.setAttribute('data-mounted','1');
 var root=host.attachShadow({mode:'open'});
 function pickedWeek(){var now=monday(today()),w=now;
  try{if(typeof weekDays==='function'){var a=weekDays();if(a&&RE.test(a[0]))w=monday(a[0])}}catch(e){}
  return w>now?now:w}
 var week=pickedWeek(),wkEnd=plus(week,6);
 function isNow(){return week===monday(today())}
 var editing=-1,scan=null,labels=[],items=[],gone=null,goneT=null,shots={},open=false,cur=0,newlab=false,draft='',err='',stat='',busy=false,ready=false,pend=null,picFor=null;
 var $=function(q){return root.querySelector(q)};
 function sbc(){return (window.sb&&window.sb.from)?window.sb:null}
 function colorOf(n){for(var i=0;i<labels.length;i++)if(labels[i].name===n)return labels[i].color;return '#9aa6b4'}
 function picks(){return items.filter(function(i){return i.picked}).sort(function(a,b){return (a.pos||0)-(b.pos||0)}).slice(0,MAX)}

 function tileHTML(it){
  var c=colorOf(it.label),img=it.path?shots[it.path]:null;
  var inner=img?'<img src="'+img+'" alt="'+esc(it.title)+'">'
   :'<div class="note" style="background:'+tint(c)+'"><span>'+(it.path?'Picture on the way':'Not on the site yet')+'</span></div>';
  var body=inner+'<div class="cap">'+esc(it.title)+'</div><i class="pip" style="background:'+c+'"></i>';
  var tip=' title="'+esc(it.title)+'"';
  var href=(it.path&&it.path.indexOf(':')<0)?String(it.path).split('#')[0]:'';
  return href?'<a class="tile"'+tip+' href="'+esc(href)+'">'+body+'</a>':'<div class="tile"'+tip+'>'+body+'</div>'}

 function stripHTML(){
  var ps=picks(),h='<div class="strip tap" data-a="open" title="Tap to choose what to show"><div class="ttl" data-a="open"><b>What I made<br>'+(isNow()?'this':'that')+' week</b><span>'+esc(pretty(week))+' to '+esc(pretty(wkEnd))+'</span>'+(open?'':'<em>&#9662; Tap to change</em>')+'</div>';
  var n=ps.length;
  h+=n?'<div class="reel'+(n>5?' many':'')+'" style="--cols:'+Math.max(n,1)+'">'+ps.map(tileHTML).join('')+'</div>'
   :'<div class="empty"><span>'+(ready?'Nothing picked yet. Open it and choose what to show off.':'Looking up what you made...')+'</span>'+(ready?'<button class="b" type="button" data-a="open">Open</button>':'')+'</div>';
  return h+'</div>'}

 function shadeHTML(){
  var h='<div class="shade"><div class="ltop"><p class="lead">Tap the ones worth showing off, up to '+MAX+'. Tap the x to take one off the list.</p>'+wkHTML()+'</div>';
  if(gone)h+='<div class="undo"><span>Took &ldquo;'+esc(gone.title)+'&rdquo; off the list.</span><button type="button" data-a="undo">Undo</button></div>';
  h+='<div class="grid">'+items.map(function(it,i){
   var has=it.path&&shots[it.path];
   var note=has?'<span class="cam">picture ready</span>'
    :(it.path&&it.path.indexOf(':')<0?'<span class="cam">picture to come</span>'
    :'<button class="camb" type="button" data-a="picfor" data-i="'+i+'">add a picture</button>');
   var main=editing===i?'<input class="ed" id="ed" type="text" maxlength="80" value="'+esc(it.title)+'" aria-label="Change the wording">'
    :'<button class="pickbtn" type="button" data-a="pick" data-i="'+i+'" aria-label="Show this off"><span class="box">'+(it.picked?'&#10003;':'')+'</span><span class="t">'+esc(it.title)+(it.source==='claude-notes'?'<em style="color:#b8801f">From Claude\'s notes, check this</em>':'')+'</span></button>';
   return '<div class="opt" aria-pressed="'+(it.picked?'true':'false')+'">'+main+(editing===i?'':note)+'<i class="dot" style="background:'+colorOf(it.label)+'"></i>'+(editing===i?'<button class="pen" type="button" data-a="edsave" aria-label="Save the wording" title="Save">&#10003;</button>':'<button class="pen" type="button" data-a="ed" data-i="'+i+'" aria-label="Change the wording" title="Change the wording">&#9998;</button>')+'<button class="x" type="button" data-a="x" data-i="'+i+'" aria-label="Take this off the list" title="Take this off the list">&times;</button></div>'}).join('')+'</div>';
  h+='<div class="own"><h4>Add your own</h4><div class="r"><input id="own" type="text" value="'+esc(draft)+'" placeholder="Rewrote the TreadWell story" aria-label="Your own highlight"><button class="b'+(pend?' on':'')+'" type="button" data-a="pic">'+(pend?'Picture ready':'Add a picture')+'</button><button class="b" type="button" data-a="add">Add mine</button></div>';
  h+='<div class="chips">'+labels.map(function(l,i){return '<button class="chip" type="button" data-a="lab" data-i="'+i+'" aria-pressed="'+(i===cur?'true':'false')+'"><i class="dot" style="background:'+l.color+'"></i>'+esc(l.name)+'</button>'}).join('')
   +'<button class="chip" type="button" data-a="newlab">+ New label</button></div>';
  if(newlab)h+='<div class="r" style="margin-top:8px"><input id="nl" type="text" placeholder="Family Planning" aria-label="New label name"><button class="b" type="button" data-a="savelab">Save label</button></div>';
  h+='</div><input id="pf" type="file" accept="image/*" style="position:absolute;left:-9999px;width:1px;height:1px" aria-label="Choose a picture"><p class="err">'+esc(err)+'</p>';
  h+='<div class="foot">'+askHTML()+'<span class="st">'+esc(stat)+'</span>'
   +'<button class="go" type="button" data-a="build"'+(busy?' disabled':'')+'>'+(busy?'Taking screenshots...':'Take screenshots and build banner')+'</button></div>'
   +'</div>';
  return h}
 function wkHTML(){return '<div class="wk"><button type="button" data-a="wkprev" aria-label="Week before" title="Week before">&lsaquo;</button><span>'+esc(pretty(week))+' to '+esc(pretty(wkEnd))+'</span><button type="button" data-a="wknext" aria-label="Week after" title="Week after"'+(isNow()?' disabled':'')+'>&rsaquo;</button></div>'}

 function clock(ts){try{return new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).format(new Date(ts)).replace(' ','').toLowerCase()}catch(e){return ''}}
 function askHTML(){
  if(scan&&(scan.status==='queued'||scan.status==='working'||scan.status==='sending'))
   return '<button class="ask" type="button" disabled title="Claude picks this up within the hour, 6am to 10pm">'+(scan.status==='sending'?'Asking Claude...':'Asked Claude at '+esc(clock(scan.at)))+'</button>';
  var lbl=scan&&scan.status==='review'?'Searched at '+esc(clock(scan.done||scan.at))+'. Search again':'Find my big builds in chats';
  return '<button class="ask" type="button" data-a="ask" title="Claude searches this week\'s chats and adds up to 6 big builds here, within the hour">'+lbl+'</button>'}
 var ASK_NOTE="Search Scott's chats for big builds this week and add them as suggestions to the What I made this week banner. "
  +"WEEK: Monday WEEKSTART to Sunday WEEKEND, or to today if that is sooner (New York, the day ends at 2am). "
  +"HOW: use the past-chat tools (recent_chats with after = the Monday, paging back with before; conversation_search if helpful). Also look at the site publish history (publish_hook_log, pages_archive) and files changed since Monday in the Project YOU and CoWork/TreadWell folders. "
  +"WHAT COUNTS (Scott, Nov 29, 2026): new pages, banners, cards, components and tools only. No fixes, tweaks or bug hunts. At most 6 new per search. "
  +"NEVER add anything already in made_items for that week, INCLUDING rows with dismissed = true (Scott took those off with the x); compare by meaning, not exact words. "
  +"ADD each as a made_items row: week = the Monday, a short plain title a person would recognise, label 'Project YOU' or 'TreadWell', path = the site page it can be photographed on (like 'components.html', add #word if two share a page) or null if none, picked false, pos after the highest, source 'claude-chats'. For each with a path, insert a made_shots row with that path and no image (the nightly job takes the picture). "
  +"FINISH: claude_result = https://xrodgers28.github.io/ProjectYou/weekly-review.html , claude_note = 'Added N: title, title' or 'Nothing new to add'.";
 function ask(){
  var sb=sbc();if(!sb){err='Not connected yet. Try again in a moment.';render();return}
  var at=new Date().toISOString();scan={status:'sending',at:at};err='';render();
  var row={task:'Find my big builds in this week\'s chats (What I made this week banner)',section:'Projects',subsection:'Habits Dashboard',origin_section:'Project YOU',
   bucket:'library',owner:'claude',claude_status:'queued',claude_model:'sonnet',claude_updated:at,est_minutes:10,staging_note:ASK_NOTE.replace('WEEKSTART',week).replace('WEEKEND',wkEnd)};
  sb.from('todos').insert(row).select('id').single().then(function(r){
   if(r&&r.error)throw r.error;scan={status:'queued',at:at,id:r.data.id};render();
   sb.from('made_week').upsert({week:week,scan_todo:r.data.id,scan_asked_at:at,updated_at:at},{onConflict:'week'}).then(function(){},function(){})},
   function(){scan=null;err='Could not reach Claude just now. Try again in a moment.';render()})}
 function mergeNew(){var sb=sbc();if(!sb)return;
  sb.from('made_items').select('id,title,label,path,picked,pos,source').eq('week',week).eq('dismissed',false).order('pos').then(function(r){
   var have={};items.forEach(function(i){if(i.id)have[i.id]=1});var add=((r&&r.data)||[]).filter(function(i){return !have[i.id]&&!(gone&&gone.it.id===i.id)});
   if(add.length){items=items.concat(add);loadShots(add).then(function(){if(open)render()});if(open)render()}},function(){})}
 function loadScan(){
  var sb=sbc();if(!sb)return Promise.resolve();
  return sb.from('made_week').select('scan_todo,scan_asked_at').eq('week',week).maybeSingle().then(function(r){
   var w=r&&r.data;if(!w||!w.scan_todo)return;
   return sb.from('todos').select('claude_status,claude_updated').eq('id',w.scan_todo).maybeSingle().then(function(t){
    var d=t&&t.data;scan={id:w.scan_todo,at:w.scan_asked_at,status:d?(d.claude_status||'review'):'review',done:d&&d.claude_updated}})},function(){})}
 function render(){
  root.innerHTML='<style>'+CSS+'</style><div class="wrap">'+stripHTML()+(open?shadeHTML():'')+((picks().length||open)?'<button class="edit'+(open?' up':'')+'" type="button" data-a="open">'+(open?'Close':'Change picks &#9662;')+'</button>':'')+'<button class="edit hist'+(open?' up':'')+'" type="button" data-a="hist" style="right:'+(open?'72px':(picks().length?'128px':'0'))+'">History</button></div>';
  if(open){var ed=$('#ed');if(ed){ed.focus();ed.setSelectionRange(ed.value.length,ed.value.length)}else{var o=$('#own');if(o&&draft)o.setSelectionRange(draft.length,draft.length)}}}

 root.addEventListener('input',function(e){if(e.target&&e.target.id==='own')draft=e.target.value});
 root.addEventListener('change',function(e){if(!e.target||e.target.id!=='pf')return;
  var fl=e.target.files&&e.target.files[0];if(!fl)return;shrink(fl,function(img,w,hh){
   if(picFor==null){pend={img:img,w:w,h:hh};err='';render()}else{attach(picFor,img,w,hh);picFor=null}})});
 function newKey(){return 'own:'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
 function shrink(file,cb){
  if(file.size>12*1024*1024){err='That picture is too big. Try one under 12 MB.';render();return}
  var fr=new FileReader();
  fr.onload=function(){var im=new Image();
   im.onload=function(){var W=460,full=Math.max(1,Math.round(im.height*W/im.width)),hh=Math.min(full,900);
    var c=document.createElement('canvas');c.width=W;c.height=hh;
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,hh);x.drawImage(im,0,0,W,full);
    try{cb(c.toDataURL('image/jpeg',0.72),W,hh)}catch(e2){err='Could not use that picture.';render()}};
   im.onerror=function(){err='That file is not a picture I can read.';render()};
   im.src=fr.result};
  fr.onerror=function(){err='Could not read that file.';render()};
  fr.readAsDataURL(file)}
 function attach(i,img,w,hh){
  var it=items[i];if(!it)return;var sb=sbc();
  var key=(it.path&&it.path.indexOf('own:')===0)?it.path:(it.path||newKey());
  shots[key]=img;var setPath=it.path!==key;if(setPath)it.path=key;
  err='';render();
  if(!sb){err='The picture is on this screen only. It did not save.';render();return}
  var jobs=[sb.from('made_shots').upsert({path:key,img:img,w:w,h:hh,captured_at:new Date().toISOString()},{onConflict:'path'})];
  if(setPath&&it.id)jobs.push(sb.from('made_items').update({path:key}).eq('id',it.id));
  Promise.all(jobs).then(function(){},function(){err='The picture is on this screen but did not save.';render()})}
 root.addEventListener('keydown',function(e){if(e.target&&e.target.id==='ed'){
   if(e.key==='Enter'){e.preventDefault();saveEdit()}else if(e.key==='Escape'){e.preventDefault();editing=-1;render()}return}
  if(e.key!=='Enter')return;
  if(e.target.id==='own'){e.preventDefault();addOwn()}
  else if(e.target.id==='nl'){e.preventDefault();saveLabel(e.target.value)}});
 root.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('a.tile'))return;
  var el=e.target.closest?e.target.closest('[data-a]'):null;if(!el)return;
  var a=el.getAttribute('data-a');
  if(a==='hist'){e.preventDefault();history_();return}
  if(a!=='open'||!el.classList.contains('tile'))e.preventDefault();
  if(editing>=0&&a!=='edsave'&&a!=='ed'&&a!=='open'&&a!=='x')saveEdit();
  if(a==='open'){if(editing>=0)saveEdit();open=!open;err='';render();if(open){loadShots(items).then(render,function(){});loadScan().then(function(){if(open)render()});mergeNew()}}
  else if(a==='pick'){toggle(+el.getAttribute('data-i'))}
  else if(a==='x'){dismiss(+el.getAttribute('data-i'))}
  else if(a==='undo'){undo()}
  else if(a==='ask'){ask()}
  else if(a==='wkprev'){goWeek(plus(week,-7),true)}
  else if(a==='wknext'){if(!isNow())goWeek(plus(week,7),true)}
  else if(a==='ed'){if(editing>=0)saveEdit();editing=+el.getAttribute('data-i');err='';render()}
  else if(a==='edsave'){saveEdit()}
  else if(a==='lab'){cur=+el.getAttribute('data-i');render()}
  else if(a==='newlab'){newlab=true;render();var n=$('#nl');if(n)n.focus()}
  else if(a==='savelab'){saveLabel(($('#nl')||{}).value)}
  else if(a==='pic'){picFor=null;err='';var p=$('#pf');if(p){p.value='';p.click()}}
  else if(a==='picfor'){picFor=+el.getAttribute('data-i');err='';var p2=$('#pf');if(p2){p2.value='';p2.click()}}
  else if(a==='add'){addOwn()}
  else if(a==='build'){build()}});

 function saveEdit(){var i=editing,ed=$('#ed');editing=-1;var it=items[i];
  if(!it||!ed){render();return}var v=(ed.value||'').trim().slice(0,80);
  if(!v||v===it.title){render();return}
  it.title=v;err='';render();
  var sb=sbc();if(!sb||!it.id){err='Changed on this screen only. It did not save.';render();return}
  sb.from('made_items').update({title:v,updated_at:new Date().toISOString()}).eq('id',it.id).then(function(r){
   if(r&&r.error){err='Changed on this screen but it did not save.';render()}},function(){err='Changed on this screen but it did not save.';render()})}
 function dismiss(i){var it=items[i];if(!it)return;err='';editing=-1;
  items.splice(i,1);gone={it:it,at:i,title:it.title};
  clearTimeout(goneT);goneT=setTimeout(function(){gone=null;if(open)render()},8000);render();
  var sb=sbc();if(!sb||!it.id){err='Taken off this screen only. It did not save.';render();return}
  sb.from('made_items').update({dismissed:true,picked:false,updated_at:new Date().toISOString()}).eq('id',it.id).then(function(r){
   if(r&&r.error){err='Taken off this screen but it did not save.';render()}},function(){err='Taken off this screen but it did not save.';render()})}
 function undo(){if(!gone)return;var g=gone;gone=null;clearTimeout(goneT);
  items.splice(Math.min(g.at,items.length),0,g.it);render();
  var sb=sbc();if(sb&&g.it.id)sb.from('made_items').update({dismissed:false,picked:!!g.it.picked,updated_at:new Date().toISOString()}).eq('id',g.it.id).then(function(){},function(){})}
 function toggle(i){var it=items[i];if(!it)return;err='';
  if(it.picked){it.picked=false}
  else{if(picks().length>=MAX){err='The strip is full. Untap one first.';render();return}
   var mx=0;items.forEach(function(x){if(x.picked&&(x.pos||0)>mx)mx=x.pos||0});it.pos=mx+1;it.picked=true}
  render();
  var sb=sbc();if(!sb||!it.id){err='Ticked on this screen only. It did not save.';render();return}
  sb.from('made_items').update({picked:!!it.picked,pos:it.pos||0,updated_at:new Date().toISOString()}).eq('id',it.id).then(function(r){
   if(r&&r.error){err='Ticked on this screen but it did not save. Press the build button to try again.';render()}},
   function(){err='Ticked on this screen but it did not save. Press the build button to try again.';render()})}

 function addOwn(){var v=(draft||'').trim();err='';
  if(!v){err='Type what you made first.';render();return}
  if(picks().length>=MAX){err='The strip is full. Untap one first.';render();return}
  var sb=sbc();if(!sb){err='Not connected yet. Try again in a moment.';render();return}
  var mx=0;items.forEach(function(x){if(x.picked&&(x.pos||0)>mx)mx=x.pos||0});
  var key=pend?newKey():null;
  var row={week:week,title:v.slice(0,80),label:(labels[cur]||{}).name||null,path:key,picked:true,pos:mx+1,source:'scott'};
  if(pend){shots[key]=pend.img;sb.from('made_shots').upsert({path:key,img:pend.img,w:pend.w,h:pend.h,captured_at:new Date().toISOString()},{onConflict:'path'}).then(function(){},function(){});pend=null}
  draft='';render();
  sb.from('made_items').insert(row).select('id,title,label,path,picked,pos,source').single().then(function(r){
   if(r&&r.error)throw r.error;items.push(r.data||row);render()},
   function(){items.push(row);err='Kept on this screen. It did not save.';render()})}

 function saveLabel(v){v=(v||'').trim();err='';
  if(!v){err='Give the new label a name first.';render();return}
  if(labels.some(function(l){return l.name.toLowerCase()===v.toLowerCase()})){err='That label already exists. Tap it above.';render();return}
  var sb=sbc();if(!sb){err='Not connected yet. Try again in a moment.';render();return}
  var row={name:v.slice(0,40),color:SPARE[(labels.length-2+SPARE.length)%SPARE.length],pos:labels.length+1};
  labels.push(row);cur=labels.length-1;newlab=false;render();
  sb.from('made_labels').insert(row).then(function(r){if(r&&r.error){err='The label is on this screen but did not save.';render()}},function(){err='The label is on this screen but did not save.';render()})}

 function build(){
  var ps=picks();err='';
  if(!ps.length){err='Pick at least one highlight first.';render();return}
  var sb=sbc();if(!sb){err='Not connected yet. Try again in a moment.';render();return}
  busy=true;stat='Saving your picks...';render();
  var jobs=items.filter(function(i){return i.id}).map(function(i){
   return sb.from('made_items').update({picked:!!i.picked,pos:i.pos||0,updated_at:new Date().toISOString()}).eq('id',i.id)});
  var want=ps.filter(function(i){return i.path&&!shots[i.path]}).map(function(i){return{path:i.path}});
  if(want.length)jobs.push(sb.from('made_shots').upsert(want,{onConflict:'path',ignoreDuplicates:true}));
  jobs.push(sb.from('made_week').upsert({week:week,built:true,built_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:'week'}));
  Promise.all(jobs).then(function(){return loadShots(ps)}).then(function(){
   var have=0,miss=0,none=0;
   picks().forEach(function(i){if(!i.path)none++;else if(shots[i.path])have++;else miss++});
   busy=false;open=false;
   stat=miss?(have+' picture'+(have===1?'':'s')+' ready, '+miss+' on the way'):'';
   render();
   if(miss){var w=$('.wrap');if(w){var p=document.createElement('div');p.className='st';p.style.cssText='position:absolute;right:38px;bottom:0;font-size:11px;color:#a9afb8';p.textContent=miss+' picture'+(miss===1?'':'s')+' still to come';w.appendChild(p)}}
  },function(){busy=false;err='Could not save just now. Your picks are still on this screen.';render()})}

 function loadShots(list){
  var sb=sbc(),paths=(list||items).filter(function(i){return i.path}).map(function(i){return i.path});
  if(!sb||!paths.length)return Promise.resolve();
  return sb.from('made_shots').select('path,img').in('path',paths).then(function(r){
   if(r&&r.data)r.data.forEach(function(s){if(s.img)shots[s.path]=s.img})},function(){})}

 var ldTok=0;
 function goWeek(w,keep){var now=monday(today());if(w>now)w=now;if(w===week)return;
  week=w;wkEnd=plus(w,6);items=[];shots=shots||{};scan=null;gone=null;editing=-1;open=!!keep;ready=false;err='';stat='';pend=null;render();load()}
 function load(){
  var sb=sbc();
  if(!sb){setTimeout(load,700);return}
  var tok=++ldTok;
  Promise.all([
   sb.from('made_labels').select('name,color,pos').order('pos'),
   sb.from('made_items').select('id,title,label,path,picked,pos,source').eq('week',week).eq('dismissed',false).order('pos')
  ]).then(function(r){
   labels=(r[0]&&r[0].data)||[];if(!labels.length)labels=[{name:'Project YOU',color:'#e8a0b8',pos:1},{name:'TreadWell',color:'#2e8b9a',pos:2}];
   if(tok!==ldTok)return;
   items=(r[1]&&r[1].data)||[];ready=true;render();
   if(open)loadScan().then(function(){if(tok===ldTok)render()});
   return loadShots(open?items:items.filter(function(i){return i.picked}))}).then(function(){if(tok===ldTok)render()},
   function(){ready=true;err='Could not reach your list just now.';render()})}

 render();load();
 var lastPicked=week;
 setInterval(function(){var w=pickedWeek();if(w===lastPicked)return;lastPicked=w;goWeek(w,false)},800)}

/* v2.8, Jan 2, 2027, Scott: History opens every build, In progress and Finished for now. The view lives in made-history.js and its settings file. */
function history_(then){if(window.MadeHistory){window.MadeHistory.open();return}
 var files=['made-history-settings.js?v=1.0','made-history.js?v=1.3'],i=0;
 (function next(){if(i>=files.length){window.MadeHistory.open();return}var t=document.createElement('script');t.src=files[i++];t.onload=next;t.onerror=function(){t.remove();alert('History did not load. Check your connection and try again.')};document.head.appendChild(t)})()}
if(location.hash==='#made-history')setTimeout(history_,1200);
function start(){[].forEach.call(document.querySelectorAll('#madeWeekHost,[data-made-this-week]'),mount)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
