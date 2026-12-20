/* Map Builder ENGINE v1.0 (Dec 20, 2026). The one master every map runs on.
   A map is only data (see blank()). This file holds every behaviour: the wizard, the 7 live map styles, the add-places
   screen, saving, sharing. To change every map, publish map-engine-vX.Y.js and move "next" then "live" in the back room. */
(function(){
'use strict';
var C=window.MB_CFG||{},S=C.settings||{},ENGINE='1.5',DATA_V=1;
var $=function(s,r){return (r||document).querySelector(s);};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms);});};

/* ---------- styles (the 9 Scott kept; back room turns them on or off) ---------- */
var OFM='https://tiles.openfreemap.org';
var STYLES=[
 {id:'street',n:'Street',d:'Roads, beaches, town names',g:'Trip map',src:OFM+'/styles/liberty',cr:'OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors'},
 {id:'satellite',n:'Satellite',d:'Real photo from space',g:'Trip map',raster:'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg',max:15,cr:'Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0'},
 {id:'terrain',n:'Terrain',d:'Hills shaded, roads on top',g:'Trip map',src:OFM+'/styles/positron',dem:true,cr:'OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors · Elevation: Mapzen terrain tiles (AWS Open Data)'},
 {id:'indigo',n:'Indigo',d:'Navy single colour',g:'Clean',src:'mb-style-indigo.json',cr:'Style: Monochrome Indigo (map-styles by markmclaren) · OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors'},
 {id:'charted',n:'High Contrast',d:'Atlas look, today’s roads',g:'Illustrated',src:'mb-style-charted.json',cr:'Style: Charted Territory (map-styles by markmclaren) · OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors · Natural Earth'},
 {id:'rough',n:'Hand-drawn',d:'Real streets, sketched',g:'Illustrated',src:OFM+'/styles/positron',sketch:true,cr:'Sketched with Rough.js (MIT) · OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors'},
 {id:'watercolor',n:'Watercolor',d:'Soft washes, every building',g:'Illustrated',src:OFM+'/styles/positron',sketch:true,cr:'Painted with Rough.js (MIT) · OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors'}
];
var STY={};STYLES.forEach(function(s){STY[s.id]=s;});
var SON=(S.styles&&S.styles.on)||STYLES.map(function(s){return s.id;});
var SDEF=((S.styles&&S.styles.defaults)||['street','satellite']).filter(function(id){return STY[id]&&!STY[id].soon;});
var LIVE_STYLES=STYLES.filter(function(s){return SON.indexOf(s.id)>=0;});

/* ---------- kinds: the Antigua kinds; people add their own ---------- */
var I={air:'<path d="M2 16l20-6-2-3-7 2-5-6-2 1 3 6-5 2-2-2-1 1z"/>',car:'<path d="M4 15l2-6h12l2 6v4H4z"/><circle cx="8" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/>',land:'<path d="M3 20l6-10 4 6 3-4 5 8z"/>',water:'<path d="M2 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 19c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>',beach:'<circle cx="12" cy="8" r="3"/><path d="M2 20h20M4 16c3-2 13-2 16 0"/>',event:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',food:'<path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-2 2-2 6 0 8v10"/>',fort:'<path d="M4 21V8h3V5h2v3h2V5h2v3h2V5h2v3h3v13zM10 21v-5h4v5"/>',heritage:'<path d="M3 10l9-6 9 6M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18"/>',nature:'<path d="M12 3c-4 4-6 7-6 10a6 6 0 0012 0c0-3-2-6-6-10zM12 13v8"/>',trail:'<path d="M13 4a2 2 0 110 4 2 2 0 010-4zM10 21l2-7 3 3v5M9 12l3-3 3 3 3 1M8 10l-2 4"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',train:'<path d="M6 3h12v12H6zM6 10h12M9 18l-2 3M15 18l2 3"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/>'};
I.sport='<ellipse cx="12" cy="12" rx="10" ry="6.5"/><ellipse cx="12" cy="12" rx="5" ry="2.6"/>';
var svg=function(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(I[k]||I.land)+'</svg>';};
var BASEK=(S.kinds&&S.kinds.list)||[['food','Eating','#2f7d5b','food'],['beach','Beach','#c9962b','beach'],['event','Event or night out','#b83d6e','event'],['land','On land','#c0662b','land'],['water','On the water','#1f6fa0','water'],['fort','Fort','#7a5a3a','fort'],['heritage','Heritage site','#5a4785','heritage'],['nature','Natural heritage site','#4f7d2f','nature'],['trail1','Trail, easy','#6aa84f','trail'],['trail2','Trail, moderate','#e69138','trail'],['trail3','Trail, hard','#cc4125','trail'],['air','Airport','#4a5a6b','air'],['transit','Train or ferry station','#3b5b8c','train'],['sport','Stadium or arena','#8c2b4e','sport'],['car','Car hire','#6b5a4a','car']];
[['transit','Train or ferry station','#3b5b8c','train'],['sport','Stadium or arena','#8c2b4e','sport']].forEach(function(k){if(!BASEK.some(function(x){return x[0]===k[0];}))BASEK.push(k);});
var EXTRA_COLORS=['#2b7a8c','#8c2b6e','#6e8c2b','#8c5a2b','#3b3b8c','#2b8c5a'];
var STARTERS=(S.starters&&S.starters.count)||18;

/* ---------- the map's data: this is ALL a map is ---------- */
function blank(){return {v:DATA_V,title:'',place:null,styles:SDEF.slice(),view:SDEF[0]||'street',
  lists:[{id:'must',n:'Must do'},{id:'maybe',n:'Maybe'},{id:'done',n:'Done'},{id:'sug',n:'Suggested',sys:1}],
  kinds:BASEK.map(function(k){return {id:k[0],w:k[1],c:k[2],i:k[3]};}),places:[],off:{},seq:100,created:new Date().toISOString()};}
/* older maps are upgraded as they open, so changing the data shape never breaks a map */
function upgrade(d){d=d||{};if(!d.v)d.v=1;
  if(!d.lists)d.lists=blank().lists; if(!d.kinds)d.kinds=blank().kinds; if(!d.places)d.places=[]; if(!d.off)d.off={};
  d.styles=(d.styles||[]).filter(function(id){return !!STY[id];});if(!d.styles.length)d.styles=SDEF.slice();if(d.styles.indexOf(d.view)<0)d.view=d.styles.indexOf('street')>=0?'street':d.styles[0]; if(!d.view||d.styles.indexOf(d.view)<0)d.view=d.styles[0];
  BASEK.forEach(function(k){if(k[0]==='transit'||k[0]==='sport'||k[0]==='air'){if(!d.kinds.some(function(x){return x.id===k[0];}))d.kinds.push({id:k[0],w:k[1],c:k[2],i:k[3]});}});
  if(!d.kinds.some(function(x){return x.id==='stay';})&&d.places.some(function(p){return p.t==='stay';}))d.kinds.push({id:'stay',w:'Where you stay',c:'#8a5a00',i:'star'});
  if(!d.seq)d.seq=100+d.places.length; d.v=DATA_V; return d;}

/* ---------- database: short links + saving ---------- */
function ownerToken(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var t=JSON.parse(localStorage.getItem(k));var at=t&&(t.access_token||(t.currentSession&&t.currentSession.access_token));if(at&&(!t.expires_at||t.expires_at*1000>Date.now()))return at;}}}catch(e){}return null;}
function rpc(fn,body){var tok=ownerToken()||C.key;return fetch(C.sb+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.key,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error((j&&j.message)||'Save failed');return j;});});}
var KEYS={};try{KEYS=JSON.parse(localStorage.getItem('mb-keys')||'{}');}catch(e){}
function saveKeys(){try{localStorage.setItem('mb-keys',JSON.stringify(KEYS));}catch(e){}}

/* ---------- free place services (OpenStreetMap) ---------- */
var lastNom=0;
function nominatim(path,params){var wait=Math.max(0,1100-(Date.now()-lastNom));return sleep(wait).then(function(){lastNom=Date.now();
  params=Object.assign({format:'jsonv2','accept-language':navigator.language||'en'},params);
  return fetch('https://nominatim.openstreetmap.org/'+path+'?'+new URLSearchParams(params)).then(function(r){if(!r.ok)throw new Error('search');return r.json();});});}
function overpass(q){var urls=['https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
  /* ask both free servers at once, use whichever answers first */
  return new Promise(function(res,rej){var left=urls.length,done=false;urls.forEach(function(u){var ac=('AbortController' in window)?new AbortController():null;var to=setTimeout(function(){if(ac)ac.abort();},55000);
    fetch(u,{method:'POST',signal:ac?ac.signal:undefined,body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}}).then(function(r){if(!r.ok)throw 0;return r.json();})
    .then(function(j){clearTimeout(to);if(!done&&j&&j.elements){done=true;res(j);}else if(--left===0&&!done)rej(new Error('places'));})
    .catch(function(){clearTimeout(to);if(--left===0&&!done)rej(new Error('places'));});});});}
function kindOf(t){t=t||{};
  if(t.aeroway==='aerodrome')return 'air'; if(t.amenity==='car_rental')return 'car';
  if(/^(restaurant|cafe|fast_food|food_court|ice_cream)$/.test(t.amenity||''))return 'food';
  if(/^(bar|pub|nightclub|theatre|cinema|arts_centre|casino)$/.test(t.amenity||''))return 'event';
  if(t.natural==='beach'||t.leisure==='beach_resort')return 'beach';
  if(/^(fort|castle|citywalls)$/.test(t.historic||'')||t.castle_type)return 'fort';
  if(t.route==='hiking'||t.route==='foot'){var s=t.sac_scale||'';return /alpine|demanding/.test(s)?'trail3':/mountain/.test(s)?'trail2':s?'trail1':'trail2';}
  if(t.leisure==='marina'||t.amenity==='ferry_terminal'||t.amenity==='boat_rental'||t.shop==='scuba_diving')return 'water';
  if(t.tourism==='museum'||/^(monument|memorial|ruins|archaeological_site|church|manor|building|heritage)$/.test(t.historic||'')||t.amenity==='place_of_worship')return 'heritage';
  if(t.leisure==='nature_reserve'||t.boundary==='national_park'||t.leisure==='park'||t.natural==='wood')return 'nature';
  return 'land';}
function kindFromNom(r){var t={};t[r.category||r.class]=r.type;return kindOf(t);}
var km=function(a,b){var R=6371,dl=(b[0]-a[0])*Math.PI/180,dn=(b[1]-a[1])*Math.PI/180,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x));};
function whereFromAddr(a){a=a||{};return a.suburb||a.village||a.town||a.city_district||a.city||a.hamlet||a.county||a.state||'';}

/* starter places: real places from OpenStreetMap, the best few per theme */
function themeStarters(place,n,onStep){
  var b=place.bbox;var lat0=b[0],lat1=b[1],lon0=b[2],lon1=b[3];
  var cy=(lat0+lat1)/2,cx=(lon0+lon1)/2,hy=Math.min((lat1-lat0)/2,0.35),hx=Math.min((lon1-lon0)/2,0.45);
  hy=Math.max(hy,0.02);hx=Math.max(hx,0.025);
  var bb=(cy-hy)+','+(cx-hx)+','+(cy+hy)+','+(cx+hx);
  var q='[out:json][timeout:40];('+
   'nwr["aeroway"="aerodrome"]["name"]["iata"]('+bb+');nwr["amenity"="car_rental"]["name"]('+bb+');'+
   'nwr["natural"="beach"]["name"]('+bb+');nwr["historic"~"^(fort|castle)$"]["name"]('+bb+');'+
   'nwr["tourism"~"^(museum|viewpoint|attraction)$"]["name"]('+bb+');nwr["historic"~"^(monument|ruins|archaeological_site)$"]["name"]["wikidata"]('+bb+');'+
   'nwr["leisure"="marina"]["name"]('+bb+');nwr["amenity"~"^(restaurant|cafe)$"]["name"]('+bb+');'+
   'nwr["amenity"~"^(bar|nightclub|theatre)$"]["name"]('+bb+');relation["route"="hiking"]["name"]('+bb+');'+
   'nwr["leisure"="nature_reserve"]["name"]('+bb+');node["natural"="peak"]["name"]["wikidata"]('+bb+');'+
   'node["place"~"^(city|town|village|suburb)$"]["name"]('+bb+'););out center tags 800;';
  if(onStep)onStep('Asking OpenStreetMap for real places nearby');
  return overpass(q).then(function(j){
    var towns=[],cand=[];
    (j.elements||[]).forEach(function(e){var t=e.tags||{};var ll=e.lat!=null?[e.lat,e.lon]:(e.center?[e.center.lat,e.center.lon]:null);if(!ll||!t.name)return;
      if(t.place){towns.push({n:t.name,ll:ll});return;}
      var k=kindOf(t);var sc=(t.wikidata?3:0)+(t.wikipedia?2:0)+(t.tourism?1:0)+(t['contact:website']||t.website?0.5:0)+(t.cuisine?0.2:0);
      cand.push({name:t.name,t:k,ll:[+ll[0].toFixed(5),+ll[1].toFixed(5)],sc:sc});});
    var seen={},byK={};cand.sort(function(a,b){return b.sc-a.sc;}).forEach(function(c){var key=c.name.toLowerCase();if(seen[key])return;seen[key]=1;(byK[c.t]=byK[c.t]||[]).push(c);});
    var order=['air','car','beach','heritage','fort','food','land','water','event','nature','trail1','trail2','trail3'],out=[],cap={food:4,event:2,air:1,car:1};
    var round=0;while(out.length<n&&round<6){var added=false;order.forEach(function(k){if(out.length>=n)return;var L=byK[k]||[];var used=out.filter(function(o){return o.t===k;}).length;if(used>=(cap[k]||4))return;if(L[used]){out.push(L[used]);added=true;}});if(!added)break;round++;}
    out.forEach(function(p){var best=null,bd=6;towns.forEach(function(w){var d=km(p.ll,w.ll);if(d<bd){bd=d;best=w.n;}});p.where=best||'';});
    out.towns=towns;return out;});}
