/* pill-picker.js v1.3, Dec 30, 2026 (a new label is added to the saved list as it stands now, so it can never wipe labels made earlier or in another tab). Was v1.2, Dec 7, 2026 (AMZN label added for the Amazon box). Was v1.1, Dec 5, 2026 (label colours, old-label mapping, Task Library lookup; used by Todays Tasks too). Was v1.0, Dec 5, 2026. Shared by any Project YOU page that tags a to-do with
   Type of todo > Label > Sub cat, plus a Project YOU category (PY CAT) that fills itself in.
   One place for: the lists, the PY rule, loading sub cats from the live Task Library, and adding a
   new label or sub cat as you go. First user: ai-assistant.html. Page must call PYPick.setup({supa, hdr}) first. */
(function(){
var S={supa:'',hdr:function(x){return x||{}}},LIB=[],CUSTOM={Personal:[],Family:[],Work:[]};
var TYPES=['Personal','Family','Work'];
var BASE={Personal:['SER','Project You','TreadWell'],Family:['Asa and Scott Tasks','Carson College','DIY','Groceries','Errands','Finances'],Work:['AMZN','P&G','Olympics','Admin']};
/* Which Task Library node holds a label's sub cats (default: a node with the label's own name) */
var NODE={'SER':'Social','Project You':'Project YOU','Carson College':'Carson'};
/* Where a brand new label is filed in the Library: [parent node name, level] */
var HOME={Personal:['Projects','project'],Family:['Family','subcategory'],Work:['Amazon','subcategory']};
var PYC=[['Physical Health','d38fa2','faf2f4','784762','eed4dc'],['Environmental Health','4fa08a','eaf4f1','396b6b','bcdbd3'],['Social Well-Being','5b8fce','ebf2f9','406290','c1d4ec'],['Recreational Health','e0975a','fbf3eb','795a46','f3d7c0'],['Sense of Purpose (Ikigai)','d46fa0','fbeff5','8a4a6b','efcfe0'],['Mental Fitness','c6a63f','f8f4e8','6c6139','e9ddb6'],['Emotional Health','7d81c2','eff0f8','535a89','cecfe8']];
var LT={};PYC.forEach(function(p){LT[p[0]]=p});
function find(name){return LIB.find(function(n){return n.name===name})}
function kidsOf(name){var p=find(name),o=[];if(!p)return o;LIB.forEach(function(n){if(n.parent_id===p.id&&o.indexOf(n.name)<0)o.push(n.name)});return o}
function labels(t){return (BASE[t]||[]).concat(CUSTOM[t]||[])}
function subs(l){var o=[],add=function(a){a.forEach(function(x){if(o.indexOf(x)<0)o.push(x)})};
 if(l==='SER'){add(['Social']);add(kidsOf('Social'));add(kidsOf('Health and appointments'))}
 else if(l==='Project You'){add(kidsOf('Project YOU'));add(['Elevator Pitch'])}
 else add(kidsOf(NODE[l]||l));
 return o.filter(function(n){return find(n)})}
function autoPy(ty,l,sb){
 if(sb==='Social'||sb==='Meet ups to arrange')return 'Social Well-Being';
 if(sb==='Appointments to book')return 'Physical Health';
 if(l==='SER')return 'Social Well-Being';
 if(ty==='Work'||l==='Project You'||l==='TreadWell')return 'Sense of Purpose (Ikigai)';
 if(l==='Asa and Scott Tasks'||l==='Carson College')return 'Social Well-Being';
 if(l==='DIY'||l==='Groceries'||l==='Errands')return 'Environmental Health';
 return 'Emotional Health'}
function load(){
 var a=fetch(S.supa+'/rest/v1/task_library?select=id,parent_id,level,name,position,archived&archived=not.is.true&order=position.asc',{headers:S.hdr()}).then(function(r){return r.ok?r.json():[]}).then(function(d){LIB=d||[]}).catch(function(){LIB=[]});
 return Promise.all([a,readCustom().then(function(){return true},function(){return false})]).then(function(r){LOADED=r[1]})}
function readCustom(){return fetch(S.supa+'/rest/v1/app_meta?select=value&key=eq.pick_labels',{headers:S.hdr(),cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){if(!d||!d[0])return;/* nothing saved yet, or signed out: keep the list we have */var v=typeof d[0].value==='string'?JSON.parse(d[0].value):(d[0].value||{});TYPES.forEach(function(t){CUSTOM[t]=Array.isArray(v[t])?v[t]:[]})})}
function insertNode(parentName,level,name){var p=find(parentName);
 var row={parent_id:p?p.id:null,level:level,name:name,position:(LIB.reduce(function(m,n){return Math.max(m,n.position||0)},0))+1};
 return fetch(S.supa+'/rest/v1/task_library',{method:'POST',headers:S.hdr({'Content-Type':'application/json',Prefer:'return=representation'}),body:JSON.stringify(row)})
 .then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){LIB.push(d[0]);return d[0]})}
