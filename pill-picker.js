/* pill-picker.js v1.0, Dec 5, 2026. Shared by any Project YOU page that tags a to-do with
   Type of todo > Label > Sub cat, plus a Project YOU category (PY CAT) that fills itself in.
   One place for: the lists, the PY rule, loading sub cats from the live Task Library, and adding a
   new label or sub cat as you go. First user: ai-assistant.html. Page must call PYPick.setup({supa, hdr}) first. */
(function(){
var S={supa:'',hdr:function(x){return x||{}}},LIB=[],CUSTOM={Personal:[],Family:[],Work:[]};
var TYPES=['Personal','Family','Work'];
var BASE={Personal:['SER','Project You','TreadWell'],Family:['Asa and Scott Tasks','Carson College','DIY','Groceries','Errands','Finances'],Work:['P&G','Olympics','Admin']};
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
 var b=fetch(S.supa+'/rest/v1/app_meta?select=value&key=eq.pick_labels',{headers:S.hdr()}).then(function(r){return r.ok?r.json():[]}).then(function(d){try{var v=JSON.parse(d[0].value);TYPES.forEach(function(t){CUSTOM[t]=Array.isArray(v[t])?v[t]:[]})}catch(e){}}).catch(function(){});
 return Promise.all([a,b])}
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
 if(labels(type).indexOf(name)>=0)return Promise.resolve(name);
 CUSTOM[type]=(CUSTOM[type]||[]).concat([name]);
 var save=fetch(S.supa+'/rest/v1/app_meta?on_conflict=key',{method:'POST',headers:S.hdr({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({key:'pick_labels',value:JSON.stringify(CUSTOM),updated_at:new Date().toISOString()})}).then(function(r){if(!r.ok)return Promise.reject(r.status)});
 var h=HOME[type];
 return save.then(function(){return find(name)?null:insertNode(h[0],h[1],name)}).then(function(){return name})}
window.PYPick={version:'1.0',TYPES:TYPES,PYC:PYC,LT:LT,setup:function(o){S.supa=o.supa;S.hdr=o.hdr},load:load,labels:labels,subs:subs,autoPy:autoPy,addSub:addSub,addLabel:addLabel};
})();