/* ---------- 10 key places (v1.3, Dec 20, 2026) ----------
   Scott's list: airport, main train or ferry station, stadium or arena, top 5 attractions, biggest park, best-known museum.
   OpenStreetMap never ranks places, so "top" = how many Wikipedia languages write about the place (Wikidata sitelinks, free).
   Small places: the search area widens until 10 are found. */
function boxAround(place,mult){var b=place.bbox,cy=(b[0]+b[1])/2,cx=(b[2]+b[3])/2;
  var hy=Math.max(Math.min((b[1]-b[0])/2,0.35),0.03)*mult,hx=Math.max(Math.min((b[3]-b[2])/2,0.45),0.04)*mult;
  return {s:(cy-hy),w:(cx-hx),n:(cy+hy),e:(cx+hx),cy:cy,cx:cx,str:(cy-hy)+','+(cx-hx)+','+(cy+hy)+','+(cx+hx)};}
function sitelinks(ids){ids=ids.filter(function(q){return /^Q\d+$/.test(q);});var out={},parts=[];for(var i=0;i<ids.length;i+=50)parts.push(ids.slice(i,i+50));
  return Promise.all(parts.map(function(p){return fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&ids='+p.join('|')+'&props=sitelinks&format=json&origin=*').then(function(r){return r.json();}).then(function(j){
    for(var q in (j.entities||{})){var sl=j.entities[q].sitelinks||{};out[q]=Object.keys(sl).filter(function(k){return /wiki$/.test(k)&&k!=='commonswiki'&&k!=='specieswiki';}).length;}}).catch(function(){});})).then(function(){return out;});}
function keyPlaces(place,mult){var B=boxAround(place,mult),bb=B.str;
  /* one small answer per kind, so a city full of statues can never crowd out the airport */
  var parts=[['nwr["aeroway"="aerodrome"]["iata"]',10],['nwr["railway"="station"]["name"]["wikidata"]',30],['nwr["amenity"="ferry_terminal"]["name"]',10],
    ['nwr["leisure"="stadium"]["name"]',20],['nwr["building"="stadium"]["name"]',10],['nwr["leisure"="sports_centre"]["name"]["wikidata"]',10],
    ['nwr["tourism"~"^(attraction|viewpoint|zoo|theme_park|aquarium|gallery)$"]["name"]["wikidata"]',150],['nwr["historic"~"^(castle|fort|monument|palace|tower|city_gate|ruins|archaeological_site|monastery|church|building|manor|ship|memorial)$"]["name"]["wikidata"]',200],
    ['nwr["man_made"~"^(lighthouse|tower|bridge)$"]["name"]["wikidata"]',40],['nwr["building"~"^(cathedral|church|palace|castle)$"]["name"]["wikidata"]',60],
    ['nwr["tourism"="museum"]["name"]',80],['nwr["leisure"~"^(park|nature_reserve|garden)$"]["name"]["wikidata"]',60],['way["leisure"="park"]["name"]',120],['relation["boundary"="national_park"]["name"]',10]];
  var q='[out:json][timeout:50];'+parts.map(function(p,i){return p[0]+'('+bb+')->.s'+i+';.s'+i+' out tags center bb '+p[1]+';';}).join('');
  return overpass(q).then(function(j){
    var els=(j.elements||[]).map(function(e){var t=e.tags||{},ll=e.lat!=null?[e.lat,e.lon]:(e.center?[e.center.lat,e.center.lon]:null);if(!ll||!t.name)return null;
      var area=e.bounds?Math.abs((e.bounds.maxlat-e.bounds.minlat)*(e.bounds.maxlon-e.bounds.minlon)):0;
      return {name:t['name:en']||t.name,t:t,ll:[+ll[0].toFixed(5),+ll[1].toFixed(5)],q:t.wikidata||'',area:area,d:km([B.cy,B.cx],ll)};}).filter(Boolean);
    return sitelinks(els.map(function(e){return e.q;}).filter(function(v,i,a){return v&&a.indexOf(v)===i;}).slice(0,400)).then(function(SL){
      var haveSL=Object.keys(SL).length>0;els.forEach(function(e){var nl=Object.keys(e.t).filter(function(k){return /^name:[a-z]{2,3}$/.test(k);}).length;e.sl=haveSL?(SL[e.q]||0):(e.q?Math.max(1,nl):0);e.fb=!haveSL;});
      var used={},out=[];
      function take(list,kind,why,howMany,keep){if(!keep)list.sort(function(a,b){return (b.sl-a.sl)||(a.d-b.d);});var got=0;list.forEach(function(e){if(got>=howMany)return;var k=e.name.toLowerCase();if(used[k])return;used[k]=1;got++;
        out.push({name:e.name,t:kind||kindOf(e.t),ll:e.ll,key:1,note:why(e)});});return got;}
      var isAir=function(e){return e.t.aeroway==='aerodrome';};
      var isStation=function(e){return e.t.railway==='station'||e.t.amenity==='ferry_terminal'||e.t.public_transport==='station';};
      var isStadium=function(e){return e.t.leisure==='stadium'||e.t.building==='stadium'||e.t.leisure==='sports_centre';};
      var isMuseum=function(e){return e.t.tourism==='museum';};
      var isPark=function(e){return /^(park|nature_reserve|garden)$/.test(e.t.leisure||'')||e.t.boundary==='national_park';};
      var wiki=function(e){return e.fb?'Key place: one of the best-known spots here':(e.sl?'Key place: written about in '+e.sl+' Wikipedia language'+(e.sl>1?'s':''):'Key place');};
      /* airport: the one with the most Wikipedia coverage, scheduled flights first */
      take(els.filter(isAir).sort(function(a,b){return (b.sl-a.sl)||(a.d-b.d);}),'air',function(){return 'Key place: airport';},1,true);
      take(els.filter(isStation),'transit',function(e){return e.t.amenity==='ferry_terminal'?'Key place: ferry terminal':'Key place: main station';},1);
      take(els.filter(isStadium),'sport',function(){return 'Key place: stadium or arena';},1);
      var junk=function(e){return e.t.historic==='district'||!!e.t.place||e.t.boundary==='administrative';};
      var attr=els.filter(function(e){return e.sl>0&&!junk(e)&&!isAir(e)&&!isStation(e)&&!isStadium(e)&&!isPark(e)&&!isMuseum(e);});
      var nAttr=take(attr,null,wiki,5);
      take(els.filter(function(e){return isPark(e)&&!junk(e);}).sort(function(a,b){return b.area-a.area;}),'nature',function(){return 'Key place: biggest park';},1,true);
      take(els.filter(isMuseum),'heritage',function(e){return (e.sl&&!e.fb)?'Key place: best-known museum ('+e.sl+' Wikipedia languages)':'Key place: museum';},1);
      /* not 10 yet: more famous places from the same search */
      if(out.length<10)take(els.filter(function(e){return e.sl>0&&!junk(e)&&!isAir(e)&&!isStation(e)&&!isStadium(e);}),null,wiki,10-out.length);
      return out;});});}


/* v1.4 (Dec 20, 2026): key places come from Wikidata first. It answers in seconds, ranks by how many Wikipedia languages
   cover a place, and keeps working when the free OpenStreetMap search servers are overloaded (as they were all of Dec 20). */
var WDC={air:['Q1248784'],station:['Q55488'],stadium:['Q483110','Q641226','Q1076486'],museum:['Q33506'],park:['Q22698','Q1107656'],
  other:['Q570116','Q41176','Q811979','Q4989906','Q174782','Q12280','Q23413','Q16970','Q44613','Q12518','Q16560','Q6017969','Q43501','Q2281788','Q40080','Q57821','Q39715','Q2977','Q839954','Q358','Q24398318']};
function wdBox(B,only){var cls=only||[].concat(WDC.air,WDC.station,WDC.stadium,WDC.museum,WDC.park,WDC.other);
  var q='SELECT ?item ?itemLabel ?coord ?links (SAMPLE(?ar) AS ?area) (GROUP_CONCAT(DISTINCT STRAFTER(STR(?cls),"entity/")) AS ?c) WHERE {'+
    'SERVICE wikibase:box { ?item wdt:P625 ?coord. bd:serviceParam wikibase:cornerSouthWest "Point('+B.w+' '+B.s+')"^^geo:wktLiteral. bd:serviceParam wikibase:cornerNorthEast "Point('+B.e+' '+B.n+')"^^geo:wktLiteral. }'+
    '?item wikibase:sitelinks ?links. FILTER(?links >= 2) VALUES ?cls { '+cls.map(function(c){return 'wd:'+c;}).join(' ')+' }'+
    '{ ?item wdt:P31 ?cls } UNION { ?item wdt:P31/wdt:P279 ?cls } UNION { ?item wdt:P31/wdt:P279/wdt:P279 ?cls }'+
    'OPTIONAL { ?item wdt:P2046 ?ar } SERVICE wikibase:label { bd:serviceParam wikibase:language "en,[AUTO_LANGUAGE],mul". } }'+
    ' GROUP BY ?item ?itemLabel ?coord ?links ORDER BY DESC(?links) LIMIT 150';
  var ac=('AbortController' in window)?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort();},40000);
  return fetch('https://query.wikidata.org/sparql',{method:'POST',signal:ac?ac.signal:undefined,headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/sparql-results+json'},body:'query='+encodeURIComponent(q)})
    .then(function(r){clearTimeout(to);if(!r.ok)throw new Error('wd');return r.json();}).then(function(j){
      return (j.results.bindings||[]).map(function(b){var m=/Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.coord.value);if(!m)return null;var nm=b.itemLabel&&b.itemLabel.value;if(!nm||/^Q\d+$/.test(nm))return null;
        return {name:nm,ll:[+(+m[2]).toFixed(5),+(+m[1]).toFixed(5)],sl:+b.links.value,c:(b.c&&b.c.value||'').split(' '),area:b.area?+b.area.value:0,d:km([B.cy,B.cx],[+m[2],+m[1]])};}).filter(Boolean);});}
/* v1.5: big cities make the Wikidata box search take 30-60 seconds. Fast path: ask Wikipedia which articles sit near five
   points in the box (well under a second), keep the 250 most written-about, then ask Wikidata what they are (a few seconds). */
function wdSparql(q,ms){var ac=('AbortController' in window)?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort();},ms||30000);
  return fetch('https://query.wikidata.org/sparql',{method:'POST',signal:ac?ac.signal:undefined,headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/sparql-results+json'},body:'query='+encodeURIComponent(q)})
    .then(function(r){clearTimeout(to);if(!r.ok)throw new Error('wd');return r.json();}).then(function(j){return j.results.bindings||[];});}
function wdGeo(B,only){var cls=only||[].concat(WDC.air,WDC.station,WDC.stadium,WDC.museum,WDC.park,WDC.other);
  var dy=(B.n-B.s)/4,dx=(B.e-B.w)/4,pts=[[B.cy,B.cx],[B.cy+dy,B.cx+dx],[B.cy+dy,B.cx-dx],[B.cy-dy,B.cx+dx],[B.cy-dy,B.cx-dx]];
  return Promise.all(pts.map(function(p){return fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord='+p[0].toFixed(5)+'|'+p[1].toFixed(5)+'&ggsradius=10000&ggslimit=500&prop=pageprops&ppprop=wikibase_item')
      .then(function(r){return r.json();}).then(function(j){var pg=(j.query||{}).pages||{};return Object.keys(pg).map(function(k){return pg[k].pageprops&&pg[k].pageprops.wikibase_item;}).filter(function(q){return q&&/^Q\d+$/.test(q);});}).catch(function(){return [];});}))
  .then(function(lists){var seen={},ids=[];lists.forEach(function(l){l.forEach(function(q){if(!seen[q]){seen[q]=1;ids.push(q);}});});if(!ids.length)throw new Error('wd');
    return wdSparql('SELECT ?item WHERE { VALUES ?item { '+ids.map(function(q){return 'wd:'+q;}).join(' ')+' } ?item wikibase:sitelinks ?links. FILTER(?links >= 2) } ORDER BY DESC(?links) LIMIT 250',20000);})
  .then(function(rows){var top=rows.map(function(b){return b.item.value.split('/').pop();});if(!top.length)throw new Error('wd');
    return wdSparql('SELECT ?item ?itemLabel ?coord ?links (SAMPLE(?ar) AS ?area) (GROUP_CONCAT(DISTINCT STRAFTER(STR(?cls),"entity/")) AS ?c) WHERE { VALUES ?item { '+top.map(function(q){return 'wd:'+q;}).join(' ')+' } ?item wdt:P625 ?coord; wikibase:sitelinks ?links. VALUES ?cls { '+cls.map(function(c){return 'wd:'+c;}).join(' ')+' }'+
      ' { ?item wdt:P31 ?cls } UNION { ?item wdt:P31/wdt:P279 ?cls } UNION { ?item wdt:P31/wdt:P279/wdt:P279 ?cls } OPTIONAL { ?item wdt:P2046 ?ar } SERVICE wikibase:label { bd:serviceParam wikibase:language "en,[AUTO_LANGUAGE],mul". } } GROUP BY ?item ?itemLabel ?coord ?links ORDER BY DESC(?links) LIMIT 150',30000);})
  .then(function(bs){return bs.map(function(b){var m=/Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.coord.value);if(!m)return null;var nm=b.itemLabel&&b.itemLabel.value;if(!nm||/^Q\d+$/.test(nm))return null;
      var ll=[+(+m[2]).toFixed(5),+(+m[1]).toFixed(5)];if(ll[0]<B.s||ll[0]>B.n||ll[1]<B.w||ll[1]>B.e)return null;
      return {name:nm,ll:ll,sl:+b.links.value,c:(b.c&&b.c.value||'').split(' '),area:b.area?+b.area.value:0,d:km([B.cy,B.cx],ll)};}).filter(Boolean);});}
