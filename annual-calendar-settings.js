/* Where each live category's records come from. Runs before the page starts. */
var acLoad=async function(sb,YEAR){const mmdd=d=>d.slice(5,7)+d.slice(8,10);window.ACSB=sb;
  const from=YEAR+"-01-01",to=YEAR+"-12-31";
  const [q,dr,cn,bd]=await Promise.all([
    sb.from("qs_log").select("tracker,date,minutes").in("tracker",["Walk","Ride","Run","Meditation","Stretching","Balance","Micro Learning","Learning"]).gte("date",from).lte("date",to).is("retired_at",null).limit(5000),
    sb.from("drink_log").select("day,drinks,why").limit(5000),
    sb.from("connections").select("happened_on,person,social_group,channel,planned,superseded").gte("happened_on",from).lte("happened_on",to).limit(5000),
    sb.from("v_person_birthdays").select("bday_person,bmonth,bday")]);
  for(const r of [q,dr,cn,bd])if(r.error)throw r.error;
  const sets={walk:new Set(),ride:new Set(),run:new Set(),med:new Set(),stretch:new Set(),bal:new Set(),lq:new Set()},map={Walk:"walk",Ride:"ride",Run:"run",Meditation:"med",Stretching:"stretch",Balance:"bal","Micro Learning":"lq",Learning:"lq"};let medmins=0;
  q.data.forEach(r=>{sets[map[r.tracker]].add(mmdd(r.date));if(r.tracker==="Meditation")medmins+=+r.minutes||0;});
  window.D={walk:[...sets.walk].join(" "),ride:[...sets.ride].join(" "),run:[...sets.run].join(" "),med:[...sets.med].join(" "),medmins,stretch:[...sets.stretch].join(" "),bal:[...sets.bal].join(" "),lq:[...sets.lq].join(" ")};
  window.DRK={};dr.data.forEach(r=>{DRK[r.day]={n:r.drinks==null?null:+r.drinks,why:r.why||""};});window.acDrank=r=>!!r&&(r.n==null||r.n>0);window.DRINK={};Object.keys(DRK).forEach(d=>{if(d.slice(0,4)==String(YEAR)&&acDrank(DRK[d]))DRINK[mmdd(d)]=DRK[d].n==null?"?":DRK[d].n;});
  const dn=await sb.from("drink_notes").select("day,note,approx_day").limit(5000);if(dn.error)throw dn.error;window.DNOTE={};dn.data.forEach(r=>{(DNOTE[r.day]=DNOTE[r.day]||[]).push(r.note+(r.approx_day?" (date approximate)":""));});
  window.SOC=cn.data.filter(r=>!r.planned&&!r.superseded).map(r=>[mmdd(r.happened_on),r.person,(r.social_group||"").replace("no group yet",""),r.channel||""]).sort((a,b)=>a[0]<b[0]?-1:1);
  const seen=new Set();window.BD=bd.data.filter(r=>r.bmonth&&r.bday&&!seen.has(r.bday_person)&&seen.add(r.bday_person)).map(r=>[String(r.bmonth).padStart(2,"0")+String(r.bday).padStart(2,"0"),r.bday_person]).sort((a,b)=>a[0]<b[0]?-1:1);
  const [cu,tr,sl,ph,en,mv,gb]=await Promise.all([
    sb.from("v_cue_card_use").select("day,card").gte("day",from).lte("day",to).limit(5000),
    sb.from("tripit_trips").select("name,location,start_day,end_day").gte("end_day",from).lte("start_day",to).limit(500),
    sb.from("safari_log").select("kind,place,town,happened_on").gte("happened_on",from).lte("happened_on",to).limit(1000),
    sb.from("photo_shots").select("day,path").eq("series","wiwut").gte("day",from).lte("day",to).limit(1000),
    sb.from("energy_notes").select("day,text").is("deleted_at",null).gte("day",from).lte("day",to).limit(2000),
    sb.from("movies").select("title,kind,watched_on").gte("watched_on",from).lte("watched_on",to).limit(1000),
    sb.from("giving_back").select("day,end_day,label,kind,note").gte("day",from).lte("day",to).limit(1000)]);
  const ar=await sb.from("cal_archive").select("cat,day,end_day,layer,label").order("day").limit(20000);if(ar.error)throw ar.error;window.ARCH=ar.data;
  const hl=await sb.from("health_log").select("day,end_day,kind,label").order("day").limit(5000);if(hl.error)throw hl.error;window.HL=hl.data;
  const ll=await sb.from("learning_log").select("happened_on,what,minutes,kind").gte("happened_on",from).lte("happened_on",to).limit(2000);if(ll.error)throw ll.error;
  for(const r of [cu,tr,sl,ph,en,mv,gb])if(r.error)throw r.error;
  window.X={cue:cu.data.map(r=>[mmdd(r.day),r.card]),
    trips:tr.data.map(r=>({name:r.name||"",loc:r.location||"",from:r.start_day<from?"0101":mmdd(r.start_day),to:r.end_day>to?"1231":mmdd(r.end_day)})),
    safari:sl.data.map(r=>[mmdd(r.happened_on),r.place||r.town||"Safari",r.kind||""]),
    woke:ph.data.map(r=>[mmdd(r.day),r.path]),
    energy:en.data.map(r=>[mmdd(r.day),r.text||""]),
    give:gb.data.map(r=>({k:mmdd(r.day),e:r.end_day?mmdd(r.end_day):"",l:r.label||"",kind:r.kind||"give back",note:r.note||""})),
    movies:mv.data.map(r=>[mmdd(r.watched_on),r.title||"",/game/i.test(r.kind||"")?"game":/tv|show|series/i.test(r.kind||"")?"show":"mov"]),
    learn:ll.data.map(r=>[mmdd(r.happened_on),r.what||r.kind||"Learning",+r.minutes||0])};
};
/* Annual Calendar settings: one entry per Life Logging Category.
   To add or change a category, edit this file only. The template (annual-calendar.html) holds no category names.
   live:1 = wired to real records. No live flag = shown as "Not connected yet". */