function addSub(label,name){name=(name||'').trim();if(!name)return Promise.resolve(null);
 if(subs(label).indexOf(name)>=0)return Promise.resolve(name);
 var parent=NODE[label]||label;
 var p=find(parent)?Promise.resolve():insertNode(HOME.Family[0],'subcategory',parent);/* label with no node yet: make one so the sub cat has a home */
 return p.then(function(){return insertNode(parent,'subcategory',name)}).then(function(){return name})}
function addLabel(type,name){name=(name||'').trim();if(!name)return Promise.resolve(null);
 var had=false,save=readCustom().then(function(){
  if(labels(type).indexOf(name)>=0){had=true;return}
  var next={};TYPES.forEach(function(t){next[t]=(CUSTOM[t]||[]).slice()});next[type].push(name);
  return fetch(S.supa+'/rest/v1/app_meta?on_conflict=key',{method:'POST',headers:S.hdr({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'}),body:JSON.stringify({key:'pick_labels',value:JSON.stringify(next),updated_at:new Date().toISOString()})}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){if(!d||!d.length)return Promise.reject('not saved');CUSTOM=next})});
 var h=HOME[type];
 return save.then(function(){return had||find(name)?null:insertNode(h[0],h[1],name).catch(function(){return null})/* the label is saved; its Library home can be made later */}).then(function(){return name})}

/* v1.1: label pill colours, borrowed from the Today calendar chips (wash, edge, text) */
var LC={'SER':['ebf2f9','c1d4ec','406290'],'Project You':['fbeaf1','f0cfdc','7a3a52'],'TreadWell':['f0f5ea','cddcb8','4d6532'],'Asa and Scott Tasks':['f0f5fb','d0dff1','406290'],'Carson College':['f8fafd','e7eff8','406290'],'DIY':['f4f4fa','dcdeef','535a89'],'Groceries':['f9fafa','edeff1','5a6477'],'Errands':['f4f4fa','dcdeef','535a89'],'Finances':['eff0f8','cecfe8','535a89'],'P&G':['fbeeda','f0cf9e','8a5410'],'Olympics':['fbeeda','f0cf9e','8a5410'],'Admin':['fbeeda','f0cf9e','8a5410'],'AMZN':['fbeeda','f0cf9e','8a5410']};
var NEUT=['f4f5f7','dfe3ea','3c4761'];
function labelColor(l){return LC[l]||NEUT}
function pyColor(n){var p=LT[n];return p?p[1]:'9aa6b4'}
function typeOfLabel(l){for(var i=0;i<TYPES.length;i++)if(labels(TYPES[i]).indexOf(l)>=0)return TYPES[i];return null}
/* Scott, Dec 5: old Today labels map to the closest new one; anything unclear is left alone (returns null) */
var OLD={'Asa':['Family','Asa and Scott Tasks'],'Max':['Family','Asa and Scott Tasks'],'💬 Asa topics':['Family','Asa and Scott Tasks'],
 'Carson':['Family','Carson College'],'🎓 Carson College':['Family','Carson College'],
 'Amazon':['Work','Admin'],'Work/Amazon':['Work','Admin'],'Personal':['Personal','SER'],
 'Social':['Personal','SER','Social'],'Social Well-Being':['Personal','SER','Social'],
 'Project You':['Personal','Project You'],'🎡 Project You Ideas':['Personal','Project You']};
function fromSection(sec,task,subsec){sec=String(sec||'');var ty=typeOfLabel(sec),lb=sec,sb='';
 if(!ty){var m=OLD[sec];
  if(!m&&(sec==='Irvine'||sec==='6 Irvine'))m=['Family',/fix|paint|install|repair|build|replace|diy|hang|mount/i.test(task||'')?'DIY':'Errands'];
  if(!m)return null;ty=m[0];lb=m[1];sb=m[2]||''}
 if(!sb&&subsec&&subs(lb).indexOf(subsec)>=0)sb=subsec;
 return {type:ty,label:lb,sub:sb,py:autoPy(ty,lb,sb),pyset:false,sec:sec,mapped:true}}
/* The Task Library place for a label and sub cat: the sub cat's node first, then the label's own node */
function libPlace(places,l,sb){var by=function(n){return (places||[]).filter(function(p){return p.name===n})[0]};
 return (sb&&by(sb))||by(NODE[l]||l)||null}
var LOADED=false;
window.PYPick={version:'1.3',loaded:function(){return LOADED},LC:LC,labelColor:labelColor,pyColor:pyColor,typeOfLabel:typeOfLabel,fromSection:fromSection,libPlace:libPlace,TYPES:TYPES,PYC:PYC,LT:LT,setup:function(o){S.supa=o.supa;S.hdr=o.hdr},load:load,labels:labels,subs:subs,autoPy:autoPy,addSub:addSub,addLabel:addLabel};
})();