/* both ways at once; the first useful answer wins */
function wdQuery(B,only){var a=wdBox(B,only),b=wdGeo(B,only);
  return new Promise(function(res,rej){var left=2;function ok(r){if(r&&r.length)res(r);else if(--left===0)res(r||[]);}function no(){if(--left===0)rej(new Error('wd'));}
    a.then(ok,no);b.then(ok,no);});}
function keyPlacesWD(place,mult){var B=boxAround(place,mult);
  return wdQuery(B).then(function(els){var used={},out=[];
    var has=function(e,list){return e.c.some(function(c){return list.indexOf(c)>=0;});};
    function take(list,kind,why,howMany){var got=0;list.forEach(function(e){if(got>=howMany)return;var k=e.name.toLowerCase();if(used[k])return;used[k]=1;got++;out.push({name:e.name,t:kind,ll:e.ll,key:1,note:why(e)});});return got;}
    var langs=function(e){return e.sl+' Wikipedia language'+(e.sl>1?'s':'');};
    take(els.filter(function(e){return has(e,WDC.air);}),'air',function(){return 'Key place: airport';},1);
    take(els.filter(function(e){return has(e,WDC.station);}),'transit',function(){return 'Key place: main station';},1);
    take(els.filter(function(e){return has(e,WDC.stadium)&&!has(e,WDC.air);}),'sport',function(){return 'Key place: stadium or arena';},1);
    var special=function(e){return has(e,WDC.air)||has(e,WDC.station)||has(e,WDC.stadium)||has(e,WDC.museum)||has(e,WDC.park);};
    take(els.filter(function(e){return !special(e);}),'heritage',function(e){return 'Key place: top attraction, written about in '+langs(e);},5);
    var parks=els.filter(function(e){return has(e,WDC.park)&&!has(e,WDC.stadium);});
    take(parks.slice().sort(function(a,b){return (b.area-a.area)||(b.sl-a.sl);}),'nature',function(e){return e.area?'Key place: biggest park':'Key place: best-known park';},1);
    take(els.filter(function(e){return has(e,WDC.museum);}),'heritage',function(e){return 'Key place: best-known museum ('+langs(e)+')';},1);
    if(out.length<10)take(els.filter(function(e){return !has(e,WDC.air)&&!has(e,WDC.station);}),'heritage',function(e){return 'Key place: written about in '+langs(e);},10-out.length);
    return out;});}
function findStarters(place,n,onStep,onFirst){
  var retry=function(f){return f().catch(function(){return sleep(3000).then(f);});};
  /* v1.5: ask Wikidata and OpenStreetMap at the same time and keep the first good answer (Wikidata takes 30s+ in big cities) */
  function one(mult){var a=keyPlacesWD(place,mult),b=retry(function(){return keyPlaces(place,mult);});
    return new Promise(function(res,rej){var left=2,best=null;function done(k){if(k&&k.length>=8){res(k);return;}if(k&&(!best||k.length>best.length))best=k;if(--left===0){if(best)res(best);else rej(new Error('places'));}}
      a.then(done,function(){done(null);});b.then(done,function(){done(null);});});}
  function tries(mult,got){return one(mult).catch(function(){return [];}).then(function(k){var best=k.length>=got.length?k:got;if(best.length>=10||mult>=6)return best;return tries(mult===1?2.5:6,best);});}
  function airportNom(){var B=boxAround(place,6);return nominatim('search',{q:'airport',viewbox:B.w+','+B.n+','+B.e+','+B.s,bounded:1,limit:15,addressdetails:0})
    .then(function(rs){rs=(rs||[]).filter(function(r){return r.type==='aerodrome'&&(r.importance||0)>0.3;}).sort(function(x,y){return (y.importance||0)-(x.importance||0);});if(!rs[0])throw 0;
      return {name:(rs[0].name||rs[0].display_name.split(',')[0]),ll:[+(+rs[0].lat).toFixed(5),+(+rs[0].lon).toFixed(5)]};});}
  function airport(got){if(got.some(function(p){return p.t==='air';}))return got;
    return airportNom().then(function(a){got.unshift({name:a.name,t:'air',ll:a.ll,key:1,note:'Key place: nearest main airport'});return got;},function(){return airportWD(got);});}
  function airportWD(got){
    return wdQuery(boxAround(place,6),WDC.air).then(function(a){a=a.filter(function(x){return x.sl>=5;}).sort(function(x,y){return (y.sl-y.d/10)-(x.sl-x.d/10);});if(a[0]){got.unshift({name:a[0].name,t:'air',ll:a[0].ll,key:1,note:'Key place: nearest main airport'});return got;}return airportOSM(got);}).catch(function(){return airportOSM(got);});}
  function airportOSM(got){var B=boxAround(place,6);
    return overpass('[out:json][timeout:25];nwr["aeroway"="aerodrome"]["iata"]('+B.str+');out tags center 40;').then(function(j){var best=null;(j.elements||[]).forEach(function(x){var t=x.tags||{},ll=x.lat!=null?[x.lat,x.lon]:(x.center?[x.center.lat,x.center.lon]:null);if(!ll||!t.name)return;
      var sc=(t.wikidata?5:0)+(/international/i.test(t.name)?3:0)-km([B.cy,B.cx],ll)/30;if(!best||sc>best.sc)best={sc:sc,name:t['name:en']||t.name,ll:[+ll[0].toFixed(5),+ll[1].toFixed(5)]};});
      if(best)got.unshift({name:best.name,t:'air',ll:best.ll,key:1,note:'Key place: nearest main airport'});return got;}).catch(function(){return got;});}
  var themes=retry(function(){return themeStarters(place,n,onStep);}).catch(function(){return [];});
  var key=tries(1,[]).then(airport);
  /* v1.5: key places go on the map the moment they are found; theme places from OpenStreetMap join when (if) they arrive */
  if(onFirst)key.then(function(k){if(k&&k.length)onFirst(k);});
  return Promise.all([key,themes]).then(function(r){var out=r[0].slice(),seen={};out.forEach(function(p){seen[p.name.toLowerCase()]=1;});
    var towns=r[1].towns||[];
    r[1].forEach(function(p){if(out.length>=n)return;if(seen[p.name.toLowerCase()])return;seen[p.name.toLowerCase()]=1;out.push(p);});
    out.forEach(function(p){if(p.where)return;var best='',bd=8;towns.forEach(function(w){var d=km(p.ll,w.ll);if(d<bd){bd=d;best=w.n;}});p.where=best;});
    if(!out.length&&!r[1].length)throw new Error('places');return out;});}


/* ---------- Hand-drawn and Watercolor (v1.3, Dec 20, 2026) ----------
   Scott's call: clean map while you move, the sketch fades in when you stop.
   Everything is drawn from the real map data under the clean map (OpenStreetMap via OpenFreeMap),
   so streets, coast, parks and buildings stay true to life. Only the drawing style changes. */