/* ---------- SETTINGS FILE (one entry per Life Logging Category) ---------- */
window.ACGL=({"gcueai": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M27 5 L13 27 h9 l-2 16 16-24 h-10 z\"/></g>", "gcueah": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><circle cx=\"24\" cy=\"24\" r=\"3.4\" fill=\"currentColor\" stroke=\"none\"/><ellipse cx=\"24\" cy=\"24\" rx=\"21\" ry=\"8\"/><ellipse cx=\"24\" cy=\"24\" rx=\"21\" ry=\"8\" transform=\"rotate(60 24 24)\"/><ellipse cx=\"24\" cy=\"24\" rx=\"21\" ry=\"8\" transform=\"rotate(120 24 24)\"/></g>", "gcuepb": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z\"/><circle cx=\"12\" cy=\"13\" r=\"3.6\"/></g>", "gcuesp": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(1)\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"15\" rx=\"2\"/><path d=\"M3 15.5l4.2-4.2a2 2 0 0 1 2.8 0l3.5 3.5\"/><path d=\"M13.5 13l2-2a2 2 0 0 1 2.8 0L21 14\"/><circle cx=\"8.6\" cy=\"9\" r=\"1.3\"/></g>", "gcuetw": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M9 10 h30 a3 3 0 0 1 3 3 v15 a3 3 0 0 1 -3 3 H23 l-8 6 v-6 H9 a3 3 0 0 1 -3 -3 V13 a3 3 0 0 1 3 -3 z\"/></g>", "gcuetk": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><rect x=\"16\" y=\"8\" width=\"22\" height=\"32\" rx=\"3\"/><path d=\"M11 13 v25 a3 3 0 0 0 3 3 h17\"/><path d=\"M22 18 h10 M22 24 h10 M22 30 h6\"/></g>", "gcuefd": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><rect x=\"6\" y=\"10\" width=\"36\" height=\"28\" rx=\"3\"/><path d=\"M12 17h13v9H12z\"/><path d=\"M31 17h5M31 23h5M31 29h5M12 32h24\"/></g>", "gcuera": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><rect x=\"16\" y=\"8\" width=\"22\" height=\"32\" rx=\"3\"/><path d=\"M11 13 v25 a3 3 0 0 0 3 3 h17\"/><path d=\"M22 18 h10 M22 24 h10 M22 30 h6\"/></g>", "gcuewr": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><rect x=\"16\" y=\"8\" width=\"22\" height=\"32\" rx=\"3\"/><path d=\"M11 13 v25 a3 3 0 0 0 3 3 h17\"/><path d=\"M22 18 h10 M22 24 h10 M22 30 h6\"/></g>", "gcueom": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M24 6 a13 13 0 0 0 -8 23.3 V34 h16 v-4.7 A13 13 0 0 0 24 6z\"/><path d=\"M18 39 h12 M20 43 h8\"/></g>", "gcuecp": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><circle cx=\"24\" cy=\"24\" r=\"18\"/><path d=\"M32 16 L27 27 L16 32 L21 21 Z\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"24\" cy=\"24\" r=\"2.4\" fill=\"#fff\" stroke=\"none\"/></g>", "gcuetwt": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M6 34 L18 18 l8 10 6-7 12 13z\"/><circle cx=\"34\" cy=\"12\" r=\"4\"/><path d=\"M4 40 h40\"/></g>", "gcuebl": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M13 43 V6\"/><path d=\"M13 8 h22 l-5 7 5 7 H13z\"/><path d=\"M6 43 h20\"/></g>", "gcuerh": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><circle cx=\"24\" cy=\"24\" r=\"18\"/><path d=\"M24 6 a26 26 0 0 0 0 36 M24 6 a26 26 0 0 1 0 36 M6 24 h36\"/></g>", "gcueeh": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><path d=\"M6 34 L18 18 l8 10 6-7 12 13z\"/><circle cx=\"34\" cy=\"12\" r=\"4\"/><path d=\"M4 40 h40\"/></g>", "gcuesf": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(1)\"><circle cx=\"8.5\" cy=\"8\" r=\"3\"/><path d=\"M3 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5\"/><circle cx=\"17\" cy=\"10\" r=\"2.4\"/><path d=\"M15 20c0-2.4 1.4-4 3-4s3 1.6 3 4\"/></g>", "gcuelr": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5.5C7 4.5 9.5 4.8 12 6.5c2.5-1.7 5-2 8-1v13c-3-1-5.5-.7-8 1-2.5-1.7-5-2-8-1z\"/><path d=\"M12 6.5v13\"/></g>", "gcuecr": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(0.5)\"><circle cx=\"18\" cy=\"20\" r=\"11\"/><path d=\"M18 20 c6 -8 14 -6 12 2 c-2 7 -12 6 -10 -1\"/><path d=\"M31 33 l9 -9 4 4 -9 9 -5 1 1 -5z\"/></g>", "gcuewl": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"scale(1)\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"15\" rx=\"2\"/><path d=\"M3 15.5l4.2-4.2a2 2 0 0 1 2.8 0l3.5 3.5\"/><path d=\"M13.5 13l2-2a2 2 0 0 1 2.8 0L21 14\"/><circle cx=\"8.6\" cy=\"9\" r=\"1.3\"/></g>"});
var CATS=[
 {id:"cardio",live:1,legend:{bd:"cols",yr:"line"},name:"Cardio",section:"Physical Health",type:"Habit",g:"@heart",field:"grey",start:"0621",source:"Strava",unit:"cardio days",
  combo:{pair:["walk","ride"],g:"@combo!",c:"#2b3137",name:"Walk and bike"},
  layers:[{id:"walk",name:"Walk",g:"@walk!",c:"#8a93a1",kind:"icon"},{id:"ruck",name:"Ruck",g:"@ruck!",c:"#2f78c4",kind:"icon"},{id:"run",name:"Run",g:"@run!",c:"#e0975a",kind:"icon"},{id:"ride",name:"Bike",g:"@bike!",c:"#1e8e5a",kind:"icon"},{id:"ski",name:"Ski",g:"@ski!",c:"#2b3137",kind:"icon"},{id:"paddle",name:"Paddle",g:"@paddle!",c:"#2b3137",kind:"icon"},{id:"walkb",name:"Walk",g:"@walkb",c:"#111",kind:"icon"},{id:"runb",name:"Run",g:"@runb",c:"#111",kind:"icon"},{id:"fivek",name:"5k steps",g:"@fivek!",c:"#8a93a1",kind:"icon"},{id:"tenk",name:"10k steps",g:"@tenk!",c:"#8a93a1",kind:"icon"},{id:"bikeb",name:"Bike",g:"@bikeb",c:"#111",kind:"icon"},{id:"skib",name:"Ski",g:"@skib",c:"#111",kind:"icon"},{id:"paddleb",name:"Paddle board",g:"@paddleb",c:"#111",kind:"icon"},{id:"rest",name:"Rest day",c:"#b9b9b9",kind:"note"},{id:"note",name:"Notes",c:"#777",kind:"note"}],
  build(c){["walk","ride","run"].forEach(l=>S(D[l]).forEach(k=>add(c,k,l)));}},
 {id:"sober",live:1,legend:{bd:"tiles",yr:"stack"},name:"Sober Curious",section:"Physical Health",type:"Log",g:"@vice",field:"white",start:"0101",source:"Drinks record",unit:"dry days",big:"dry",
  views:["Year grid","List"],years:["2023","2024","2025","2026"],yearAll:true,yearStart:{"2023":"0702"},
  layers:[{id:"drinks",name:"Drinks that night",g:"drop",c:"#e02b20",kind:"number"}],
  iso:(k,y)=>(y||ACY)+"-"+k.slice(0,2)+"-"+k.slice(2),
  useYear(c,y){window.DRINK={};window.HEAT=null;
    if(y==="All"){const h={};Object.keys(DRK).forEach(d=>{if(acDrank(DRK[d])){const k=d.slice(5,7)+d.slice(8,10);(h[k]=h[k]||[]).push(d.slice(0,4));}});window.HEAT=h;return;}
    Object.keys(DRK).forEach(d=>{if(d.slice(0,4)===y&&acDrank(DRK[d]))DRINK[d.slice(5,7)+d.slice(8,10)]=DRK[d].n==null?"?":DRK[d].n;});},
  build(c){Object.keys(DRINK).forEach(k=>add(c,k,"drinks",{n:DRINK[k]}));},
  heat(c,k){const h=ACY==="All"&&window.HEAT&&HEAT[k];return h?";background:rgba(224,43,32,"+(0.15+0.85*h.length/4).toFixed(2)+")":"";},
  tip(c,k){if(ACY==="All"){const h=window.HEAT&&HEAT[k];return h?`<b>${h.length} of 4 years</b> had drinks on this date<br><small>${h.join(", ")}</small>`:"";}
    const d=c.iso(k),r=DRK[d],ns=(DNOTE[d]||[]).filter(x=>!(r&&r.why&&r.why.includes(x.replace(" (date approximate)",""))));if(!acDrank(r)&&!ns.length)return "";
    return (acDrank(r)?`<b>${r.n==null?"Drinks, amount not noted":r.n+" drink"+(r.n==1?"":"s")}</b>${r.why?"<br>"+esc(r.why):""}`:"<b>Dry</b>")+(ns.length?`<br><small>${ns.map(esc).join("<br>")}</small>`:"");},
  dot(c,k){if(ACY==="All")return false;const d=c.iso(k);return !acDrank(DRK[d])&&(DNOTE[d]||[]).length>0;},
  edit:{unit:"drinks",zero:"Dry",whyHint:"Why? (optional)",clearLabel:"Make it a dry day",chips:["Stress","Social","Celebrating","Relief","Habit","Trip","Bored"],
    icon:n=>bottle(n,2),
    get(c,k,y){const d=c.iso(k,y),r=DRK[d];return {has:!!r,n:r?(r.n||0):0,why:r?r.why:"",notes:DNOTE[d]||[]};},
    async put(c,k,y,v){const d=c.iso(k,y),ex=DRK[d];let r;
      if(!v||(v.n<=0&&!(v.why||"").trim())){if(ex){r=await sb.from("drink_log").delete().eq("day",d);if(r.error)throw r.error;}delete DRK[d];return;}
      const why=(v.why||"").trim()||null;
      if(ex)r=await sb.from("drink_log").update({drinks:v.n,why,updated_at:new Date().toISOString()}).eq("day",d);
      else r=await sb.from("drink_log").insert({day:d,drinks:v.n,why,source:"annual-calendar"});
      if(r.error)throw r.error;DRK[d]={n:v.n,why:why||""};}},
  list(c){const all=ACY==="All",lim=String(YEAR)+"-"+TODAY0.slice(0,2)+"-"+TODAY0.slice(2);
    const ds=[...new Set(Object.keys(DRK).concat(Object.keys(DNOTE)))].filter(d=>(all||d.startsWith(ACY))&&d<=lim).sort().reverse();
    const f=d=>MF[+d.slice(5,7)-1]+" "+(+d.slice(8,10))+", "+d.slice(0,4);
    return {head:["Date","Drinks","Why","Notes"],rows:ds.map(d=>{const r=DRK[d];return {y:d.slice(0,4),k:d.slice(5,7)+d.slice(8,10),
      cells:[f(d),acDrank(r)?(r.n==null?"?":r.n):'<span style="color:#1e8e5a;font-weight:500">Dry</span>',r&&r.why?esc(r.why):'<span style="color:#bbb">no reason yet</span>',(DNOTE[d]||[]).filter(x=>!(r&&r.why&&r.why.includes(x.replace(" (date approximate)","")))).map(esc).join("<br>")]};})};}},
 {id:"prev",live:1,legend:{bd:"tiles",yr:"cols"},name:"Preventative Health",section:"Physical Health",type:"Log",g:"@steth2",field:"white",cell:"#ecf6fc",start:"0101",source:"Health log",unit:"days with something logged",
  years:["2025","2026"],
  layers:[{id:"season",name:"Allergy season",c:"#f3c9cc",kind:"band"},{id:"nerve",name:"Pinched nerve",c:"#c9c9c9",kind:"thread"},{id:"asthmaspan",name:"Asthma",c:"#cfd8de",kind:"bar"},{id:"sadspan",name:"Seasonal Affective Disorder",c:"#d9ddf5",kind:"band"},
   {id:"meds",name:"Allergy meds",g:"@allergy",c:"#333",kind:"icon"},{id:"mig",name:"Migraine",g:"@mig",c:"#333",kind:"icon"},{id:"cold",name:"Cold",g:"@cold",c:"#333",kind:"icon"},{id:"dizzy",name:"Dizzy",g:"@dizzy",c:"#333",kind:"icon"},{id:"itch",name:"Itch",g:"@itch",c:"#333",kind:"icon"},{id:"asthma",name:"Asthma flare",g:"@asthma",c:"#333",kind:"icon"},{id:"sad",name:"SAD low",g:"@sad",c:"#333",kind:"icon"},
   {id:"adhdmed",name:"ADHD meds change",g:"@adhd",c:"#333",kind:"icon"},{id:"sadlamp",name:"SAD lamp",g:"@sadlamp",c:"#333",kind:"icon"},{id:"dst",name:"Clocks change",g:"@dst",c:"#333",kind:"icon"},
   {id:"doc",name:"Doctor",g:"@steth",c:"#1ea81e",box:"#1ea81e",kind:"icon"},{id:"den",name:"Dentist",g:"@tooth",c:"#1ea81e",box:"#1ea81e",kind:"icon"},{id:"eye",name:"Eye doctor",g:"@eye",c:"#1ea81e",box:"#1ea81e",kind:"icon"},{id:"adhddoc",name:"ADHD doctor",g:"@adhd",c:"#1ea81e",box:"#1ea81e",kind:"icon"},
   {id:"ther",name:"Therapist",g:"@couch",c:"#1ea81e",box:"#1ea81e",kind:"icon"},{id:"skin",name:"Skin doctor",g:"@skin",c:"#1ea81e",box:"#1ea81e",kind:"icon"},{id:"allergydoc",name:"Allergy doctor",g:"@nosedoc",c:"#1ea81e",box:"#1ea81e",kind:"icon"},
   {id:"note",name:"Notes",c:"#777",kind:"note"}],
  visits:["doc","den","eye","adhddoc","ther","skin","allergydoc"],
  build(c){const y=window.ACY&&ACY!=="All"?ACY:String(YEAR),md=d=>d.slice(5,7)+d.slice(8,10),ids=c.layers.map(l=>l.id);
   (window.HL||[]).filter(r=>r.day.slice(0,4)===y&&ids.includes(r.kind)).forEach(r=>{const k=md(r.day);if(k>TODAY)return;
    if(r.end_day){const e=r.end_day.slice(0,4)>y?"1231":md(r.end_day);c.spans.push({l:r.kind,from:k,to:e<TODAY?e:TODAY,label:r.label||""});}
    else add(c,k,r.kind,r.label?{t:r.label}:null);});}},
 {id:"med",live:1,legend:{bd:"plain",yr:"line"},name:"Meditation",section:"Emotional Health",type:"Habit",g:"@lotus",field:"grey",start:"0815",source:"Master Habit Tracker",unit:"meditations",
  layers:[{id:"med",name:"Meditation",g:"@lotus",c:"#7a7a7a",kind:"icon"}],build(c){c.mins=D.medmins;S(D.med).forEach(k=>add(c,k,"med"));}},
 {id:"stab",live:1,legend:{bd:"plain",yr:"cols"},name:"Stability",section:"Physical Health",type:"Habit",g:"@stab",field:"grey",start:"0904",source:"Master Habit Tracker",unit:"stability days",
  layers:[{id:"stretch",name:"Stretching",g:"@stabg",c:"#777",kind:"icon"},{id:"bal",name:"Balance",g:"@stabg!",c:"#4a90c2",kind:"icon"},{id:"stretchg",name:"Stability exercise",g:"@stabg",c:"#777",kind:"icon"}],
  build(c){S(D.stretch).forEach(k=>add(c,k,"stretch"));S(D.bal).forEach(k=>add(c,k,"bal"));}},
 {id:"learn",live:1,legend:{bd:"plain",yr:"cols"},name:"Learning",section:"Mental Fitness",type:"Log",g:"@learn",field:"white",start:"0810",source:"Learning Log and Micro Learning ticks",unit:"learning days",
  layers:[{id:"lesson",name:"Learning Log",g:"@learn",c:"#9a9a9a",kind:"label"},{id:"micro",name:"Micro Learning",g:"@micro",c:"#7a7a7a",kind:"icon"},{id:"head",name:"Micro moment",g:"@learnhead",c:"#777",kind:"icon"},{id:"wheelf",name:"Micro learning, full",g:"@wheelf",c:"#555",kind:"icon"},{id:"wheelp",name:"Micro learning, part",g:"@wheelp",c:"#555",kind:"icon"},{id:"wheell",name:"Micro learning, light",g:"@wheell",c:"#888",kind:"icon"},{id:"confb",name:"Conference",c:"#8ccff6",kind:"bar"},{id:"confo",name:"Conference",c:"#fcd089",kind:"bar"}],
  build(c){const lg=new Set();X.learn.filter(m=>m[0]<=TODAY).forEach(([k,t,mi])=>{lg.add(k);add(c,k,"lesson",{t});});S(D.lq).forEach(k=>{if(!lg.has(k))add(c,k,"micro");});}},
 {id:"giveback",live:1,legend:{bd:"bars",yr:"plain"},spanDays:1,name:"Giving Back",section:"Sense of Purpose",type:"Log",g:"#🤝",field:"white",start:"0101",source:"Giving Back log: days you mentored, did community service or charity work",unit:"days given back",
  layers:[{id:"give",name:"Give back day",g:"#🤝",c:"#cf9088",kind:"icon"},{id:"mentor",name:"Mentoring",g:"#🧑‍🏫",c:"#c05f7a",kind:"icon"},{id:"svc",name:"Service trip",c:"#e9c2bc",kind:"bar"}],
  build(c){X.give.filter(r=>r.k<=TODAY).forEach(r=>{const t=r.l+(r.note&&r.note!==r.l?": "+r.note:"");if(r.e&&r.e>r.k)c.spans.push({l:"svc",from:r.k,to:r.e<TODAY?r.e:TODAY,label:r.l});else add(c,r.k,r.kind==="mentoring"?"mentor":"give",{t});});},
  tip(c,k){const m=(c.marks[k]||[]).map(x=>esc(x.t||""));const sp=spansOn(c,k).map(s=>esc(s.label||""));const a=m.concat(sp).filter(Boolean);return a.length?`<small>Giving back</small><br>${a.map(t=>"&bull; "+t).join("<br>")}`:"";},
  noteEdit:{get(c,k){const r=X.give.find(r=>r.k===k);return r?r.note:"";},
   async put(c,k,text){const day=YEAR+"-"+k.slice(0,2)+"-"+k.slice(2),sb=window.ACSB;const f=await sb.from("giving_back").select("id").eq("day",day).limit(1);if(f.error)throw f.error;
    const r=f.data&&f.data[0]?await sb.from("giving_back").update({note:text}).eq("id",f.data[0].id):await sb.from("giving_back").insert({day,label:"Give back",kind:"give back",note:text});if(r.error)throw r.error;
    const x=X.give.find(q=>q.k===k);if(x)x.note=text;else X.give.push({k,e:"",l:"Give back",kind:"give back",note:text});}}},
 {id:"focus",live:1,legend:{bd:"plain",yr:"cols"},name:"Focus",section:"Mental Fitness",type:"Habit",g:"@focus",field:"grey",start:"0101",source:"No 2026 focus log yet",unit:"focus exercises",
  layers:[{id:"focusg",name:"Focus exercise",g:"@focusg!",c:"#777",kind:"icon"}],
  build(c){}},
 {id:"cueai",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: AI Workout",section:"Mental Fitness",type:"Habit",g:"gcueai",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#2f6f6a",card:"AI Workout",
  layers:[{id:"opened",name:"AI Workout opened",g:"gcueai",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#acc5c3":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cueah",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Atomic Habits",section:"Mental Fitness",type:"Habit",g:"gcueah",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#3f8f7a",card:"Atomic Habits",
  layers:[{id:"opened",name:"Atomic Habits opened",g:"gcueah",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#b2d2ca":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuepb",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Photo Booth",section:"Mental Fitness",type:"Habit",g:"gcuepb",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#6b6b6b",card:"Photo Booth",
  layers:[{id:"opened",name:"Photo Booth opened",g:"gcuepb",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#c4c4c4":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuesp",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: SparkBoard",section:"Mental Fitness",type:"Habit",g:"gcuesp",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#9c5f7a",card:"SparkBoard",
  layers:[{id:"opened",name:"SparkBoard opened",g:"gcuesp",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#d7bfca":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuetw",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Things Worth Knowing",section:"Mental Fitness",type:"Habit",g:"gcuetw",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#7a4f9c",card:"Things Worth Knowing",
  layers:[{id:"opened",name:"Things Worth Knowing opened",g:"gcuetw",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#cab9d7":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuetk",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Takeaways",section:"Mental Fitness",type:"Habit",g:"gcuetk",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#8f5f3f",card:"Takeaways",
  layers:[{id:"opened",name:"Takeaways opened",g:"gcuetk",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#d2bfb2":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuefd",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: The Feed",section:"Mental Fitness",type:"Habit",g:"gcuefd",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#6b7f9c",card:"The Feed",
  layers:[{id:"opened",name:"The Feed opened",g:"gcuefd",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#c4ccd7":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuera",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Repeat After Me",section:"Mental Fitness",type:"Habit",g:"gcuera",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#4a6fa5",card:"Repeat After Me",
  layers:[{id:"opened",name:"Repeat After Me opened",g:"gcuera",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#b7c5db":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuewr",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Wait, Really?!",section:"Mental Fitness",type:"Habit",g:"gcuewr",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#b05a26",card:"Wait, Really?!",
  layers:[{id:"opened",name:"Wait, Really?! opened",g:"gcuewr",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#dfbda8":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cueom",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Open Mode",section:"Mental Fitness",type:"Habit",g:"gcueom",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#a35a4e",card:"Open Mode",
  layers:[{id:"opened",name:"Open Mode opened",g:"gcueom",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#dabdb8":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuecp",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Compass",section:"Mental Fitness",type:"Habit",g:"gcuecp",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#b8962f",card:"Compass",
  layers:[{id:"opened",name:"Compass opened",g:"gcuecp",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#e3d5ac":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuetwt",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: TreadWell Watch",section:"Mental Fitness",type:"Habit",g:"gcuetwt",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#1f6f54",card:"TreadWell Watch",
  layers:[{id:"opened",name:"TreadWell Watch opened",g:"gcuetwt",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#a5c5bb":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuebl",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Bucket List",section:"Mental Fitness",type:"Habit",g:"gcuebl",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#5f5aa8",card:"Bucket List",
  layers:[{id:"opened",name:"Bucket List opened",g:"gcuebl",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#bfbddc":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuerh",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Recreational Health",section:"Mental Fitness",type:"Habit",g:"gcuerh",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#e0975a",card:"Recreational Health",
  layers:[{id:"opened",name:"Recreational Health opened",g:"gcuerh",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#f3d5bd":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cueeh",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Environmental Health",section:"Mental Fitness",type:"Habit",g:"gcueeh",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#4fa08a",card:"Environmental Health",
  layers:[{id:"opened",name:"Environmental Health opened",g:"gcueeh",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#b9d9d0":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuesf",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Social Fitness",section:"Mental Fitness",type:"Habit",g:"gcuesf",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#c06a35",card:"Social Fitness",
  layers:[{id:"opened",name:"Social Fitness opened",g:"gcuesf",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#e6c3ae":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuelr",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Learning",section:"Mental Fitness",type:"Habit",g:"gcuelr",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#b8962f",card:"Learning",
  layers:[{id:"opened",name:"Learning opened",g:"gcuelr",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#e3d5ac":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuecr",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: Creativity",section:"Mental Fitness",type:"Habit",g:"gcuecr",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#6a8f3f",card:"Creativity",
  layers:[{id:"opened",name:"Creativity opened",g:"gcuecr",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#c3d2b2":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cuewl",sub:1,live:1,legend:{bd:"plain",yr:"plain"},name:"Cue Cards: The Wall",section:"Mental Fitness",type:"Habit",g:"gcuewl",field:"white",start:"0101",source:"Cue Cards visits (v_cue_card_use)",unit:"days opened",nopdf:1,acc:"#9c5f7a",card:"The Wall",
  layers:[{id:"opened",name:"The Wall opened",g:"gcuewl",c:"#4b5563",kind:"icon"}],
  heat(c,k){return marks(c,k).length?";background:#d7bfca":"";},
  build(c){const seen=new Set();X.cue.forEach(([k,card])=>{if(card===c.card&&k<=TODAY&&!seen.has(k)){seen.add(k);add(c,k,"opened");}});}},
 {id:"cue",live:1,legend:{bd:"bars",yr:"plain"},name:"Cue Cards",section:"Mental Fitness",type:"Habit",g:"sq",field:"white",start:"0810",source:"Cue Cards visits",unit:"days on the Cue Cards",crowd:"pips",nopdf:1,
  cards:{"AI Workout":"ai","Atomic Habits":"ah","Things Worth Knowing":"twk","Takeaways":"take","Wait, Really?!":"wr","Repeat After Me":"ram","Photo Booth":"pb","SparkBoard":"spark"},
  layers:[["ai","AI Workout","#2f6fb0"],["ah","Atomic Habits","#3f8f6a"],["twk","Things Worth Knowing","#8a5a2b"],["take","Takeaways","#8a5fb0"],["wr","Wait, Really?!","#c05f7a"],["ram","Repeat After Me","#4a9aa8"],["pb","Photo Booth","#6b6b6b"],["spark","SparkBoard","#ffb000"],["other","Other cards","#b9c1cb"]].map(([id,name,c])=>({id,name,g:"sq",c,kind:"icon"})),
  build(c){X.cue.forEach(([k,card])=>add(c,k,c.cards[card]||"other"));}},
 {id:"social",live:1,legend:{bd:"bars",yr:"plain"},name:"Social",section:"Social Well-Being",type:"Habit",g:"ring",field:"white",start:"0101",source:"Connections log, the same records as your Connections page",unit:"Social Activities",tall:1,filter:1,wk:1,count:"marks",
  views:["Year grid","Overdue","People","Birthdays","Social Circles","Orbit ↗","Night Sky ↗","Set rings ↗"],viewLinks:{"Overdue":"connections.html","People":"connections.html","Birthdays":"connections.html","Social Circles":"connections.html","Orbit ↗":"social-orbit.html","Night Sky ↗":"social-sky.html","Set rings ↗":"social-rings.html"},log:{label:"+ Log Social Moment",href:"connections.html"},
  layers:[["my family","My Family","#bfbdfb"],["extended family","Extended Family","#cdd4ff"],["personal friend","Personal Friend","#c5ebff"],["old greenwich","Old Greenwich","#f5e992"],["creative social","Creative Social","#eed7f0"],["work related","Work Related","#fed8b4"],["ex work","Ex Work","#c4dfc6"],["tribe","Tribe","#44c1ff"],["mom","Mom","#c9d0da"],["","No group yet","#eceff4"]].map(a=>({id:a[0],name:a[1],c:a[2],kind:"block"})).concat([{id:"bday",name:"Birthdays",g:"#🎂",c:"#e08a2b",kind:"badge"}]),
  build(c){const ids=c.layers.map(l=>l.id);SOC.forEach(r=>add(c,r[0],ids.includes(r[2])?r[2]:"",{t:r[1],ch:r[3]}));BD.forEach(b=>add(c,b[0],"bday",{t:b[1]+", birthday"}));}},
 {id:"safari",live:1,legend:{bd:"bars",yr:"plain"},spanDays:1,name:"Safaris",section:"Environmental Health",type:"Log",g:"@boat",field:"white",start:"0101",source:"TripIt trips and the Safari log",unit:"days away",
  layers:[{id:"isl",name:"Islands",c:"#97dcae",kind:"bar"},{id:"west",name:"West",c:"#fbd3a6",kind:"bar"},{id:"work",name:"Work trips",c:"#c4c4c4",kind:"bar"},{id:"trip",name:"Other trips",c:"#cdbbe0",kind:"bar"},{id:"abroad",name:"Further afield",c:"#bfe6fb",kind:"bar"},{id:"local",name:"Local safaris",g:"sq",c:"#2f6fb0",kind:"label"},{id:"nyc25",name:"NYC",c:"#d0bcdc",kind:"bar"},{id:"west25",name:"California and the West",c:"#ffd8a9",kind:"bar"},{id:"trip25",name:"Other trips",c:"#c5ebff",kind:"bar"},{id:"isl25",name:"Martha's Vineyard",c:"#96dcae",kind:"bar"},{id:"fam25",name:"Boston, family",c:"#5bc980",kind:"bar"},{id:"work25",name:"Detroit, work",c:"#b8b8b8",kind:"bar"},{id:"vol25",name:"Volunteering",c:"#e4e0a0",kind:"bar"},{id:"ferry",name:"Ferry",g:"@boat",c:"#333",kind:"icon"}],
  /* how a TripIt trip is coloured, checked in this order */
  rules:[["isl",/vineyard|edgartown|nantucket|island|antigua/i],["work",/hyundai|gillette|braun|p&g|bil summit|summit|grid|casting|shoot|edit|meeting|conference/i],["west",/, ?(CA|UT|CO|NV|AZ|OR|WA|NM)\b/],["trip",/, ?[A-Z]{2}\b/]],
  build(c){X.trips.filter(t=>t.from<=TODAY).forEach(t=>{const s=t.name+" "+t.loc,r=c.rules.find(x=>x[1].test(s));const lab=(t.loc||t.name).split(",")[0];
    c.spans.push({l:r?r[0]:"abroad",from:t.from,to:t.to<TODAY?t.to:TODAY,label:lab});});
   X.safari.filter(s=>s[0]<=TODAY).forEach(([k,place])=>add(c,k,"local",{t:place}));}},
 {id:"woke",live:1,legend:{bd:"tiles",yr:"plain"},name:"What I Woke Up To",section:"Environmental Health",type:"Log",g:"sq",field:"white",start:"0904",source:"What I Woke Up To photos",unit:"mornings photographed",
  layers:[{id:"home",name:"Home",g:"sq",c:"#8d8d8d",kind:"photo"},{id:"away",name:"Away",g:"sq",c:"#c98b4b",kind:"photo"}],
  thumb:p=>`#ccc url(https://arnjntspmrhigodlssbn.supabase.co/storage/v1/render/image/public/photobooth/${encodeURI(p)}?width=96&height=96&resize=cover) center/cover`,
  build(c){const away=new Set();CATS.find(x=>x.id==="safari").spans.filter(s=>s.l!=="local").forEach(s=>span(s.from,s.to).slice(1).forEach(k=>away.add(k)));
   const seen=new Set();X.woke.forEach(([k,p])=>{if(seen.has(k)||k>TODAY)return;seen.add(k);add(c,k,away.has(k)?"away":"home",{c:c.thumb(p)});});}},
 {id:"rec",live:1,legend:{bd:"plain",yr:"plain"},name:"Recreation",section:"Recreational Health",type:"Log",g:"@puzzle",field:"white",start:"0101",source:"Movies list",unit:"movies, shows and games",
  layers:[{id:"mov",name:"Movies",g:"@popcorn",c:"#9a9a9a",kind:"label"},{id:"show",name:"Shows",g:"@popcorn",c:"#5d8fb8",kind:"label"},{id:"game",name:"Games",g:"@cards",c:"#333",kind:"label"},{id:"eight",name:"Pool",g:"@eightball",c:"#111",kind:"icon"},{id:"hitster",name:"Hitster",g:"@hitster",c:"#111",kind:"icon"},{id:"cah",name:"Cards Against Humanity",g:"@cah",c:"#111",kind:"icon"},{id:"gam25",name:"Gaming",g:"@gamepad",c:"#9a9a9a",kind:"label"},{id:"live25",name:"Live event",g:"@live",c:"#111",kind:"icon"},{id:"helmet",name:"Inspo safari",g:"@helmet",c:"#c9a46a",kind:"icon"},{id:"rnyc",name:"NYC",c:"#d0bcdc",kind:"bar"},{id:"rtrip",name:"Trips",c:"#c5ebff",kind:"bar"},{id:"rwest",name:"CA",c:"#ffd8a9",kind:"bar"}],
  build(c){X.movies.filter(m=>m[0]<=TODAY).forEach(([k,t,l])=>add(c,k,l,{t}));}},
 {id:"purpose",live:1,legend:{bd:"bars",yr:"plain"},name:"Sense of Purpose",section:"Sense of Purpose",type:"Log",g:"@bolt",field:"white",start:"0101",source:"What gave me energy notes (Energy card plus your 2026 energy sheet)",unit:"days that gave me energy",
  layers:[{id:"energy",name:"Days that gave me energy",g:"@bolt",c:"#111",kind:"icon",sc:.85},{id:"maker",name:"Maker",c:"#eed7f0",kind:"bar"},{id:"pilot",name:"Pilots",c:"#f5ea92",kind:"bar"},{id:"oppie",name:"Op Manual / Future Casting",g:"@oppie",c:"#f3b98a",kind:"icon"},{id:"opline",name:"Op Manual work",c:"#ffd8ac",kind:"thread"},{id:"cr",name:"Creative retreat",c:"#c5ebff",kind:"bar"},{id:"cr2",name:"Creative retreat, West",c:"#ffd8a9",kind:"bar"},{id:"vol",name:"Volunteering",c:"#e5e0a1",kind:"bar"},{id:"trad",name:"Traditions",c:"#5bc980",kind:"bar"},{id:"drawing",name:"Drawing",g:"@drawing",c:"#111",kind:"icon"},{id:"photog",name:"Photography",g:"@photog",c:"#111",kind:"icon"}],
  build(c){const by={};X.energy.forEach(([k,t])=>{if(k<=TODAY)(by[k]=by[k]||[]).push(t);});c.notes=by;Object.keys(by).forEach(k=>add(c,k,"energy"));},
  tip(c,k){const n=c.notes&&c.notes[k];if(!n||!n.length||ACY!==String(YEAR))return "";return `<small>What gave me energy</small><br>${n.map(t=>"&bull; "+esc(t)).join("<br>")}`;}}
];

var INFO={
 cardio(c){const d=span(c.start,TODAY),act=d.filter(k=>hasAny(c,k)).length,L=c.layers,tot=L.reduce((a,l)=>a+cn(c,l.id),0);
  return bigs(act,"Cardio Days","tracking began "+nice(c.start).replace(/, \d{4}$/,"")+", so not yet comparable with 2025")+
   `<div><table class="itab"><tr>${L.map(l=>`<td class="ic">${gl(l.g,l.c)}</td>`).join("")}<td></td></tr><tr>${L.map(l=>`<td>${cn(c,l.id)}</td>`).join("")}<td><b>${tot}</b></td></tr><tr>${L.map(l=>`<td class="lb2">${l.name}</td>`).join("")}<td class="lb2"><i>No exercise</i> <b>${d.length-act}</b></td></tr></table></div>`+years([["2024",220],["2025",175],["2026",act]]);},
 med(c){const n=cn(c,"med");return bigs(n,"Meditations","tracking began "+nice(c.start).replace(/, \d{4}$/,""))+`<div class="yrow"><div><small>Practice Hours</small><b>${(c.mins/60).toFixed(1)}</b></div><div><small>Practice Minutes</small><b>${c.mins}</b></div></div>`+years([["2023",153],["2024",117],["2025",148],["2026",n]]);},
 sober(c){const d=span(c.start,TODAY),on=d.filter(k=>DRINK[k]!=null),tot=on.reduce((a,k)=>a+DRINK[k],0),r0=runs(d,k=>DRINK[k]==null);let mx=on[0];on.forEach(k=>{if(DRINK[k]>DRINK[mx])mx=k;});
  const dryM=MF.filter((_,m)=>!on.some(k=>+k.slice(0,2)===m+1)&&key(m,DIM[m])<=TODAY).length;const byM=Array(12).fill(0);on.forEach(k=>byM[+k.slice(0,2)-1]++);const top=byM.indexOf(Math.max(...byM));
  return stat("# of Drinks",tot,"Drinking<br>Easy total","red")+stat("Days in row",r0.b,"Longest<br>Break","grn")+stat("",(tot/on.length).toFixed(2),"Avg drinks<br>per session","",1)+stat("","&nbsp;","Most Boozey Day<br><b>"+nice(mx).replace(/, \d{4}$/,"")+"</b>","",1)+stat("",on.length,"Days drinking","red",1)+stat("",d.length-on.length,"Days not<br>drinking","grn",1)+
   `<div class="xtra"><div class="cap2">Extra context</div><b>${dryM}</b> fully dry months so far.<br>Most drinking nights: <b>${MF[top]}</b> (${byM[top]}).<br>Against 2025 (90 drinks on 33 days): <b>${Math.round((1-tot/90)*100)}% fewer drinks</b> and <b>${33-on.length} fewer drinking days</b>, with a month still to go.<br>On average <b>1 drinking night every ${Math.round(d.length/on.length)} days</b>.</div>`;},
 prev(c){return vt("Days",lrow(c,["mig","cold","meds","nerve"]))+vt("Visits",lrow(c,["doc","den","ther"],1))+vt("Key",[["",`<i style="background:#f3c9cc"></i>`,"Allergy Season"]]);},
 safari(c){const by={};let tot=0;c.spans.filter(s=>s.l!=="nyc").forEach(s=>{const n=Math.max(1,span(s.from,s.to).length-1);by[s.label]=(by[s.label]||0)+n;tot+=n;});const rows=Object.keys(by).map(k=>[by[k],"",k]);rows.push([`<b>${tot}</b>`,"","<b>Total</b>"]);
  return `<div><div class="cap2">Locations</div><table class="vtab">${c.layers.map(l=>`<tr><td class="g"><i style="background:${l.c}"></i></td><td>${l.name}</td></tr>`).join("")}</table></div>`+vt("Nights Away",rows)+vt("Day Trips",[[c.spans.filter(s=>s.l==="nyc").length,"","NYC, day trips"]])+vt("Modes of Transport",[[c.spans.filter(s=>s.ends).length,gl("@boat"),"Ferry"]])+`<div class="plist"><h5>Still to connect</h5><div>City Walks</div><div>Beach Walks</div><div>Mountain Walks</div><div>Flights, bike, paddle</div></div>`;},
 rec(c){const seen=[];Object.keys(c.marks).sort().forEach(k=>c.marks[k].forEach(m=>{if(m.l==="mov"&&!seen.includes(m.t))seen.push(m.t);}));
  return vt("Counts",lrow(c,["game","mov","gaming","live"]).concat([[c.spans.length,`<i style="background:#cdbbe0"></i>`,"Safaris"],[0,"","Museums"]]))+`<div class="plist"><h5>Watched</h5>${seen.map(t=>`<div>${t}</div>`).join("")}</div><div class="plist"><h5>Games</h5><div>Still to connect</div><h5 style="margin-top:10px">Card Games</h5><div>Still to connect</div></div>`;},
 purpose(c){return `<div><div class="cap2">Photos</div><div class="phs"><span>your photo</span><span>your photo</span><span>your photo</span><span>your photo</span></div></div>`+vt("Counts",lrow(c,["maker","pilot","retreat","energy","photo"]))+`<div class="plist"><h5>Places</h5><div>Still to connect</div><h5 style="margin-top:10px">Activities</h5><div>Still to connect</div><h5 style="margin-top:10px">Documenting</h5><div>Still to connect</div></div>`;},
 woke(c){return vt("Mornings",lrow(c,["home","away"]));},
 social(c){const d=span(c.start,TODAY),nm=[];d.forEach(k=>marks(c,k).forEach(m=>{if(LY(c,m.l).kind==="block")nm.push(m.t);}));const L=c.layers.filter(l=>l.kind==="block"&&cn(c,l.id));
  return vt("By group",L.map(l=>{let n=0;d.forEach(k=>(c.marks[k]||[]).forEach(m=>{if(m.l===l.id)n++;}));return [n,`<i style="background:${l.c}"></i>`,l.name];}))+bigs(nm.length,"Social Activities")+`<div class="xtra"><div class="cap2">Also in 2026</div><b>${new Set(nm).size}</b> different people or events<br><b>${d.filter(k=>hasAny(c,k)).length}</b> days of the year with something on<br><b>${BD.length}</b> birthdays on the calendar</div>`;}};

var XT={
 cardio(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const t=by.indexOf(Math.max(...by)),L=c.layers.map(l=>[l.name,cn(c,l.id)]).sort((a,b)=>b[1]-a[1])[0];
  return [`Longest run: <b>${r.b} days</b> in a row`,`Busiest month: <b>${MF[t]}</b> (${by[t]} days)`,`Most used: <b>${L[0]}</b> (${L[1]})`,`<b>${Math.round(on.length/d.length*100)}%</b> of days since tracking began`];},
 med(c){const n=cn(c,"med"),d=span(c.start,TODAY),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);d.filter(k=>hasAny(c,k)).forEach(k=>by[+k.slice(0,2)-1]++);const t=by.indexOf(Math.max(...by));
  return [`Longest run: <b>${r.b} days</b> in a row`,`Busiest month: <b>${MF[t]}</b> (${by[t]})`,`Average sit: <b>${Math.round(c.mins/n)} min</b>`,`Against 2025 (148): <b>${n-148>0?"+":""}${n-148}</b> so far`];},
 prev(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const t=by.indexOf(Math.max(...by)),v=["doc","den","ther"].reduce((a,i)=>a+cn(c,i),0);
  return [`<b>${on.length}</b> days with something logged`,`<b>${v}</b> visits in all`,`Busiest month: <b>${MF[t]}</b> (${by[t]})`,`<i>Sample marks until your health notes are connected</i>`];},
 safari(c){const L=c.spans.filter(s=>s.l!=="nyc").map(s=>[s.label,span(s.from,s.to).length]).sort((a,b)=>b[1]-a[1]),n=new Set(c.spans.map(s=>s.label)).size;
  return [`<b>${n}</b> different places`,L[0]?`Longest stay: <b>${L[0][0]}</b> (${L[0][1]} days)`:"",`<b>${c.spans.length}</b> trips on the grid`,`<i>Sample trips until TripIt is connected</i>`].filter(Boolean);},
 rec(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const t=by.indexOf(Math.max(...by)),L=c.layers.map(l=>[l.name,cn(c,l.id)]).sort((a,b)=>b[1]-a[1])[0];
  return [`<b>${on.length}</b> days of play`,`Busiest month: <b>${MF[t]}</b> (${by[t]})`,L?`Most common: <b>${L[0]}</b> (${L[1]})`:"",`<i>Sample marks until Movies and Social log are connected</i>`].filter(Boolean);},
 purpose(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const t=by.indexOf(Math.max(...by));
  return [`<b>${on.length}</b> days that gave me energy`,`Longest run: <b>${r.b} days</b>`,`Busiest month: <b>${MF[t]}</b> (${by[t]})`,`<i>Sample marks until the Energy card is connected</i>`];},
 woke(c){const h=cn(c,"home"),a=cn(c,"away"),t=h+a||1;
  return [`<b>${Math.round(h/t*100)}%</b> of mornings at home, <b>${Math.round(a/t*100)}%</b> away`,`<b>${a}</b> mornings away so far`,`<i>Sample marks until Apple Photos is connected</i>`];}};

/* Legend data for each live category: column 1 (big), column 2 (items, tail), column 3 (yrs, only years tracked), column 4 (xt, six lines).
   Past years are the numbers printed on the 2023 to 2025 PDF pages until the import lands. */

/* v2.2 past years from the Keynote pages (cal_archive). Page facts are what the page itself prints. */
var ARCHCFG={
 cardio:{only:["walkb","runb","fivek","tenk","bikeb","skib","paddleb","rest","note"],map:{walkb:"walk",runb:"run",bikeb:"ride",skib:"ski",paddleb:"paddle"},years:["2024","2025"],start:{"2024":"0101","2025":"0101"},facts:{}},
 stab:{only:["stretchg"],map:{stretch:"stretchg"},years:["2024","2025"],start:{"2024":"0101","2025":"0101"},facts:{}},
 learn:{only:["head","wheelf","wheelp","wheell","confb","confo"],field:{"2024":"grey","2025":"grey"},years:["2024","2025"],start:{"2024":"1025","2025":"0101"},facts:{}},
 safari:{only:["nyc25","west25","trip25","isl25","fam25","work25","vol25","ferry"],years:["2025"],start:{"2025":"0101"},facts:{"2025":{stated:104,useStated:1,what:"nights away"}}},
 rec:{only:["eight","hitster","cah","gam25","live25","helmet","rnyc","rtrip","rwest"],map:{play:"game",nyc25:"rnyc",trip25:"rtrip",west25:"rwest"},noBars:1,years:["2025"],start:{"2025":"0101"},facts:{}},
 purpose:{only:["maker","pilot","oppie","opline","cr","cr2","vol","trad","drawing","photog"],map:{energy25:"energy"},years:["2025"],start:{"2025":"0101"},facts:{"2025":{stated:21,useStated:1,what:"days that gave you energy",layerN:{photog:15}}}},
 focus:{years:["2025"],start:{"2025":"0101"},facts:{"2025":{stated:49,hours:1.2,mins:72}}},
 med:{years:["2023","2024","2025"],start:{"2023":"0701","2024":"0101","2025":"0101"},facts:{"2025":{stated:148,hours:19.5,mins:1170},"2024":{stated:117,hours:19.5,mins:1170},"2023":{stated:153,hours:25.5,mins:1530,useStated:1}}}
};
(function(){CATS.forEach(c=>{const A=ARCHCFG[c.id];if(!A)return;const b0=c.build,cy=String(YEAR);
  c.years=A.years.concat([cy]);c.yearStart=Object.assign({},A.start);c.archFacts=A.facts;c.arch=1;
  c.allLayers=c.allLayers||c.layers.slice();c.layers=c.allLayers.filter(l=>!(A.only||[]).includes(l.id));
  if(c.field0==null)c.field0=c.field;c.build=function(c){const y=window.ACY&&ACY!=="All"?ACY:cy;c.field=(A.field||{})[y]||c.field0;c.layers=y===cy?c.allLayers.filter(l=>!(A.only||[]).includes(l.id)):c.allLayers.slice();if(y===cy){b0(c);c._live=new Set(Object.keys(c.marks).filter(k=>c.marks[k]&&c.marks[k].length)).size;return;}
   const M=A.map||{},used=new Set();c._sd=new Set();(window.ARCH||[]).filter(r=>r.cat===c.id&&r.day.slice(0,4)===y).forEach(r=>{const k=r.day.slice(5,7)+r.day.slice(8,10),L=M[r.layer]||r.layer;used.add(L);
    if(r.end_day){const k2=r.end_day.slice(5,7)+r.end_day.slice(8,10);c.spans.push({l:L,from:k,to:k2,label:r.label||""});if(!A.noBars&&(c.allLayers.find(l=>l.id===L)||{}).kind!=="thread")span(k,k2).forEach(x=>c._sd.add(x));}else add(c,k,L,r.label?{t:r.label}:null);});
   c.layers=c.allLayers.filter(l=>used.has(l.id));};});})();
var LEG={
 giveback(c){const days=new Set();Object.keys(c.marks).forEach(k=>{if(c.marks[k].length&&k<=TODAY)days.add(k);});c.spans.forEach(s=>span(s.from,s.to).forEach(k=>{if(k<=TODAY)days.add(k);}));
  const g=cn(c,"give"),m=cn(c,"mentor"),t=c.spans.length;const by=Array(12).fill(0);[...days].forEach(k=>by[+k.slice(0,2)-1]++);const [tm,tn]=topOf(by);
  return {big:[days.size,"Days given back","since "+nice(c.start).replace(/, \d{4}$/,"")],items:[{i:gl("#🤝","#cf9088"),n:g,l:"Give back days",c:"#cf9088",cnt:1},{i:gl("#🧑‍🏫","#c05f7a"),n:m,l:"Mentoring",c:"#c05f7a",cnt:1},{i:"",n:t,l:"Service trips"}],yrs:[["2026",days.size]],xt:[days.size?`Busiest month: <b>${MF[tm]}</b> (${tn})`:"",`Service trips: <b>${t}</b>`,"Click a day to add a note"].filter(Boolean)};},
 focus(c){const n=Object.keys(c.marks).filter(k=>c.marks[k].length).length;return {big:[n,"Focus exercises","no 2026 focus log yet"],items:[{i:gl("@focusg!","#777"),n,l:"Focus exercise",c:"#777",cnt:1}],yrs:[["2025",49],["2026",n]],xt:["Nothing logged for focus in 2026 yet","Tap 2025 to see your Keynote year"]};},
 cardio(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  const wd=Array(7).fill(0);on.forEach(k=>wd[wday(k)]++);const both=on.filter(k=>{const m=marks(c,k).map(x=>x.l);return m.includes("walk")&&m.includes("ride");}).length,rb=runs(d,k=>marks(c,k).some(x=>x.l==="ride"));
  return {big:[on.length,"Cardio Days","tracking began "+nice(c.start).replace(/, \d{4}$/,"")],
   items:c.layers.map(l=>({i:gl(l.g,l.c),n:cn(c,l.id),l:l.name,c:l.c,cnt:1})),tail:[d.length-on.length,"No exercise"],
   yrs:[["2024",220],["2025",175],["2026",on.length]],
   xt:[`Longest run: <b>${r.b} days</b> in a row`,`Busiest month: <b>${MF[t]}</b> (${tn} days)`,`<b>${Math.round(on.length/d.length*100)}%</b> of days since tracking began`,`Walk and bike on the same day: <b>${both}</b> times`,`Most active weekday: <b>${WD[topOf(wd)[0]]}</b>`,`Longest bike run: <b>${rb.b} days</b> in a row`]};},
 stab(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),st=cn(c,"stretch"),ba=cn(c,"bal"),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by),last=on[on.length-1];
  return {big:[on.length,"Stability days","stretching and balance"],
   items:[{i:gl("@stabg","#777"),n:st,l:"Stretching",c:"#7a7a7a",cnt:1},{i:gl("@stabg!","#4a90c2"),n:ba,l:"Balance",c:"#7a7a7a",cnt:1}],
   yrs:[["2024",91],["2025",46],["2026",on.length]],
   xt:[`Against 2025 (46): <b>${on.length>=46?(on.length-46)+" ahead":(46-on.length)+" behind"}</b>`,on.length?`Busiest month: <b>${MF[t]}</b> (${tn} day${tn==1?"":"s"})`:`<b>Nothing logged</b> yet this year`,`Longest run: <b>${r.b} day${r.b==1?"":"s"}</b> in a row`,last?`Last one: <b>${nice(last).replace(/, \d{4}$/,"")}</b>`:"",`Logged in the Master Habit Tracker`].filter(Boolean)};},
 learn(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),ls=cn(c,"lesson"),mi=cn(c,"micro"),mins=X.learn.reduce((a,m)=>a+m[2],0),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by),last=X.learn[X.learn.length-1];
  return {big:[on.length,"Learning days","Learning Log and Micro Learning"],
   items:[{i:gl("@learn","#9a9a9a"),n:ls,l:"Learning Log",c:"#9a9a9a",cnt:1},{i:gl("@micro","#7a7a7a"),n:mi,l:"Micro Learning",c:"#7a7a7a",cnt:1},{i:"",n:mins,l:"Minutes logged"}],
   yrs:[["2025",91],["2026",on.length]],
   xt:[`Against 2025 (91 micro moments): <b>${on.length>=91?(on.length-91)+" ahead":(91-on.length)+" behind"}</b>`,on.length?`Busiest month: <b>${MF[t]}</b> (${tn} day${tn==1?"":"s"})`:`<b>Nothing logged</b> yet this year`,last?`Latest: <b>${String(last[1]).replace(/[<>&]/g,"").slice(0,40)}</b>`:"",`A day counts once, even with both a log and a tick`].filter(Boolean)};},
 prev(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),V=c.visits,cnt=id=>id==="season"||id==="nerve"||/span$/.test(id)?c.spans.filter(s=>s.l===id).reduce((a,s)=>a+span(s.from,s.to).length,0):cn(c,id);
  const vis=V.reduce((a,id)=>a+cn(c,id),0),sym=c.layers.filter(l=>l.kind==="icon"&&!V.includes(l.id)&&!["dst","adhdmed","sadlamp"].includes(l.id));
  const Y={};(window.HL||[]).forEach(r=>{if(!r.end_day&&r.kind!=="note"&&r.kind!=="dst"){const y=r.day.slice(0,4);(Y[y]=Y[y]||new Set()).add(r.day)}});
  const items=sym.map(l=>({i:gl(l.g,l.c),n:cn(c,l.id),l:l.name,c:l.c,cnt:1})).filter(x=>x.n).concat(c.layers.filter(l=>V.includes(l.id)).map(l=>({i:gl(l.g,l.c),n:cn(c,l.id),l:l.name,c:l.c,cnt:1})).filter(x=>x.n));
  const y=ACY,YS=c.years.map(k=>[k,Y[k]?Y[k].size:0]),dd=[...(Y[y]||[])].map(x=>x.slice(5,7)+x.slice(8,10)).filter(k=>k<=TODAY),by=Array(12).fill(0);dd.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  if(!dd.length&&!c.spans.length)return {big:[0,"Days logged","nothing logged for "+y+" yet"],items:[{i:gl("@steth","#1ea81e"),n:0,l:"Visits",c:"#1ea81e",cnt:1}],yrs:YS,xt:[`<b>${y} is ready</b> for your health notes`,`Symptoms, meds and visits each get their own icon`,`Visits show with a green box`,`Seasons and longer spells show as bands`]};
  return {big:[dd.length,"Days logged","symptoms, meds and visits"],items,
   yrs:YS,
   xt:[`Visits: <b>${vis}</b> (green boxes)`,cnt("season")?`Allergy season: <b>${cnt("season")} days</b>`:"",cnt("nerve")?`Pinched nerve: <b>${cnt("nerve")} days</b>`:"",cnt("asthmaspan")?`Asthma spell: <b>${cnt("asthmaspan")} days</b>`:"",dd.length?`Busiest month: <b>${MF[t]}</b> (${tn} days)`:"",`Allergy meds days: <b>${cn(c,"meds")}</b>`].filter(Boolean).slice(0,6)};},
 med(c){const n=cn(c,"med"),d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  const wd=Array(7).fill(0);on.forEach(k=>wd[wday(k)]++);const l30=d.slice(-30).filter(k=>hasAny(c,k)).length,L=c.layers[0];
  return {big:[n,"Meditations","tracking began "+nice(c.start).replace(/, \d{4}$/,"")],
   items:[{i:gl(L.g,L.c),n,l:"Sits",c:L.c||"#555",cnt:1},{i:"",n:(c.mins/60).toFixed(1),l:"Hours"},{i:"",n:c.mins,l:"Minutes"},{i:"",n:Math.round(c.mins/(n||1)),l:"Avg min"}],
   yrs:[["2023",153],["2024",117],["2025",148],["2026",n]],
   xt:[`Longest run: <b>${r.b} days</b> in a row`,`Busiest month: <b>${MF[t]}</b> (${tn})`,`Average sit: <b>${Math.round(c.mins/(n||1))} min</b>`,`Against 2025 (148): <b>${n>=148?(n-148)+" ahead":(148-n)+" behind"}</b> so far`,`Most common day: <b>${WD[topOf(wd)[0]]}</b>`,`Last 30 days: <b>${l30}</b> of 30`]};},
 sober(c){const all=ACY==="All",d=span(c.start,TODAY),on=d.filter(k=>DRINK[k]!=null),tot=+on.reduce((a,k)=>a+(+DRINK[k]||0),0).toFixed(1),r0=runs(d,k=>DRINK[k]==null);let mx=on[0];on.forEach(k=>{if((+DRINK[k]||0)>(+DRINK[mx]||0))mx=k;});
  const Y={};Object.keys(DRK).forEach(x=>{const y=x.slice(0,4);Y[y]=Y[y]||{n:0,t:0};if(acDrank(DRK[x])){Y[y].n++;Y[y].t+=DRK[x].n||0;}});const cy=String(YEAR),yc=Y[cy]||{n:0,t:0};
  const nights=Object.keys(DRK).filter(x=>acDrank(DRK[x])).sort(),glasses=+nights.reduce((a,x)=>a+(DRK[x].n||0),0).toFixed(1),lastD=nights[nights.length-1];
  const ti=cy+"-"+TODAY0.slice(0,2)+"-"+TODAY0.slice(2),dd=(a,b)=>Math.round((Date.UTC(+b.slice(0,4),+b.slice(5,7)-1,+b.slice(8,10))-Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8,10)))/864e5);
  const dry=lastD?(lastD===ti?0:dd(lastD,ti)):0,fd=x=>MF[+x.slice(5,7)-1]+" "+(+x.slice(8,10))+", "+x.slice(0,4);
  const B=`<svg width="14" height="22" viewBox="0 0 14 24"><path d="M5 0h4v6c3 1 5 3 5 6v12H0V12c0-3 2-5 5-6z" fill="#111"/></svg>`,yrs=Object.keys(Y).sort().map(y=>[y,+Y[y].t.toFixed(1)]);
  const live=[`Dry days in a row: <b>${dry}</b>${lastD?` (last drink ${fd(lastD)})`:""}`,`Nights in ${cy}: <b>${yc.n}</b> (${+yc.t.toFixed(1)} drinks)`,`Nights on record: <b>${nights.length}</b> since Jul 2, 2023`];
  if(all){const H=window.HEAT||{},hk=Object.keys(H),hm=hk.filter(k=>H[k].length>1).length;let top=hk[0];hk.forEach(k=>{if(H[k].length>H[top].length)top=k;});const bm=Array(12).fill(0);hk.forEach(k=>bm[+k.slice(0,2)-1]+=H[k].length);const [t,tn]=topOf(bm);
    return {big:[nights.length,"Days drinking",glasses+" drinks total, since Jul 2, 2023"],
     items:[{i:B,n:nights.length,l:"Nights drinking",c:"#111",cnt:1},{i:"",n:hk.length,l:"Dates ever"},{i:"",n:hm,l:"Dates in 2+ years"},{i:"",n:nights.length?(glasses/nights.length).toFixed(1):0,l:"Avg per night"}],
     yrs,xt:live.concat([`Most repeated date: <b>${top?nice(top):"none"}</b>${top?` (${H[top].length} years)`:""}`,`Busiest month across years: <b>${MF[t]}</b>`,`Darker red = more years drinking that date`])};}
  const byM=Array(12).fill(0);on.forEach(k=>byM[+k.slice(0,2)-1]++);const [t,tn]=topOf(byM),wd=Array(7).fill(0);on.forEach(k=>wd[wday(k)]++);
  return {big:[on.length,"Days drinking",tot+" drinks total"+(c.start!=="0101"?", from "+nice(c.start).replace(/, \d{4}$/,""):"")],
   items:[{i:B,n:on.length,l:"Days drinking",c:"#111",cnt:1},{i:"",n:d.length-on.length,l:"Days not"},{i:"",n:r0.b,l:"Longest break"},{i:"",n:on.length?(tot/on.length).toFixed(1):0,l:"Avg per night"},{i:"",n:mx?nice(mx).replace(/, \d{4}$/,""):"none",l:"Most boozey"}],
   yrs,xt:live.concat([`Longest break this year: <b>${r0.b} days</b>`,on.length?`Busiest month: <b>${MF[t]}</b> (${tn} nights)`:`<b>No drinking nights</b> this year`,on.length?`Most common night: <b>${WD[topOf(wd)[0]]}</b>`:""]).filter(Boolean)};},
 social(c){const d=span(c.start,TODAY),all=[];d.forEach(k=>(c.marks[k]||[]).forEach(m=>{if(LY(c,m.l).kind==="block")all.push([k,m]);}));
  const G=c.layers.filter(l=>l.kind==="block").map(l=>({l,n:all.filter(x=>x[0]&&x[1].l===l.id).length})).filter(g=>g.n);
  const byM=Array(12).fill(0);all.forEach(x=>byM[+x[0].slice(0,2)-1]++);const mm=Math.max(...byM),tops=byM.map((v,i)=>v===mm?MF[i]:null).filter(Boolean);
  const ch={};all.forEach(x=>{const k=x[1].ch||"other";ch[k]=(ch[k]||0)+1;});const ppl={};all.forEach(x=>{ppl[x[1].t]=(ppl[x[1].t]||0)+1;});const pp=Object.entries(ppl).sort((a,b)=>b[1]-a[1])[0];
  const wd=Array(7).fill(0);all.forEach(x=>wd[wday(x[0])]++);const bg=G.slice().sort((a,b)=>b.n-a.n)[0];
  return {big:[all.length,"Social Activities",new Set(all.map(x=>x[1].t)).size+" different people"],
   items:G.map(g=>({i:`<span class="lgsw" style="background:${g.l.c}"></span>`,n:g.n,l:g.l.name,c:g.l.c,cnt:1})),tail:[BD.length,"🎂 Birthdays"],
   yrs:[["2026",all.length]],
   xt:[`<b>${d.filter(k=>hasAny(c,k)).length} days</b> of the year with something on`,bg?`Busiest group: <b>${bg.l.name}</b> (${bg.n})`:"",`Busiest month${tops.length>1?"s":""}: <b>${tops.join(" and ")}</b> (${mm}${tops.length>1?" each":""})`,Object.entries(ch).sort((a,b)=>b[1]-a[1]).map(e=>`${e[0]} <b>${e[1]}</b>`).join(", ").replace(/^./,s=>s.toUpperCase()),pp?`Most seen: <b>${pp[0]}</b> (${pp[1]})`:"",`Most social day: <b>${WD[topOf(wd)[0]]}</b>`].filter(Boolean)};}};

Object.assign(LEG,{
 rec(c){const d=span(c.start,TODAY),all=[];d.forEach(k=>(c.marks[k]||[]).forEach(m=>all.push([k,m])));const mv=all.filter(x=>x[1].l==="mov").length,sh=all.filter(x=>x[1].l==="show").length,gm=all.filter(x=>x[1].l==="game").length,by=Array(12).fill(0);all.forEach(x=>by[+x[0].slice(0,2)-1]++);const [t,tn]=topOf(by);
  const wd=Array(7).fill(0);all.forEach(x=>wd[wday(x[0])]++);const last=all[all.length-1],dbl=Object.keys(c.marks).filter(k=>c.marks[k].length>1).length,esc=s=>String(s).replace(/[<>&]/g,"");
  return {big:[all.length,gm?"Watched and played":"Watched",gm?"movies, shows and games":"movies and shows"],
   items:[{i:gl("@popcorn","#9a9a9a"),n:mv,l:"Movies",c:"#9a9a9a",cnt:1},{i:gl("@popcorn","#5d8fb8"),n:sh,l:"Shows",c:"#5d8fb8",cnt:1},{i:gl("@cards","#333"),n:gm,l:"Games",c:"#333",cnt:1}],
   yrs:[["2026",all.length]],
   xt:[`Busiest month: <b>${MF[t]}</b> (${tn})`,`Most common night: <b>${WD[topOf(wd)[0]]}</b>`,`Double bills: <b>${dbl}</b> night${dbl==1?"":"s"} with two`,last?`Latest: <b>${esc(last[1].t)}</b> (${nice(last[0]).replace(/, \d{4}$/,"")})`:"",`One every <b>${Math.round(d.length/(all.length||1))} days</b> on average`,(gm?`Games played: <b>${gm}</b>`:`Games: <b>none logged yet</b>, add them on the Movies board`)].filter(Boolean)};},
 cue(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  const per=on.map(k=>marks(c,k).length),tot=per.reduce((a,b)=>a+b,0),L=c.layers.map(l=>[l,cn(c,l.id)]),top=L.slice().sort((a,b)=>b[1]-a[1])[0],l7=d.slice(-7).filter(k=>hasAny(c,k)).length;
  return {big:[on.length,"Days on the Cue Cards","since "+nice(c.start).replace(/, \d{4}$/,"")],
   items:L.filter(x=>x[1]).map(([l,n])=>({i:`<span class="lgsw" style="background:${l.c}"></span>`,n,l:l.name,c:l.c,cnt:1})),
   yrs:[["2026",on.length]],
   xt:[`Longest run: <b>${r.b} days</b> in a row`,`Busiest month: <b>${MF[t]}</b> (${tn} days)`,`Most used: <b>${top[0].name}</b> (${top[1]})`,`<b>${(tot/(on.length||1)).toFixed(1)}</b> cards a day on average`,`<b>${Math.round(on.length/d.length*100)}%</b> of days since you started`,`Last 7 days: <b>${l7}</b> of 7`]};},
 safari(c){const trips=c.spans.filter(s=>s.l!=="local"),away=new Set();trips.forEach(s=>span(s.from,s.to).forEach(k=>away.add(k)));
  const per=l=>{const s=new Set();trips.filter(x=>x.l===l).forEach(x=>span(x.from,x.to).forEach(k=>s.add(k)));return s.size;};
  const lng=trips.map(s=>[s.label,span(s.from,s.to).length]).sort((a,b)=>b[1]-a[1])[0];const pl={};trips.forEach(s=>pl[s.label]=(pl[s.label]||0)+1);const tp=Object.entries(pl).sort((a,b)=>b[1]-a[1])[0];
  const by=Array(12).fill(0);away.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);const loc=cn(c,"local");
  return {big:[away.size,"Days away",trips.length+" trips"],
   items:c.layers.filter(l=>l.kind==="bar").map(l=>({i:`<span class="lgsw" style="background:${l.c}"></span>`,n:per(l.id),l:l.name,c:l.c,cnt:1})).filter(x=>x.n),tail:[loc,"Local safaris"],
   yrs:[["2026",away.size]],
   xt:[`<b>${trips.length} trips</b> to <b>${Object.keys(pl).length}</b> places`,lng?`Longest trip: <b>${lng[0]}</b> (${lng[1]} days)`:"",tp?`Most visited: <b>${tp[0]}</b> (${tp[1]} trips)`:"",`Most time away: <b>${MF[t]}</b> (${tn} days)`,`<b>${loc}</b> local safaris logged`,`<b>${Math.round(away.size/span("0101",TODAY).length*100)}%</b> of the year away from home`].filter(Boolean)};},
 woke(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),h=cn(c,"home"),a=cn(c,"away"),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by),last=on[on.length-1];
  return {big:[on.length,"Mornings photographed","since "+nice(c.start).replace(/, \d{4}$/,"")],
   items:[{i:`<span class="lgsw" style="background:#8d8d8d"></span>`,n:h,l:"Home",c:"#8d8d8d",cnt:1},{i:`<span class="lgsw" style="background:#c98b4b"></span>`,n:a,l:"Away",c:"#c98b4b",cnt:1},{i:"",n:d.length-on.length,l:"Missed"}],
   yrs:[["2026",on.length]],
   xt:[`<b>${Math.round(on.length/d.length*100)}%</b> of mornings since you started`,`Longest run: <b>${r.b} mornings</b> in a row`,`Most photos: <b>${MF[t]}</b> (${tn})`,`Away from home: <b>${a}</b> mornings`,last?`Latest: <b>${nice(last).replace(/, \d{4}$/,"")}</b>`:"",`Home or away comes from your Safaris trips`].filter(Boolean)};},
 purpose(c){const d=span(c.start,TODAY),on=d.filter(k=>hasAny(c,k)),r=runs(d,k=>hasAny(c,k)),N=c.notes||{},tot=Object.values(N).reduce((a,v)=>a+v.length,0),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  const most=Object.entries(N).sort((a,b)=>b[1].length-a[1].length)[0],last=on[on.length-1],esc=s=>s.replace(/[<>&]/g,"");
  return {big:[on.length,"Days that gave me energy","since "+nice(c.start).replace(/, \d{4}$/,"")],
   items:[{i:gl("@bolt","#111"),n:on.length,l:"Days",c:"#111",cnt:1},{i:"",n:tot,l:"Notes"},{i:"",n:(tot/(on.length||1)).toFixed(1),l:"Notes a day"}],
   yrs:[["2026",on.length]],
   xt:[`Busiest month: <b>${MF[t]}</b> (${tn} days)`,most?`Most in one day: <b>${most[1].length}</b> on ${nice(most[0]).replace(/, \d{4}$/,"")}`:"",`Longest run: <b>${r.b} days</b> in a row`,`<b>${Math.round(on.length/d.length*100)}%</b> of days since you started`,last?`Latest: <b>${nice(last).replace(/, \d{4}$/,"")}</b>`:"",last&&N[last]?`"${esc(N[last][0]).slice(0,42)}"`:""].filter(Boolean)};}
});

/* v2.2 legend for a past year */
function AD(r){if(!r.end_day)return [r.day];if((ARCHCFG[r.cat]||{}).noBars||r.layer==='opline')return [];const o=[],d=new Date(r.day+'T12:00:00'),e=new Date(r.end_day+'T12:00:00');for(;d<=e;d.setDate(d.getDate()+1))o.push(d.toISOString().slice(0,10));return o;}
(function(){Object.keys(ARCHCFG).forEach(id=>{const L0=LEG[id];if(!L0)return;LEG[id]=function(c){const cy=String(YEAR);if(!c.arch||ACY==="All")return L0(c);
  if(ACY===cy){const o=L0(c),AF=c.archFacts||{},NK0=new Set(c.allLayers?c.allLayers.filter(l=>l.kind==="note").map(l=>l.id):[]),Y0={};(window.ARCH||[]).forEach(r=>{if(r.cat===c.id&&!NK0.has(r.layer)){const k=r.day.slice(0,4);AD(r).forEach(x=>(Y0[k]=Y0[k]||new Set()).add(x))}});
   const cur=(o.yrs||[]).find(x=>x[0]===cy);o.yrs=c.years.map(k=>[k,k===cy?(cur?cur[1]:(c._live||0)):(AF[k]&&AF[k].useStated?AF[k].stated:(Y0[k]?Y0[k].size:0))]);return o;}
  const y=ACY,F=(c.archFacts||{})[y]||{},NK=new Set(c.layers.filter(l=>l.kind==="note").map(l=>l.id)),has=k=>(c._sd&&c._sd.has(k))||(c.marks[k]||[]).some(m=>!NK.has(m.l)),d=span(c.start,TODAY),on=d.filter(has),n=on.length,r=runs(d,has),by=Array(12).fill(0);on.forEach(k=>by[+k.slice(0,2)-1]++);const [t,tn]=topOf(by);
  const wd=Array(7).fill(0);on.forEach(k=>wd[wday(k)]++);
  const items=c.layers.filter(l=>l.kind!=="note"&&l.kind!=="thread").map(l=>({id:l.id,i:l.g?gl(l.g,l.c):"",n:cn(c,l.id),l:l.name,c:l.c||"#555",cnt:1})).filter(x=>x.n||c.layers.length===1);
  if(F.layerN)items.forEach(x=>{if(F.layerN[x.id]!=null){x.n=F.layerN[x.id];x.l+=" (from your page)";}});if(F.useStated)items.forEach(x=>{if(x.cnt&&c.layers.length===1)x.n=F.stated});if(F.mins){items.push({i:"",n:F.hours,l:"Hours"},{i:"",n:F.mins,l:"Minutes"},{i:"",n:Math.round(F.mins/((F.useStated?F.stated:n)||1)),l:"Avg min"});}
  const Y={};(window.ARCH||[]).forEach(r=>{if(r.cat===c.id&&!NK.has(r.layer)){const k=r.day.slice(0,4);AD(r).forEach(x=>(Y[k]=Y[k]||new Set()).add(x))}});
  const AF=c.archFacts||{},yrs=c.years.map(k=>[k,k===cy?(c._live||0):(AF[k]&&AF[k].useStated?AF[k].stated:(Y[k]?Y[k].size:0))]),N=F.useStated?F.stated:n;
  return {big:[N,c.unit.charAt(0).toUpperCase()+c.unit.slice(1),"from your "+y+" Keynote page"],items,yrs,
   xt:[F.useStated?(F.what?`Your page: <b>${F.stated}</b> ${F.what} (${n} days with something on the grid)`:`Total from your page: <b>${F.stated}</b> (${n} icons on the grid)`):F.stated==null?(c._sd&&c._sd.size?`Counted from the bars on your page: <b>${n}</b>`:`Counted from the icons on your page: <b>${n}</b>`):F.stated!==n?`Your page says <b>${F.stated}</b>; ${n} land on real dates`:`Matches your page: <b>${n}</b>`,`Busiest month: <b>${MF[t]}</b> (${tn})`,`Longest run: <b>${r.b} day${r.b==1?"":"s"}</b> in a row`,`Most common day: <b>${WD[topOf(wd)[0]]}</b>`,c.start!=="0101"?`Tracking began <b>${nice(c.start).replace(/, \d{4}$/,"")}</b>`:"",`Read off your ${y} Keynote page`].filter(Boolean).slice(0,6)};};});})();