var SK=(function(){
  var lib=null,fontOK=false;
  function need(){if(lib)return lib;lib=new Promise(function(res,rej){
      if(!document.getElementById('mbfont')){var l=document.createElement('link');l.id='mbfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap';document.head.appendChild(l);}
      if(window.rough)return res(window.rough);var s=document.createElement('script');s.src='mb-rough-4.6.6.js';s.onload=function(){res(window.rough);};s.onerror=function(){lib=null;rej(new Error('sketch'));};document.head.appendChild(s);})
    .then(function(r){return (document.fonts&&document.fonts.load?Promise.all([document.fonts.load('700 20px Caveat'),document.fonts.load('500 16px Caveat')]).catch(function(){}):Promise.resolve()).then(function(){fontOK=true;return r;});});return lib;}
  var PAL={
    rough:{paper:'#f6efdd',ink:'#3b3428',water:'#9cc3dc',waterEdge:'#4f7792',park:'#a9c98d',parkEdge:'#5d7f45',wood:'#8fb87a',bld:'#8a7d68',road:'#3b3428',major:'#c9562c',label:'#2e2a22',halo:'rgba(246,239,221,.92)'},
    watercolor:{paper:'#fbf7ee',ink:'#4a4337',water:'#6f9fc8',waterEdge:'rgba(52,104,150,.55)',park:'#8fbf72',parkEdge:'rgba(80,128,60,.35)',wood:'#6fa05e',bld:'rgba(170,120,96,.30)',road:'rgba(70,62,50,.85)',major:'rgba(190,96,60,.85)',label:'#3a342a',halo:'rgba(251,247,238,.9)'}};
  var ROADW={motorway:5,trunk:4.5,primary:4,secondary:3.2,tertiary:2.6,minor:1.6,service:1,track:1,path:.9,rail:1.4,transit:1.4};
  function H(s){s=String(s);var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)%100000+1;}
  function Sketch(map){this.m=map;this.mode=null;this.tok=0;
    var c=document.createElement('canvas');c.className='mbsk';c.setAttribute('aria-hidden','true');
    c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .45s ease;z-index:1';
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)c.style.transition='none';
    map.getCanvasContainer().appendChild(c);this.c=c;var self=this;
    map.on('movestart',function(){self.hide();});
    map.on('idle',function(){if(self.mode)self.draw();});
    map.on('resize',function(){self.hide();});}
  Sketch.prototype.hide=function(){this.tok++;this.c.style.transition='none';this.c.style.opacity=0;};
  Sketch.prototype.set=function(id){this.mode=(id==='rough'||id==='watercolor')?id:null;this.hide();if(this.mode){need().catch(function(){});}};
  Sketch.prototype.draw=function(){var self=this,tok=++this.tok,mode=this.mode;
    need().then(function(rough){if(tok!==self.tok||mode!==self.mode)return;
      var m=self.m,cv=self.c,box=m.getContainer(),W=box.clientWidth,Hh=box.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
      cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
      var P=PAL[mode],rc=rough.canvas(cv),z=m.getZoom();
      var src=Object.keys(m.getStyle().sources).filter(function(k){var s=m.getStyle().sources[k];return s.type==='vector';})[0];
      if(!src)return;
      function feats(layer){try{return m.querySourceFeatures(src,{sourceLayer:layer});}catch(e){return [];}}
      function proj(ring){var out=[],lx=-1e9,ly=-1e9;for(var i=0;i<ring.length;i++){var p=m.project(ring[i]);if(Math.abs(p.x-lx)+Math.abs(p.y-ly)>2.5||i===ring.length-1){out.push([p.x,p.y]);lx=p.x;ly=p.y;}}return out;}
      function vis(pts){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(function(p){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];});return x1>-20&&y1>-20&&x0<W+20&&y0<Hh+20&&(x1-x0>1.5||y1-y0>1.5);}
      function polys(f){var g=f.geometry,out=[];if(g.type==='Polygon')out.push(g.coordinates);else if(g.type==='MultiPolygon')g.coordinates.forEach(function(p){out.push(p);});return out;}
      function lines(f){var g=f.geometry;return g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];}
      /* the work list, drawn in small batches so the page never freezes */
      var jobs=[];
      ctx.fillStyle=P.paper;ctx.fillRect(0,0,W,Hh);
      /* paper grain */
      for(var i=0;i<Math.min(2600,W*Hh/260);i++){ctx.fillStyle='rgba(120,100,70,'+(Math.random()*.05).toFixed(3)+')';ctx.fillRect(Math.random()*W,Math.random()*Hh,1.2,1.2);}
      /* areas: every piece of one kind is merged into one mask first, so tile edges never show and overlaps never double up */
      var PD=24;function mk(){var o=document.createElement('canvas');o.width=Math.round((W+2*PD)*dpr);o.height=Math.round((Hh+2*PD)*dpr);var x=o.getContext('2d');x.setTransform(dpr,0,0,dpr,PD*dpr,PD*dpr);return [o,x];}
      function put(c,dx,dy){ctx.drawImage(c,-PD+(dx||0),-PD+(dy||0),W+2*PD,Hh+2*PD);}
      function area(specs,col,edge,opt){jobs.push(function(){
        var rings=[];specs.forEach(function(sp){feats(sp[0]).forEach(function(f){var pr=f.properties||{};if(sp[1]&&!sp[1](pr))return;polys(f).forEach(function(rs){var pr0=proj(rs[0]);if(pr0.length<3||!vis(pr0))return;rings.push(rs.map(function(r,i){return i?proj(r):pr0;}));});});});
        if(!rings.length)return;
        var M=mk(),mx=M[1];mx.fillStyle='#000';rings.forEach(function(rs){mx.beginPath();rs.forEach(function(r){r.forEach(function(p,j){j?mx.lineTo(p[0],p[1]):mx.moveTo(p[0],p[1]);});mx.closePath();});mx.fill('evenodd');});
        var T=mk(),tx=T[1];
        if(mode==='rough'){tx.fillStyle=opt.tint||'rgba(0,0,0,0)';tx.fillRect(-PD,-PD,W+2*PD,Hh+2*PD);var rt=rough.canvas(T[0]),a=(opt.ang||-41)*Math.PI/180,g=opt.gap||7,D=Math.hypot(W,Hh)+2*PD,cx=W/2,cy=Hh/2,ca=Math.cos(a),sa=Math.sin(a);
          for(var d=-D/2;d<=D/2;d+=g){var x0=cx+(-D/2)*ca-d*sa,y0=cy+(-D/2)*sa+d*ca,x1=cx+(D/2)*ca-d*sa,y1=cy+(D/2)*sa+d*ca;rt.line(x0,y0,x1,y1,{stroke:col,strokeWidth:opt.fw||1.1,roughness:opt.r||1.4,bowing:2,seed:H(opt.k+d)});}}
        else{tx.filter='blur('+(opt.blur||3)+'px)';tx.setTransform(1,0,0,1,0,0);tx.drawImage(M[0],0,0);tx.filter='none';tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,T[0].width,T[0].height);tx.globalCompositeOperation='source-atop';for(var bI=0;bI<46;bI++){var bx=Math.random()*T[0].width,by=Math.random()*T[0].height,br=(30+Math.random()*110)*dpr,gr=tx.createRadialGradient(bx,by,0,bx,by,br);var dk=Math.random()<.55;gr.addColorStop(0,dk?'rgba(20,40,60,.16)':'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');tx.fillStyle=gr;tx.fillRect(bx-br,by-br,br*2,br*2);}tx.globalCompositeOperation='source-over';}
        if(mode==='rough'){tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='destination-in';tx.drawImage(M[0],0,0);tx.globalCompositeOperation='source-over';put(T[0]);}
        else{ctx.save();ctx.globalAlpha=opt.alpha||.5;put(T[0]);ctx.globalAlpha=(opt.alpha||.5)*.35;put(T[0],2,1.5);ctx.restore();}
        /* outlines, leaving out the straight cuts where map tiles meet */
        rings.forEach(function(rs){rs.forEach(function(r){var run=[];function flush(){if(run.length>1){if(mode==='rough')rc.linearPath(run,{stroke:edge,strokeWidth:opt.sw||1.1,roughness:1.1,seed:H(opt.k+run[0])});else{ctx.save();ctx.filter='blur(.8px)';ctx.strokeStyle=edge;ctx.lineWidth=1.3;ctx.beginPath();run.forEach(function(p,j){j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});ctx.stroke();ctx.restore();}}run=[];}
          for(var i=0;i<r.length;i++){var p=r[i],q=r[(i+1)%r.length];var cut=(Math.abs(p[0]-q[0])<.6||Math.abs(p[1]-q[1])<.6)&&Math.hypot(p[0]-q[0],p[1]-q[1])>8;
            var off=(p[0]<-5&&q[0]<-5)||(p[1]<-5&&q[1]<-5)||(p[0]>W+5&&q[0]>W+5)||(p[1]>Hh+5&&q[1]>Hh+5);
            if(cut||off){if(run.length)run.push(p);flush();}else{if(!run.length)run.push(p);run.push(q);}}flush();});});});}
      area([['water']],P.water,P.waterEdge,{k:'w',gap:6,ang:-30,r:1.2,blur:3,alpha:.75,tint:'rgba(156,195,220,.18)'});
      area([['landcover',function(p){return /wood|forest/.test(p.class||'');}]],P.wood,P.parkEdge,{k:'f',gap:5,ang:60,r:1.6,fw:.9,alpha:.7,tint:'rgba(143,184,122,.15)'});
      area([['landcover',function(p){return /grass|wetland|sand/.test(p.class||'');}],['park'],['landuse',function(p){return /park|cemetery|pitch|stadium|grass/.test(p.class||'');}]],P.park,P.parkEdge,{k:'p',gap:8,ang:45,r:1.5,fw:.85,alpha:.7,tint:'rgba(169,201,141,.15)'});
      if(z>=14.5){var nb=0;feats('building').forEach(function(f){if(nb>1800)return;polys(f).forEach(function(rings){var pts=proj(rings[0]);if(pts.length<3||!vis(pts))return;nb++;jobs.push(function(){
        if(mode==='rough')rc.polygon(pts,{stroke:P.bld,strokeWidth:.8,roughness:.7,bowing:.5,seed:H('b'+pts[0])});
        else{ctx.save();ctx.filter='blur(1.2px)';ctx.beginPath();pts.forEach(function(p,j){j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});ctx.closePath();ctx.fillStyle=P.bld;ctx.fill();ctx.restore();}});});});}
      /* roads: smaller first, big ones on top */
      var order=['path','track','service','minor','rail','transit','tertiary','secondary','primary','trunk','motorway'],byC={};
      feats('transportation').forEach(function(f){var c=(f.properties||{}).class||'minor';if(c==='path'&&z<15)return;if((c==='minor'||c==='service'||c==='track')&&z<13)return;if(c==='service'&&z<15)return;(byC[c]=byC[c]||[]).push(f);});
      var scale=Math.max(.55,Math.min(1.6,(z-9)/5));
      order.forEach(function(c){(byC[c]||[]).forEach(function(f){lines(f).forEach(function(l){var pts=proj(l);if(pts.length<2||!vis(pts))return;jobs.push(function(){
        var w=(ROADW[c]||1.2)*scale,major=/motorway|trunk|primary/.test(c);
        if(c==='rail'||c==='transit'){rc.linearPath(pts,{stroke:P.ink,strokeWidth:1,roughness:.6,strokeLineDash:[6,4],seed:H(c+pts[0])});return;}
        if(mode==='rough'){if(major&&w>2.5){rc.linearPath(pts,{stroke:P.major,strokeWidth:w*.55,roughness:.9,seed:H(c+pts[0])});rc.linearPath(pts,{stroke:P.road,strokeWidth:.9,roughness:1.1,seed:H('o'+pts[0])});}
          else rc.linearPath(pts,{stroke:P.road,strokeWidth:Math.max(.7,w*.45),roughness:1,seed:H(c+pts[0])});}
        else{rc.linearPath(pts,{stroke:major?P.major:P.road,strokeWidth:Math.max(.6,w*(major?.5:.35)),roughness:.55,bowing:.4,seed:H(c+pts[0])});}});});});});
      /* names, hand-lettered, never on top of each other */
      var boxes=[];function label(txt,x,y,size,weight){if(!txt||x<0||y<0||x>W||y>Hh)return;ctx.font=weight+' '+size+'px Caveat, "Comic Sans MS", cursive';var tw=ctx.measureText(txt).width,b=[x-tw/2-4,y-size*.8,x+tw/2+4,y+size*.3];
        if(boxes.some(function(o){return !(b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]);}))return;boxes.push(b);
        ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=P.halo;ctx.textAlign='center';ctx.strokeText(txt,x,y);ctx.fillStyle=P.label;ctx.fillText(txt,x,y);}
      var RANK={city:1,town:2,village:3,suburb:3,neighbourhood:4,quarter:4,hamlet:5,island:2,islet:4};
      jobs.push(function(){var pl=feats('place').concat(feats('water_name')).map(function(f){var p=f.properties||{},g=f.geometry;if(g.type!=='Point')return null;var pt=m.project(g.coordinates);return {n:p['name:en']||p.name_en||p.name,c:p.class,x:pt.x,y:pt.y,r:p.class?(RANK[p.class]||(f.sourceLayer==='water_name'?3:6)):6,w:f.sourceLayer==='water_name'};}).filter(Boolean);
        var seen={};pl.sort(function(a,b){return a.r-b.r;}).forEach(function(p){if(!p.n||seen[p.n])return;seen[p.n]=1;var sz=p.r<=1?28:p.r===2?23:p.r===3?19:16;if(p.r>=4&&z<13)return;if(p.r>=5&&z<14.5)return;
          if(p.w){ctx.save();label(p.n,p.x,p.y,sz,'500');ctx.restore();}else label(p.n,p.x,p.y,sz,p.r<=2?'700':'500');});
        ctx.font='500 13px Caveat, cursive';ctx.textAlign='right';ctx.fillStyle='rgba(60,52,40,.55)';ctx.fillText('drawn by hand from real map data',W-10,Hh-26);});
      var at=0;(function run(){if(tok!==self.tok)return;var t0=performance.now();while(at<jobs.length&&performance.now()-t0<14){try{jobs[at]();}catch(e){}at++;}
        if(at<jobs.length){if(at>jobs.length*.25&&cv.style.opacity!=='1'){cv.style.transition='';cv.style.opacity=1;}requestAnimationFrame(run);}else{cv.style.transition='';cv.style.opacity=1;}})();
    }).catch(function(){toast('The hand-drawn look could not load, showing the clean map.');});};
  return {attach:function(m){return new Sketch(m);}};})();

/* ---------- styles for MapLibre ---------- */
var STYLE_CACHE={};
function styleFor(id){var s=STY[id];if(!s||s.soon)s=STY.street;
  if(s.raster)return Promise.resolve({version:8,glyphs:OFM+'/fonts/{fontstack}/{range}.pbf',sources:{r:{type:'raster',tiles:[s.raster],tileSize:256,maxzoom:s.max||17,attribution:s.cr}},layers:[{id:'bg',type:'background',paint:{'background-color':'#dfe6ea'}},{id:'r',type:'raster',source:'r'}]});
  if(STYLE_CACHE[s.id])return Promise.resolve(JSON.parse(JSON.stringify(STYLE_CACHE[s.id])));
  return fetch(s.src).then(function(r){return r.json();}).then(function(j){
    if(s.dem){j.sources.dem={type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:13};
      var at=j.layers.findIndex(function(l){return l.type==='line'||l.type==='symbol';});
      j.layers.splice(at<0?j.layers.length:at,0,{id:'hill',type:'hillshade',source:'dem',paint:{'hillshade-exaggeration':0.55,'hillshade-shadow-color':'#5b5246','hillshade-highlight-color':'#ffffff','hillshade-accent-color':'#7a6a50'}});}
    for(var k in j.sources){if(j.sources[k].type!=='raster-dem')j.sources[k].attribution=s.cr;}
    STYLE_CACHE[s.id]=j;return JSON.parse(JSON.stringify(j));});}

/* ---------- page skeleton + look ---------- */
var CSS=[
':root{--g:#eef3f6;--s:#fff;--s2:#f4f6f8;--l:#dde3ea;--i:#1a2330;--i2:#566273;--m:#6b7684;--a:#1f4e79;--as:#e8f0f9;--am:#8a5a00;--ams:#fbf0d9;--ok:#1c6b45;--co:#a8321a}',
'*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}html,body{height:100%}',
'body{margin:0;background:var(--g);color:var(--i);font:15px/1.45 "IBM Plex Sans",system-ui,sans-serif}',
'button{font:inherit;color:inherit}:focus-visible{outline:2px solid var(--a);outline-offset:2px}',
'#mb{display:flex;flex-direction:column;height:100vh;height:100dvh}',
'.top{display:flex;align-items:center;gap:12px;padding:10px 18px;background:var(--s);border-bottom:1px solid var(--l);flex-wrap:wrap}',
'.brand{display:flex;align-items:center;gap:8px;font:800 18px "Bricolage Grotesque",sans-serif}.brand small{font:500 11px "IBM Plex Mono",monospace;color:var(--m)}',
'.steps{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}.steps span{font-size:12.5px;padding:5px 11px;border-radius:999px;background:var(--s2);color:var(--m)}.steps span.on{background:var(--a);color:#fff}.steps span.done{background:#e3f3ea;color:var(--ok)}',
'.pv{background:#fbf0d9;color:#8a5a00;font:600 12px "IBM Plex Mono",monospace;padding:6px 18px;text-align:center}',
'.wz{flex:1;display:flex;gap:20px;padding:20px;min-height:0;overflow:auto}',
'.wz .lc{width:340px;flex:none;display:flex;flex-direction:column;gap:12px}',
'.wz h1{font:800 26px/1.15 "Bricolage Grotesque",sans-serif;margin:0;color:#1f4e79}.wz .sub{color:var(--i2);margin:4px 0 0}',
'.card{background:var(--s);border:1px solid var(--l);border-radius:12px;padding:14px}',
'.btn{min-height:44px;border:0;border-radius:10px;background:var(--a);color:#fff;font-weight:600;padding:0 16px;cursor:pointer}.btn.ghost{background:#fff;color:var(--i);border:1px solid var(--l)}.btn[disabled]{opacity:.45;cursor:default}',
'.acts{display:flex;gap:10px;margin-top:auto;padding-top:8px}.acts.top{margin-top:0;padding-top:0}.acts.top .btn:last-child{flex:1;min-height:48px;font-size:16px}',
'.grid{flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;align-content:start}',
'.sc{background:#fff;border:2px solid var(--l);border-radius:12px;padding:6px;cursor:pointer;text-align:left;position:relative}.sc[aria-pressed=true]{border-color:var(--a)}.sc img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;display:block;background:#dfe6ea}',
'.sc b{display:block;margin:7px 4px 0;font-size:15px}.sc em{display:block;font-style:normal;margin:0 4px 4px;font-size:12.5px;color:var(--m)}.sc .tk{position:absolute;right:12px;top:12px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.95);border:2px solid var(--l);display:grid;place-items:center;font:700 14px Arial;color:#fff}.sc[aria-pressed=true] .tk{background:var(--a);border-color:var(--a)}',
'.sc .tg{position:absolute;left:12px;top:12px;font:600 10.5px "IBM Plex Mono",monospace;background:rgba(255,255,255,.95);border-radius:99px;padding:2px 8px}.sc.soon{cursor:default;opacity:.6}.sc.soon .tg{background:#fbf0d9;color:#8a5a00}',
'.srch{display:flex;gap:6px}.srch input,.fld{flex:1;width:100%;min-height:44px;border:1px solid var(--l);border-radius:10px;padding:0 12px;font:15px "IBM Plex Sans",sans-serif}',
'.res{max-height:min(240px,32vh);overflow:auto}.pick{display:none;margin-top:10px;padding-top:10px;border-top:1px solid var(--l)}.pick.on{display:block}.pick p{margin:0 0 8px;font-size:14px}.pick .btn{width:100%}',
'.res button{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;border:0;border-bottom:1px solid #eef1f4;background:none;padding:9px 6px;cursor:pointer;min-height:44px}.res button:hover,.res button[aria-pressed=true]{background:var(--as)}.res small{color:var(--m);font-size:12px}',
'.mapwrap{flex:1;position:relative;min-height:320px;border-radius:12px;overflow:hidden;background:#b6d6e3}.mapwrap .m{position:absolute;inset:0}',
'.views{display:flex;flex-wrap:wrap;gap:6px}.views button{min-height:40px;border:1px solid var(--l);border-radius:9px;background:#fff;padding:0 12px;cursor:pointer;font-size:13.5px}.views button[aria-pressed=true]{background:var(--a);color:#fff;border-color:var(--a)}',
'.hint{font-size:12.5px;color:var(--m);margin:6px 2px 0}.lb{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--m);margin:0 0 6px}',
'.prog{font-size:14px;color:var(--i2)}.prog b{color:var(--i)}',
/* the map screen */
'.app{flex:1;display:flex;min-height:0}.side{width:400px;flex:none;background:var(--s);border-right:1px solid var(--l);display:flex;flex-direction:column;min-height:0}',
'.mapbox{flex:1;position:relative;background:#b6d6e3}.mapbox .m{position:absolute;inset:0}',
'@media (max-width:820px){.wz{flex-direction:column}.wz .lc{width:auto}.app{flex-direction:column-reverse}.side{width:auto;border-right:0;border-top:1px solid var(--l);max-height:55vh}.mapbox{min-height:45vh}}',
'.adds{padding:12px 14px 8px;border-bottom:1px solid var(--l);position:relative}.linkbtn{border:0;background:none;color:var(--a);cursor:pointer;font-weight:600;font-size:13.5px;padding:0}',
'.pop2{position:absolute;left:14px;right:14px;top:58px;background:#fff;border:1px solid var(--l);border-radius:10px;box-shadow:0 8px 24px rgba(20,30,40,.15);z-index:20;max-height:320px;overflow:auto}.pop2 .none{padding:12px;font-size:13.5px;color:var(--i2)}',
'.seg{display:flex;margin:10px 14px 4px;border:1px solid var(--l);border-radius:10px;overflow:hidden}.seg button{flex:1;min-height:38px;border:0;background:#fff;cursor:pointer;font-size:13.5px}.seg button[aria-pressed=true]{background:var(--as);color:var(--a);font-weight:600}',
'.list{flex:1;overflow:auto;padding:4px 14px 14px}.grp{display:flex;align-items:center;gap:8px;margin:14px 0 4px;font-weight:600;font-size:13.5px}.grp .n{color:var(--m);font-weight:400}.grp .act{margin-left:auto;display:flex;gap:4px}.grp .act button{border:0;background:none;color:var(--a);font-size:12.5px;cursor:pointer;min-height:32px;padding:0 6px}',
'.row{display:flex;align-items:center;gap:8px;padding:6px 4px;border-bottom:1px solid #eef1f4;border-radius:6px;cursor:pointer;min-height:44px}.row:hover{background:var(--s2)}.row.sel{background:var(--as)}.row.sug{opacity:.62}.row.sug.ticked{opacity:1;background:#f3f7fb}',
'.row .tk2{display:flex;align-items:center;justify-content:center;width:28px;height:36px;flex:none;cursor:pointer}.row .tk2 input{width:18px;height:18px;margin:0;cursor:pointer;accent-color:#1f4e79}',
'.row .dot{width:22px;height:22px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff}.row .dot svg{width:12px;height:12px}.row .nm{flex:1;font-size:14px;line-height:1.25}.row .nm small{display:block;color:var(--m);font-size:12px}',
'.row .menu{border:0;background:none;width:36px;height:36px;border-radius:8px;cursor:pointer;color:var(--m);font-size:18px;flex:none}.empty{font-size:13px;color:var(--m);padding:6px 4px}',
'.addbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 6px;padding:8px 10px;background:#f3f7fb;border:1px solid #dde7f1;border-radius:10px;font-size:13px}.addbar select{min-height:36px;border:1px solid var(--l);border-radius:8px;font:13.5px "IBM Plex Sans",sans-serif;padding:0 6px}.addbar .btn{min-height:36px;padding:0 12px;font-size:13.5px}',
'.newlist{margin-top:12px;display:flex;gap:6px}.newlist input{flex:1;min-height:40px;border:1px solid var(--l);border-radius:8px;padding:0 10px;font:14px "IBM Plex Sans",sans-serif}',
'.pin{width:28px;height:28px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:pointer;position:absolute}.pin svg{width:15px;height:15px}.pin.sug{opacity:.55;border-style:dashed}',
'.pin.done::after{content:"\\2713";position:absolute;right:-6px;top:-6px;width:15px;height:15px;border-radius:50%;background:#1c6b45;color:#fff;font:700 10px/15px sans-serif;text-align:center;border:1.5px solid #fff}.pin.sel{box-shadow:0 0 0 4px rgba(31,78,121,.4)}',
'.pin.temp{background:#fff!important;color:var(--a);border:2px dashed var(--a)}',
'.mtools{position:absolute;left:12px;top:12px;right:12px;z-index:5;display:flex;gap:8px;flex-wrap:wrap;pointer-events:none}.mtools>*{pointer-events:auto}',
'.chip{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--l);background:#fff;cursor:pointer;font-size:13px;font-weight:600}.chip[aria-pressed=true]{border:2px solid var(--a);color:var(--a)}.chip[aria-pressed=false]{color:var(--m);text-decoration:line-through}',
'.vsw{margin-left:auto;display:flex;background:#fff;border:1px solid var(--l);border-radius:10px;overflow:hidden;flex-wrap:wrap}.vsw button{border:0;background:#fff;min-height:36px;padding:0 11px;cursor:pointer;font-size:13px}.vsw button[aria-pressed=true]{background:var(--a);color:#fff}',
'.banner{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:8;background:var(--i);color:#fff;border-radius:12px;padding:10px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:14px;max-width:92%}.banner button{border:0;border-radius:8px;min-height:36px;padding:0 12px;cursor:pointer;font-weight:600;background:#fff;color:var(--i)}',
'.sheet{position:absolute;right:14px;top:60px;width:360px;max-width:calc(100% - 28px);z-index:9;background:#fff;border:1px solid var(--l);border-radius:14px;box-shadow:0 12px 32px rgba(20,30,40,.22);padding:16px;max-height:calc(100% - 76px);overflow:auto}',
'@media (max-width:820px){.sheet{left:8px;right:8px;width:auto;top:auto;bottom:8px;max-height:75%}}',
'.sheet h3{font:800 18px/1.2 "Bricolage Grotesque",sans-serif;margin:0}.sheet .sub{font-size:13px;color:var(--m);margin:2px 0 6px}.sheet .lb{margin:14px 0 6px}',
'.sheet input[type=text],.sheet textarea{width:100%;border:1px solid var(--l);border-radius:8px;padding:9px 10px;font:15px "IBM Plex Sans",sans-serif;min-height:42px}',
'.kinds,.lists{display:flex;flex-wrap:wrap;gap:6px}.kinds button,.lists button{min-height:36px;border:1px solid var(--l);border-radius:999px;background:#fff;padding:0 11px;cursor:pointer;font-size:13px;display:inline-flex;align-items:center;gap:6px}.kinds button i{width:10px;height:10px;border-radius:50%;display:inline-block}',
'.kinds button[aria-pressed=true],.lists button[aria-pressed=true]{border:2px solid var(--a);font-weight:600;color:var(--a)}.inl{display:flex;gap:6px;margin-top:6px}.inl input{flex:1}',
'.pop{position:fixed;z-index:50;background:#fff;border:1px solid var(--l);border-radius:12px;box-shadow:0 10px 28px rgba(20,30,40,.2);padding:8px;width:240px}.pop .t{font:600 11px "IBM Plex Mono",monospace;color:var(--m);text-transform:uppercase;margin:4px 6px}.pop button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 8px;border-radius:8px;cursor:pointer;min-height:40px;font-size:14px}.pop button:hover{background:var(--as)}.pop .danger{color:var(--co)}.pop .cur{font-weight:600;color:var(--a)}',
'.modal{position:fixed;inset:0;z-index:60;background:rgba(15,25,35,.45);display:grid;place-items:center;padding:16px}.mcard{background:#fff;border-radius:16px;width:720px;max-width:100%;max-height:92vh;overflow:auto;padding:20px}.mcard h3{font:800 20px "Bricolage Grotesque",sans-serif;margin:0 0 4px}',
'.mcols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px}@media (max-width:640px){.mcols{grid-template-columns:1fr}}.mcard textarea{width:100%;min-height:220px;border:1px solid var(--l);border-radius:10px;padding:10px;font:14px/1.6 "IBM Plex Sans",sans-serif}',
'.match{display:flex;gap:8px;align-items:flex-start;padding:8px 2px;border-bottom:1px solid #eef1f4;font-size:14px}.match input{width:20px;height:20px;flex:none}.match .why{display:block;font-size:12px;color:var(--m)}.match.q .why{color:var(--am)}.match.x .why{color:var(--co)}.match select{margin-top:4px;min-height:34px;border:1px solid var(--l);border-radius:8px;max-width:100%}',
'.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:70;background:var(--i);color:#fff;border-radius:12px;padding:10px 12px 10px 16px;display:flex;gap:14px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:14px}.toast button{border:0;background:#fff;color:var(--i);font-weight:700;border-radius:8px;min-height:36px;padding:0 14px;cursor:pointer}',
'.saved{font:12px "IBM Plex Mono",monospace;color:var(--m)}.saved.err{color:var(--co)}',
'.ttl{font:800 20px/1.1 "Bricolage Grotesque",sans-serif;margin:0}.ver{font:11px "IBM Plex Mono",monospace;color:var(--m)}',
'.maplibregl-popup-content{font:14px/1.4 "IBM Plex Sans",sans-serif;padding:10px 12px;border-radius:10px}.maplibregl-popup-content h4{margin:0 0 2px;font:600 15px "Bricolage Grotesque",sans-serif}',
'@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}'
].join('\n');
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
var root=$('#mb');root.hidden=false;$('#boot').hidden=true;
function toast(msg,undo){var old=$('.toast');if(old)old.remove();clearTimeout(toast.t);var t=document.createElement('div');t.className='toast';t.setAttribute('role','status');
  t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button">Undo</button>':'');document.body.appendChild(t);
  if(undo)t.querySelector('button').onclick=function(){undo();t.remove();};toast.t=setTimeout(function(){t.remove();},undo?8000:2600);}
function topbar(step,extra){var labels=['Pick a place','Map styles','Your map'];
  return (C.preview?'<div class="pv">PREVIEW of engine v'+esc(C.engine)+'. Not live yet. Every map changes when it is sent live from the back room.</div>':'')+
  '<div class="top"><div class="brand">Map Builder <small>by Project YOU &middot; free</small></div>'+(extra||'')+
  (step>=0?'<div class="steps">'+labels.map(function(l,i){return '<span class="'+(i===step?'on':i<step?'done':'')+'">'+(i<step?'&#10003; ':(i+1)+' ')+l+'</span>';}).join('')+'</div>':'')+'</div>';}

/* ---------- WIZARD ---------- */
var W={styles:SDEF.slice(),place:null,title:'',view:null};
function thumb(id){return (window.MB_THUMBS&&window.MB_THUMBS[id])||'';}
function step1(){
  root.innerHTML=topbar(1)+'<div class="wz"><div class="lc"><div><h1>Choose your map styles</h1><p class="sub">Choose the map styles you want to include in your maps page. You can toggle between them at anytime while using your map!</p></div>'+
  '<div class="card"><div class="lb">Picked</div><div id="pc" style="font-size:14px"></div></div>'+
  '<div class="acts top"><button class="btn ghost" id="b1">Back</button><button class="btn" id="n1">Build my map &rarr;</button></div>'+
  '<div class="card" style="font-size:14px;color:var(--i2)">Street plus Satellite suits a trip. Terrain for hikes, an Illustrated look to frame or share. Every style is drawn from real map data, so places are where they really are.</div></div><div class="grid" id="sg"></div></div>';
  function paint(){$('#sg').innerHTML=LIVE_STYLES.map(function(s){var on=W.styles.indexOf(s.id)>=0;return '<button type="button" class="sc'+(s.soon?' soon':'')+'" data-s="'+s.id+'" aria-pressed="'+on+'"'+(s.soon?' aria-disabled="true"':'')+'>'+
    '<img src="'+thumb(s.id)+'" alt=""><span class="tg">'+(s.soon?'Coming next':esc(s.g))+'</span>'+(s.soon?'':'<span class="tk">'+(on?'&#10003;':'')+'</span>')+'<b>'+esc(s.n)+'</b><em>'+esc(s.d)+'</em></button>';}).join('');
    $('#pc').innerHTML='<b style="font:700 22px IBM Plex Sans;color:#1f4e79">'+W.styles.length+'</b> of '+LIVE_STYLES.filter(function(s){return !s.soon;}).length+'<br><span style="color:var(--m)">'+(W.styles.map(function(id){return STY[id].n;}).join(', ')||'Pick at least one')+'</span>';
    $('#n1').disabled=!W.styles.length;}
  $('#sg').onclick=function(e){var b=e.target.closest('[data-s]');if(!b)return;var id=b.dataset.s;if(STY[id].soon){toast(STY[id].n+' is coming in the next update.');return;}
    var i=W.styles.indexOf(id);if(i>=0)W.styles.splice(i,1);else W.styles.push(id);W.styles.sort(function(a,b){return LIVE_STYLES.findIndex(function(s){return s.id===a;})-LIVE_STYLES.findIndex(function(s){return s.id===b;});});paint();};
  $('#n1').onclick=build;$('#b1').onclick=step2;paint();}
var wmap=null;
function makeMap(el,styleId,opts){var m=new maplibregl.Map(Object.assign({container:el,style:{version:8,sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':'#dfe6ea'}}]},center:[0,20],zoom:1.2,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false},opts||{}));
  m.touchZoomRotate.disableRotation();styleFor(styleId).then(function(sj){m.setStyle(sj);});return m;}
function step2(){
  root.innerHTML=topbar(0)+'<div class="wz"><div class="lc"><div><h1>Pick a place</h1><p class="sub">Any town, island or region on Earth.</p></div>'+
  '<div class="card"><form class="srch" id="pf"><input id="pq" class="fld" placeholder="Type a town, island or region" autocomplete="off" aria-label="Place"><button class="btn" type="submit">Find</button></form><div class="res" id="pr"></div><div class="pick" id="pk" role="status" aria-live="polite"><p>Chosen: <b id="pkn"></b></p><button class="btn" id="n2" type="button">Next: map styles &rarr;</button></div></div>'+
  '<div class="card" style="font-size:13.5px;color:var(--i2)">The map frames the whole place. Results come from OpenStreetMap, the free map of the world.</div>'+
  '</div><div class="mapwrap"><div class="m" id="wm"></div></div></div>';
  wmap=makeMap('wm','street');var hits=[];
  $('#pf').onsubmit=function(e){e.preventDefault();var q=$('#pq').value.trim();if(q.length<2)return;$('#pr').innerHTML='<div class="hint">Searching&hellip;</div>';
    nominatim('search',{q:q,limit:6,addressdetails:1}).then(function(r){hits=r||[];
      $('#pr').innerHTML=hits.length?hits.map(function(h,i){return '<button type="button" data-h="'+i+'"><b>'+esc(h.name||h.display_name.split(',')[0])+'</b><small>'+esc(h.display_name)+'</small></button>';}).join('')+'<div class="hint">Best match picked. Tap another if it is wrong.</div>':'<div class="hint">Nothing found. Try the country name too, e.g. &ldquo;Greenwich, Connecticut&rdquo;.</div>';
      if(hits.length){var f=$('#pr').querySelector('[data-h="0"]');if(f)f.click();}})
    .catch(function(){$('#pr').innerHTML='<div class="hint">Search is not answering right now. Try again in a moment.</div>';});};
  $('#pr').onclick=function(e){var b=e.target.closest('[data-h]');if(!b)return;var h=hits[+b.dataset.h];
    [].forEach.call($('#pr').querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b);});
    var bb=h.boundingbox.map(Number);W.place={name:h.name||h.display_name.split(',')[0],full:h.display_name,bbox:bb,center:[+h.lat,+h.lon],osm:h.osm_type+h.osm_id};
    wmap.fitBounds([[bb[2],bb[0]],[bb[3],bb[1]]],{padding:30,duration:700,maxZoom:14});$('#pkn').textContent=W.place.full;$('#pk').classList.add('on');$('#n2').focus();
    W.title=W.place.name;};
  $('#n2').onclick=step1;$('#pq').focus();
  if(W.place){var bb0=W.place.bbox;$('#pq').value=W.place.name;$('#pkn').textContent=W.place.full||W.place.name;$('#pk').classList.add('on');wmap.once('load',function(){wmap.fitBounds([[bb0[2],bb0[0]],[bb0[3],bb0[1]]],{padding:30,duration:0,maxZoom:14});});}}
function build(){
  var d=blank();d.title=(W.title||W.place.name).trim();d.place=W.place;d.styles=W.styles.slice();d.view=W.styles[0];d.finding=1;
  root.innerHTML=topbar(2)+'<div class="wz"><div class="lc"><div><h1>Building your map</h1><p class="sub">Saving your map&hellip;</p></div><div class="card prog" id="bp">One moment.</div></div></div>';
  rpc('mb_create',{p_data:d}).then(function(r){KEYS[r.id]=r.key;saveKeys();try{localStorage.setItem('mb-map-'+r.id,JSON.stringify(d));}catch(e){}
    history.replaceState(null,'',location.pathname+location.search+'#m='+r.id);openMap(r.id,d);})
  .catch(function(e){$('#bp').innerHTML='<b>Could not save the map.</b> '+esc(e.message||'')+'<br><button class="btn" id="rt" style="margin-top:10px">Try again</button>';$('#rt').onclick=build;});}
/* starter places arrive after the map opens (the free places service can take up to half a minute) */
function fillStarters(){if(!D||!D.finding||!D.place||!D.place.bbox){if(D)delete D.finding;return;}var id=ID;
  var shown=0;
  function addAll(st){var n=0;st.forEach(function(p){if(!D.places.some(function(x){return x.name===p.name;})){D.places.push({id:'p'+(D.seq++),name:p.name,t:p.t,ll:p.ll,list:'sug',note:p.note||'',where:p.where||''});n++;}});return n;}
  findStarters(D.place,STARTERS,null,function(k){if(ID!==id)return;shown=addAll(k);if(shown){toast('Added '+shown+' key places. More on the way.');save();render();}})
  .catch(function(){return null;}).then(function(st){if(ID!==id)return;delete D.finding;
    var more=st&&st.length?addAll(st):0,all=shown+more;
    if(all)toast(more&&shown?'Added '+more+' more suggested places. Tick the ones you want.':'Added '+all+' suggested places. Tick the ones you want.');
    else toast(st?'No starter places found nearby. Add your own.':'The free places service is busy, so no starter places this time.');
    save();render();resolveFinds();});}

/* trip maps: bookings with no map spot are looked up by name (v1.3). Flights become the arrival airport. */
function resolveFinds(){if(!D||!CAN||!D.find||!D.find.length||!D.place||!D.place.bbox||resolveFinds.busy)return;resolveFinds.busy=1;var id=ID,B=boxAround(D.place,3),found=0;
  var vb=B.w+','+B.n+','+B.e+','+B.s,todo=D.find.filter(function(f){return (f.tries||0)<3;});
  function place(f,name,ll,t){var same=D.places.filter(function(p){return p.name.toLowerCase()===name.toLowerCase();})[0];
    if(same){same.list='booked';same.src=f.k;same.note=same.note||'From your bookings';}
    else D.places.push({id:'p'+(D.seq++),name:name,t:t||f.t||'land',ll:ll,list:f.g||'booked',note:'From your bookings, spot found by name. Check it.',where:'',src:f.k});
    var p=same||D.places[D.places.length-1];D.tp=D.tp||{};D.tp[f.k]={name:p.name,t:p.t,ll:p.ll,list:p.list};found++;}
  todo.reduce(function(chain,f){return chain.then(function(){if(ID!==id)return;
    var ask=f.find==='airport'?nominatim('search',{q:'airport',viewbox:vb,bounded:1,limit:8}).then(function(r){return (r||[]).filter(function(x){return x.type==='aerodrome'||(x.category||x['class'])==='aeroway';});})
      :nominatim('search',{q:f.q||f.n,viewbox:vb,bounded:1,limit:1}).then(function(r){return (r&&r.length)?r:nominatim('search',{q:(f.q||f.n)+(D.place.name&&(f.q||'').indexOf(D.place.name)<0?', '+D.place.name:''),limit:1});});
    return ask.then(function(r){var h=r&&r[0];if(h){var nm=f.find==='airport'?(h.name||h.display_name.split(',')[0]):f.n;place(f,nm,[+(+h.lat).toFixed(5),+(+h.lon).toFixed(5)],f.find==='airport'?'air':f.t);D.find=D.find.filter(function(x){return x.k!==f.k;});}else f.tries=(f.tries||0)+1;}).catch(function(){f.tries=(f.tries||0)+1;});});},Promise.resolve())
  .then(function(){resolveFinds.busy=0;if(ID!==id)return;save();render();if(found)toast('Added '+found+' of your bookings to the Booked list.');});}
/* ---------- THE MAP SCREEN (one for every map) ---------- */
var D=null,ID=null,CAN=false,map=null,MK={},SEL=null,TICK={},GROUP='list',MOVING=null,TEMP=null,PICK=null,saveT=null;
function K(id){return D.kinds.find(function(k){return k.id===id;})||D.kinds[0];}
function Lst(id){return D.lists.find(function(l){return l.id===id;});}
function save(){if(!CAN)return;try{localStorage.setItem('mb-map-'+ID,JSON.stringify(D));}catch(e){}
  clearTimeout(saveT);$('#sv').textContent='Saving…';$('#sv').className='saved';
  saveT=setTimeout(function(){rpc('mb_save',{p_id:ID,p_key:KEYS[ID]||'',p_data:D}).then(function(ok){$('#sv').textContent=ok?'Saved':'Not saved: this device cannot edit this map';$('#sv').className='saved'+(ok?'':' err');})
    .catch(function(e){$('#sv').textContent=/too big/.test(e.message)?'Too big to save. Remove some notes.':'Not saved yet, will retry';$('#sv').className='saved err';setTimeout(save,8000);});},1200);}
function openById(id){
  root.innerHTML=topbar(-1)+'<div class="wz"><p class="prog">Opening map&hellip;</p></div>';
  rpc('mb_get',{p_id:id}).then(function(r){if(!r||!r.data){root.innerHTML=topbar(-1)+'<div class="wz"><div class="card">That map was not found. <a href="map-builder.html">Make a new map</a></div></div>';return;}openMap(id,r.data);})
  .catch(function(){var local=null;try{local=JSON.parse(localStorage.getItem('mb-map-'+id)||'null');}catch(e){}
    if(local){openMap(id,local);toast('Offline: showing the copy saved on this device');}else root.innerHTML=topbar(-1)+'<div class="wz"><div class="card">Could not reach the map. Check the connection and reload.</div></div>';});}
function openMap(id,data){
  ID=id;D=upgrade(data);CAN=!!KEYS[id]||!!ownerToken();SEL=null;TICK={};MK={};
  var link=location.origin+location.pathname+'#m='+id;
  root.innerHTML=topbar(-1,'<h1 class="ttl" id="ttl"'+(CAN?' title="Tap to rename" style="cursor:text"':'')+'>'+esc(D.title||'My map')+'</h1><span class="ver">engine v'+ENGINE+'</span><span style="flex:1"></span>'+
    (CAN?'<span class="saved" id="sv">Saved</span><button class="btn ghost" id="paste" type="button" style="min-height:36px">Paste a list</button>':'<span class="saved" id="sv">View only</span><a class="btn ghost" href="map-builder.html" style="min-height:36px;display:inline-flex;align-items:center;text-decoration:none">Make your own map</a>')+
    '<button class="btn" id="share" type="button" style="min-height:36px">Copy share link</button>')+
  '<div class="app"><aside class="side" aria-label="Places">'+(CAN?'<div class="adds"><form class="srch" id="sf" autocomplete="off"><input id="q" class="fld" placeholder="Add a place: type a name" aria-label="Add a place"><button class="btn" type="submit">Find</button></form><p class="hint">Or tap anywhere on the map. Or <button type="button" class="linkbtn" id="paste2">paste a list</button>.</p><div class="pop2" id="res" hidden></div></div>':'')+
  '<div class="seg" role="group" aria-label="Group places by"><button type="button" data-g="what" aria-pressed="false">Types of Places</button><button type="button" data-g="where" aria-pressed="false">Locations</button><button type="button" data-g="list" aria-pressed="true">Places</button></div>'+
  '<div class="list" id="list"></div></aside><div class="mapbox"><div class="m" id="mm"></div><div class="mtools"><div style="display:flex;gap:6px;flex-wrap:wrap" id="lchips"></div><div class="vsw" id="vsw"></div></div><div class="sheet" id="sheet" hidden role="dialog" aria-labelledby="shName"></div><div class="banner" id="banner" hidden></div></div></div>';
  var p=D.place||{bbox:[-60,75,-170,190]},b=p.bbox;
  map=makeMap('mm',D.view,{bounds:[[b[2],b[0]],[b[3],b[1]]],fitBoundsOptions:{padding:40,maxZoom:14}});
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-left');
  map._sk=SK.attach(map);map._sk.set(D.view);
  map.on('click',onMapClick);
  $('#share').onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(function(){toast('Link copied. Anyone with it can see this map.');},function(){prompt('Copy this link',link);});};
  if(CAN){$('#ttl').onclick=function(){var h=this;if(h.querySelector('input'))return;h.innerHTML='<input class="fld" id="tti" value="'+esc(D.title)+'" aria-label="Map title" style="min-height:36px;font:800 18px Bricolage Grotesque,sans-serif">';var i=$('#tti');i.focus();i.select();var done=function(){var v=i.value.trim();if(v){D.title=v;save();}h.textContent=D.title;document.title=D.title+' · Map Builder';};i.onblur=done;i.onkeydown=function(e){if(e.key==='Enter')i.blur();if(e.key==='Escape'){i.value=D.title;i.blur();}};};$('#paste').onclick=openPaste;$('#paste2').onclick=openPaste;wireSearch();}
  document.querySelector('.seg').onclick=function(e){var x=e.target.closest('[data-g]');if(!x)return;GROUP=x.dataset.g;renderList();};
  wireList();paintViews();render();if(D.finding&&CAN&&!fillStarters.running){fillStarters.running=1;setTimeout(fillStarters,10);}else setTimeout(resolveFinds,400);}
function paintViews(){$('#vsw').innerHTML=D.styles.length>1?D.styles.map(function(id){return '<button type="button" data-v="'+id+'" aria-pressed="'+(id===D.view)+'">'+esc(STY[id]?STY[id].n:id)+'</button>';}).join(''):'';
  $('#vsw').onclick=function(e){var x=e.target.closest('[data-v]');if(!x)return;D.view=x.dataset.v;paintViews();if(map._sk)map._sk.set(D.view);styleFor(D.view).then(function(sj){map.setStyle(sj);});save();};}
function pinEl(p){var k=K(p.t);var el=document.createElement('div');el.className='pin'+(p.list==='sug'?' sug':'')+(p.list==='done'?' done':'')+(SEL===p.id?' sel':'');el.style.background=k.c;el.innerHTML=svg(k.i);el.title=p.name;return el;}
function drawPins(){for(var k in MK){MK[k].remove();}MK={};
  D.places.forEach(function(p){if(D.off[p.list])return;var el=pinEl(p);
    var mk=new maplibregl.Marker({element:el,draggable:CAN}).setLngLat([p.ll[1],p.ll[0]]).addTo(map);
    mk.setPopup(new maplibregl.Popup({offset:16,closeButton:false}).setHTML('<h4>'+esc(p.name)+'</h4><div style="color:#566273">'+esc(K(p.t).w)+' · '+esc((Lst(p.list)||{}).n||'')+'</div>'+(p.note?'<div style="margin-top:4px">'+esc(p.note)+'</div>':'')+(CAN?'<div style="margin-top:6px;font-size:12.5px;color:#6b7684">Drag the pin to move it.</div>':'')));
    el.addEventListener('click',function(ev){ev.stopPropagation();select(p.id,false);});
    if(CAN)mk.on('dragend',function(){var l=mk.getLngLat(),old=p.ll;p.ll=[+l.lat.toFixed(5),+l.lng.toFixed(5)];save();renderList();toast('Pin moved',function(){p.ll=old;save();render();});});
    MK[p.id]=mk;});}
function select(id,fly){SEL=id;var p=D.places.find(function(x){return x.id===id;});if(!p)return;if(D.off[p.list]){D.off[p.list]=0;}
  render();var mk=MK[id];if(mk){if(fly)map.flyTo({center:[p.ll[1],p.ll[0]],zoom:Math.max(map.getZoom(),14),duration:600});setTimeout(function(){if(!mk.getPopup().isOpen())mk.togglePopup();},fly?650:0);}
  var r=document.querySelector('[data-row="'+id+'"]');if(r)r.scrollIntoView({block:'nearest',behavior:'smooth'});}
function rowHTML(p){var k=K(p.t);var tick=(CAN&&p.list==='sug'&&GROUP==='list')?'<label class="tk2"><input type="checkbox" data-tick="'+p.id+'"'+(TICK[p.id]?' checked':'')+' aria-label="Tick '+esc(p.name)+'"></label>':'';
  return '<div class="row'+(p.list==='sug'?' sug':'')+(TICK[p.id]?' ticked':'')+(SEL===p.id?' sel':'')+'" data-row="'+p.id+'" tabindex="0">'+tick+'<span class="dot" style="background:'+k.c+'">'+svg(k.i)+'</span><span class="nm">'+esc(p.name)+'<small>'+esc(GROUP==='where'?k.w:(p.where||''))+(p.note?' · '+esc(p.note):'')+'</small></span>'+(CAN?'<button class="menu" type="button" data-menu="'+p.id+'" aria-label="Options for '+esc(p.name)+'">&#8942;</button>':'')+'</div>';}
function renderList(){[].forEach.call(document.querySelectorAll('.seg button'),function(x){x.setAttribute('aria-pressed',x.dataset.g===GROUP);});var h='';
  if(GROUP==='list'){if(D.finding)h+='<div class="addbar"><span>'+(D.places.some(function(p){return p.list==='sug';})?'Key places are in. Looking for more nearby places to suggest. This can take a minute.':'Finding real places nearby to suggest. The first ones arrive in about 20 seconds.')+'</span></div>';D.lists.forEach(function(l){var ps=D.places.filter(function(p){return p.list===l.id;});if(l.id==='sug'&&!ps.length)return;
      h+='<div class="grp">'+esc(l.n)+' <span class="n">'+ps.length+'</span><span class="act">'+(CAN&&l.id==='sug'?'<button type="button" data-tickall>'+(ps.every(function(p){return TICK[p.id];})?'Untick all':'Tick all')+'</button><button type="button" data-rmall>Remove all</button>':'')+'<button type="button" data-eye="'+l.id+'" aria-pressed="'+!D.off[l.id]+'">'+(D.off[l.id]?'Hidden on map':'On map')+'</button></span></div>';
      if(CAN&&l.id==='sug'){var n=ps.filter(function(p){return TICK[p.id];}).length;h+='<div class="addbar"><span>'+(n?n+' ticked. Add to':'Tick the ones you want, then add them to')+'</span><select id="tickTo" aria-label="List">'+D.lists.filter(function(x){return x.id!=='sug';}).map(function(x){return '<option value="'+x.id+'"'+(x.id===(D.tickTo||'maybe')?' selected':'')+'>'+esc(x.n)+'</option>';}).join('')+'</select><button type="button" class="btn" data-addticked'+(n?'':' disabled')+'>Add '+n+'</button></div>';}
      h+=ps.length?ps.map(rowHTML).join(''):'<div class="empty">'+(CAN&&l.id==='must'?'Nothing yet. Add a place, or move one here with the &#8942; menu.':'Empty.')+'</div>';});
    if(CAN)h+='<div class="newlist" id="nl"><button type="button" class="linkbtn" id="nlb">+ New list</button></div>';}
  else{var key=GROUP==='where'?function(p){return p.where||'Other places';}:function(p){return K(p.t).w;};var gs={};D.places.forEach(function(p){(gs[key(p)]=gs[key(p)]||[]).push(p);});
    Object.keys(gs).sort().forEach(function(g){h+='<div class="grp">'+esc(g)+(GROUP==='what'?'':' <span class="n">'+gs[g].length+'</span>')+'</div>'+gs[g].map(rowHTML).join('');});
    if(!D.places.length)h='<div class="empty">No places yet.</div>';}
  $('#list').innerHTML=h;
  $('#lchips').innerHTML=D.lists.filter(function(l){return l.id!=='sug'||D.places.some(function(p){return p.list==='sug';});}).map(function(l){return '<button type="button" class="chip" data-eye="'+l.id+'" aria-pressed="'+!D.off[l.id]+'">'+esc(l.n)+'</button>';}).join('');}
function render(){drawPins();renderList();}
function addList(n,then){n=(n||'').trim();if(!n)return;var id='l'+(D.seq++);var i=D.lists.findIndex(function(l){return l.id==='sug';});D.lists.splice(i<0?D.lists.length:i,0,{id:id,n:n});save();renderList();if(then)then(id);}
function wireList(){var L=$('#list');
  L.onclick=function(e){
    var t=e.target.closest('[data-tick]');if(t){e.stopPropagation();TICK[t.dataset.tick]=t.checked;renderList();return;}
    if(e.target.closest('.tk2')){e.stopPropagation();return;}
    var mb=e.target.closest('[data-menu]');if(mb){e.stopPropagation();openMenu(mb.dataset.menu,mb);return;}
    if(e.target.closest('[data-tickall]')){var ps=D.places.filter(function(p){return p.list==='sug';});var all=ps.every(function(p){return TICK[p.id];});ps.forEach(function(p){TICK[p.id]=!all;});renderList();return;}
    if(e.target.closest('#tickTo'))return;
    if(e.target.closest('[data-addticked]')){var to=$('#tickTo').value;D.tickTo=to;var ps2=D.places.filter(function(p){return p.list==='sug'&&TICK[p.id];});ps2.forEach(function(p){p.list=to;delete TICK[p.id];});D.off[to]=0;save();render();toast('Added '+ps2.length+' to '+Lst(to).n,function(){ps2.forEach(function(p){p.list='sug';});save();render();});return;}
    if(e.target.closest('[data-rmall]')){var gone=D.places.filter(function(p){return p.list==='sug';});D.places=D.places.filter(function(p){return p.list!=='sug';});save();render();toast('Removed '+gone.length+' suggested places',function(){D.places=D.places.concat(gone);save();render();});return;}
    if(e.target.closest('#nlb')){$('#nl').innerHTML='<input id="nln" placeholder="List name, e.g. Day 1" aria-label="New list name"><button class="btn" type="button" id="nlok">Add</button>';$('#nln').focus();return;}
    if(e.target.closest('#nlok')){addList($('#nln').value);return;}
    var r=e.target.closest('[data-row]');if(r)select(r.dataset.row,true);};
  L.onkeydown=function(e){if(e.key==='Enter'&&e.target.id==='nln')addList(e.target.value);else if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.row)select(e.target.dataset.row,true);};}
document.addEventListener('click',function(e){var b=e.target.closest('[data-eye]');if(!b||!D)return;var id=b.dataset.eye;D.off[id]=!D.off[id];save();render();});
var POP=null;function closePop(){if(POP){POP.remove();POP=null;}}
document.addEventListener('click',function(e){if(POP&&!POP.contains(e.target))closePop();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closePop();closeSheet();}});
function openMenu(id,anchor){closePop();var p=D.places.find(function(x){return x.id===id;});var r=anchor.getBoundingClientRect();
  POP=document.createElement('div');POP.className='pop';POP.setAttribute('role','menu');
  POP.innerHTML='<div class="t">Move to list</div>'+D.lists.filter(function(l){return l.id!=='sug';}).map(function(l){return '<button type="button" data-to="'+l.id+'" class="'+(p.list===l.id?'cur':'')+'">'+(p.list===l.id?'&#10003; ':'')+esc(l.n)+'</button>';}).join('')+
  '<div class="t">This place</div><button type="button" data-edit>Edit name, kind or note</button><button type="button" data-move>Move pin</button><button type="button" data-rm class="danger">Remove</button>';
  document.body.appendChild(POP);POP.style.left=Math.max(8,Math.min(innerWidth-248,r.right-240))+'px';POP.style.top=Math.max(8,Math.min(innerHeight-POP.offsetHeight-8,r.bottom+4))+'px';
  POP.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;ev.stopPropagation();closePop();
    if(b.dataset.to){var old=p.list;p.list=b.dataset.to;D.off[p.list]=0;save();render();toast('Moved to '+Lst(p.list).n,function(){p.list=old;save();render();});}
    else if(b.hasAttribute('data-edit'))openSheet({edit:p});
    else if(b.hasAttribute('data-move')){closeSheet();MOVING=p;if(MK[p.id]&&MK[p.id].getPopup().isOpen())MK[p.id].togglePopup();banner('Tap the map where <b>'+esc(p.name)+'</b> really is.');}
    else if(b.hasAttribute('data-rm')){var i=D.places.indexOf(p);D.places.splice(i,1);if(SEL===p.id)SEL=null;save();render();toast('Removed '+p.name,function(){D.places.splice(i,0,p);save();render();});}};
  var f=POP.querySelector('button');if(f)f.focus();}
function banner(html){var b=$('#banner');b.innerHTML='<span>'+html+'</span><button type="button" id="bc">Cancel</button>';b.hidden=false;$('#bc').onclick=function(){MOVING=null;b.hidden=true;};}
function closeSheet(){var s=$('#sheet');if(s)s.hidden=true;if(TEMP){TEMP.remove();TEMP=null;}PICK=null;}
function openSheet(o){closePop();var ed=o.edit;var stt={name:ed?ed.name:(o.name||''),t:ed?ed.t:(o.t||'land'),list:ed?ed.list:'maybe',note:ed?ed.note:'',ll:ed?ed.ll:o.ll,known:!!o.known,where:ed?ed.where:(o.where||'')};
  if(stt.list==='sug')stt.list='maybe';PICK=stt;
  if(!ed){if(TEMP)TEMP.remove();var te=document.createElement('div');te.className='pin temp';te.textContent='+';TEMP=new maplibregl.Marker({element:te,draggable:true}).setLngLat([stt.ll[1],stt.ll[0]]).addTo(map);
    TEMP.on('dragend',function(){var l=TEMP.getLngLat();stt.ll=[+l.lat.toFixed(5),+l.lng.toFixed(5)];});map.easeTo({center:[stt.ll[1],stt.ll[0]],zoom:Math.max(map.getZoom(),13),duration:500});}
  function paint(){$('#sheet').innerHTML=(ed?'<h3 id="shName">Edit place</h3>':'<h3 id="shName">'+(stt.known?esc(stt.name):'Add a place here')+'</h3>')+
    '<p class="sub">'+esc(stt.where||'')+(ed?'':' · drag the white pin if it is off')+'</p>'+
    ((!stt.known||ed)?'<div class="lb">Name</div><input type="text" id="shn" value="'+esc(stt.name)+'" placeholder="e.g. Grandma’s favourite beach bar">':'')+
    '<div class="lb">What is it</div><div class="kinds">'+D.kinds.map(function(k){return '<button type="button" data-k="'+k.id+'" aria-pressed="'+(stt.t===k.id)+'"><i style="background:'+k.c+'"></i>'+esc(k.w)+'</button>';}).join('')+'<button type="button" data-newk>+ New kind</button></div><div id="nk"></div>'+
    '<div class="lb">Which list</div><div class="lists">'+D.lists.filter(function(l){return l.id!=='sug';}).map(function(l){return '<button type="button" data-l="'+l.id+'" aria-pressed="'+(stt.list===l.id)+'">'+esc(l.n)+'</button>';}).join('')+'<button type="button" data-newl>+ New list</button></div><div id="nlz"></div>'+
    '<div class="lb">Note (optional)</div><textarea id="shnote" rows="2" placeholder="Book ahead, sunset table…">'+esc(stt.note)+'</textarea>'+
    '<div class="acts" style="justify-content:flex-end"><button type="button" class="btn ghost" id="shc">Cancel</button><button type="button" class="btn" id="sho">'+(ed?'Save':'Add to map')+'</button></div>';}
  paint();var sh=$('#sheet');sh.hidden=false;
  sh.onclick=function(e){var b=e.target.closest('button');var nmI=$('#shn');if(nmI)stt.name=nmI.value;stt.note=$('#shnote').value;if(!b)return;
    if(b.dataset.k){stt.t=b.dataset.k;paint();}else if(b.dataset.l){stt.list=b.dataset.l;paint();}
    else if(b.hasAttribute('data-newk')){$('#nk').innerHTML='<div class="inl"><input type="text" id="nkn" placeholder="New kind, e.g. Market"><button type="button" class="btn" id="nko">Add</button></div>';$('#nkn').focus();}
    else if(b.id==='nko'){var n=$('#nkn').value.trim();if(n){var id='k'+(D.seq++);D.kinds.push({id:id,w:n,c:EXTRA_COLORS[(D.kinds.length)%EXTRA_COLORS.length],i:'star'});stt.t=id;paint();}}
    else if(b.hasAttribute('data-newl')){$('#nlz').innerHTML='<div class="inl"><input type="text" id="nln2" placeholder="New list, e.g. Day 1"><button type="button" class="btn" id="nlo2">Add</button></div>';$('#nln2').focus();}
    else if(b.id==='nlo2'){addList($('#nln2').value,function(id){stt.list=id;paint();});}
    else if(b.id==='shc')closeSheet();
    else if(b.id==='sho'){if(!stt.name.trim()){var i=$('#shn');if(i){i.focus();i.placeholder='Give it a name first';}return;}
      if(ed){ed.name=stt.name.trim();ed.t=stt.t;ed.list=stt.list;ed.note=stt.note.trim();save();closeSheet();render();toast('Saved');}
      else{var p={id:'p'+(D.seq++),name:stt.name.trim(),t:stt.t,ll:stt.ll,list:stt.list,note:stt.note.trim(),where:stt.where||''};D.places.push(p);D.off[p.list]=0;save();closeSheet();SEL=p.id;render();toast('Added to '+Lst(p.list).n,function(){D.places=D.places.filter(function(x){return x!==p;});save();render();});}}};
  sh.onkeydown=function(e){if(e.key==='Enter'&&e.target.id==='nkn')$('#nko').click();if(e.key==='Enter'&&e.target.id==='nln2')$('#nlo2').click();};
  setTimeout(function(){var i=$('#shn');if(i&&!ed)i.focus();},50);}
function onMapClick(e){if(!CAN)return;var ll=[+e.lngLat.lat.toFixed(5),+e.lngLat.lng.toFixed(5)];
  if(MOVING){var p=MOVING,old=p.ll;p.ll=ll;MOVING=null;$('#banner').hidden=true;save();render();toast('Pin moved',function(){p.ll=old;save();render();});return;}
  if(!$('#sheet').hidden&&TEMP&&PICK){PICK.ll=ll;TEMP.setLngLat([ll[1],ll[0]]);return;}
  openSheet({ll:ll});
  /* ask OpenStreetMap what is at this spot; only fill the name if it is a real named place right here */
  nominatim('reverse',{lat:ll[0],lon:ll[1],zoom:18,addressdetails:1}).then(function(r){if(!PICK||PICK.ll!==ll)return;var w=whereFromAddr(r.address);PICK.where=w;
    var named=r.name&&r.category!=='highway'&&r.category!=='place'&&r.category!=='boundary';
    if(named){PICK.name=r.name;PICK.t=kindFromNom(r);}
    var nm=$('#shn');if(nm&&named&&!nm.value)nm.value=r.name;var sub=$('#sheet .sub');if(sub)sub.textContent=w+' · drag the white pin if it is off';
    [].forEach.call(document.querySelectorAll('.kinds [data-k]'),function(x){x.setAttribute('aria-pressed',x.dataset.k===PICK.t);});}).catch(function(){});}
/* search inside this map's area */
function vb(){var b=map.getBounds();return [b.getWest(),b.getNorth(),b.getEast(),b.getSouth()].join(',');}
function wireSearch(){var hits=[];
  $('#sf').onsubmit=function(e){e.preventDefault();var q=$('#q').value.trim(),r=$('#res');if(q.length<2)return;r.hidden=false;r.innerHTML='<div class="none">Searching&hellip;</div>';
    nominatim('search',{q:q,limit:8,addressdetails:1,viewbox:vb(),bounded:1}).then(function(a){if(a&&a.length)return a;return nominatim('search',{q:q,limit:6,addressdetails:1,viewbox:vb()});})
    .then(function(a){hits=a||[];r.innerHTML=hits.length?hits.map(function(h,i){var have=D.places.some(function(p){return p.name===(h.name||'');});return '<button type="button" data-hit="'+i+'"><b>'+esc(h.name||h.display_name.split(',')[0])+(have?' <small style="color:#1c6b45">· on your map</small>':'')+'</b><small>'+esc(whereFromAddr(h.address)||h.display_name)+' · '+esc(K(kindFromNom(h)).w)+'</small></button>';}).join(''):'<div class="none">No match for &ldquo;'+esc(q)+'&rdquo;. <b>Didn&rsquo;t find it? Tap where it is on the map.</b></div>';})
    .catch(function(){r.innerHTML='<div class="none">Search is busy. Try again in a moment, or tap where it is on the map.</div>';});};
  $('#res').onclick=function(e){var b=e.target.closest('[data-hit]');if(!b)return;var h=hits[+b.dataset.hit];$('#res').hidden=true;$('#q').value='';
    var ex=D.places.find(function(p){return p.name===h.name;});if(ex){select(ex.id,true);toast('Already on your map, in '+Lst(ex.list).n);return;}
    openSheet({name:h.name||h.display_name.split(',')[0],t:kindFromNom(h),ll:[+(+h.lat).toFixed(5),+(+h.lon).toFixed(5)],known:!!h.name,where:whereFromAddr(h.address)});};
  document.addEventListener('click',function(e){var r=$('#res');if(r&&!e.target.closest('.adds'))r.hidden=true;});}
/* paste a list: unsure means a question mark, never a guess */
function openPaste(){closeSheet();var m=document.createElement('div');m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-label','Paste a list');
  m.innerHTML='<div class="mcard"><h3>Paste a list</h3><p class="hint" style="margin:0">Names or Google Maps links, one per line. From an email, a note, a friend&rsquo;s text.</p><div class="mcols"><div><textarea id="pt" placeholder="One place per line"></textarea><div style="margin-top:8px"><button class="btn" type="button" id="pfind">Find them</button></div></div><div id="pres"><p class="hint">Press Find them. Anything unclear gets a question mark instead of a guess.</p></div></div><div class="acts" style="justify-content:flex-end"><button class="btn ghost" type="button" id="pclose">Close</button></div></div>';
  document.body.appendChild(m);var RES=[],to='maybe',busy=false;var close=function(){m.remove();};m.onclick=function(e){if(e.target===m)close();};$('#pclose').onclick=close;
  $('#pfind').onclick=function(){if(busy)return;busy=true;var lines=$('#pt').value.split('\n').map(function(x){return x.trim();}).filter(Boolean).slice(0,40);RES=[];var i=0;
    (function next(){if(i>=lines.length){busy=false;paintRes();return;}var line=lines[i++];$('#pres').innerHTML='<p class="prog">Looking up '+i+' of '+lines.length+'&hellip;</p>';
      var gm=line.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||line.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);var gn=line.match(/\/place\/([^/@]+)/);
      if(/^(https?:\/\/)?(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(line)&&!gm){RES.push({line:line,st:'x',why:'A short Google Maps link can’t be opened from here. Paste the place name, or open the link and copy the long address.'});next();return;}
      var q=gn?decodeURIComponent(gn[1].replace(/\+/g,' ')):line;
      nominatim('search',{q:q,limit:5,addressdetails:1,viewbox:vb(),bounded:gm?0:1}).then(function(a){a=a||[];
        if(gm){RES.push({line:line,st:'ok',c:{name:q.split(',')[0],t:a[0]?kindFromNom(a[0]):'land',ll:[+gm[1],+gm[2]],where:a[0]?whereFromAddr(a[0].address):''},why:'From the link',on:true});return;}
        if(!a.length){RES.push({line:line,st:'x',why:'Not found here. Tap where it is on the map instead.'});return;}
        var opts=a.map(function(h){return {name:h.name||h.display_name.split(',')[0],t:kindFromNom(h),ll:[+(+h.lat).toFixed(5),+(+h.lon).toFixed(5)],where:whereFromAddr(h.address)};});
        var norm=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');};
        var exact=opts.filter(function(o){return norm(o.name)===norm(q)||norm(o.name).indexOf(norm(q))>=0;});
        if(exact.length===1&&opts.length>=1)RES.push({line:line,st:'ok',c:exact[0],why:exact[0].where,on:true});
        else RES.push({line:line,st:'q',why:opts.length>1?opts.length+' matches, pick one':'Not sure. Is it this one?',opts:opts,pick:0,on:false});})
      .catch(function(){RES.push({line:line,st:'x',why:'Search was busy. Try this one again.'});}).then(next);})();};
  function paintRes(){var ok=RES.filter(function(r){return r.st==='ok';}).length,q=RES.filter(function(r){return r.st==='q';}).length,x=RES.length-ok-q;
    $('#pres').innerHTML='<p class="hint" style="margin:0 0 6px"><b>Matched '+ok+(q?', '+q+' need'+(q>1?'':'s')+' you':'')+'</b>'+(x?', '+x+' not found':'')+'. Untick any that are wrong.</p>'+
    RES.map(function(r,i){return '<div class="match '+(r.st==='ok'?'':r.st)+'">'+(r.st==='x'?'<span style="width:20px;text-align:center;color:#a8321a">&#10007;</span>':'<input type="checkbox" data-i="'+i+'" '+(r.on?'checked':'')+' aria-label="Add '+esc(r.line)+'">')+'<span><b>'+esc(r.st==='ok'?r.c.name:r.line)+'</b><span class="why">'+esc(r.why||'')+'</span>'+
      (r.st==='q'?'<select data-s="'+i+'">'+r.opts.map(function(o,j){return '<option value="'+j+'"'+(j===r.pick?' selected':'')+'>'+esc(o.name)+(o.where?' · '+esc(o.where):'')+'</option>';}).join('')+'</select>':'')+'</span></div>';}).join('')+
    '<div class="lb" style="margin:12px 0 6px">Put them in</div><div class="lists" id="pl">'+D.lists.filter(function(l){return l.id!=='sug';}).map(function(l){return '<button type="button" data-l="'+l.id+'" aria-pressed="'+(to===l.id)+'">'+esc(l.n)+'</button>';}).join('')+'</div>'+
    '<div style="margin-top:12px"><button class="btn" type="button" id="padd">Add '+RES.filter(function(r){return r.st!=='x'&&r.on;}).length+' places</button></div>';
    $('#pres').onclick=function(e){var b=e.target.closest('[data-l]');if(b){to=b.dataset.l;paintRes();}
      if(e.target.id==='padd'){var added=[],moved=[];RES.forEach(function(r){if(r.st==='x'||!r.on)return;var c=r.st==='q'?r.opts[r.pick]:r.c;var ex=D.places.find(function(p){return p.name===c.name;});
          if(ex){moved.push([ex,ex.list]);ex.list=to;return;}var p={id:'p'+(D.seq++),name:c.name,t:c.t,ll:c.ll,list:to,note:'',where:c.where||''};D.places.push(p);added.push(p);});
        D.off[to]=0;save();close();render();toast('Added '+added.length+(moved.length?', moved '+moved.length+' already on your map':'')+' to '+Lst(to).n,function(){D.places=D.places.filter(function(p){return added.indexOf(p)<0;});moved.forEach(function(x){x[0].list=x[1];});save();render();});}};
    $('#pres').onchange=function(e){if(e.target.dataset.i)RES[+e.target.dataset.i].on=e.target.checked;if(e.target.dataset.s)RES[+e.target.dataset.s].pick=+e.target.value;paintRes();};}
  $('#pt').focus();}

/* ---------- start ---------- */
window.MB_ENGINE={version:ENGINE,styles:STYLES,styleFor:styleFor,upgrade:upgrade,findStarters:findStarters};
function route(){var m=(location.hash||'').match(/m=([a-z0-9-]+)/i);if(m)openById(m[1]);else step2();}
route();
})();
