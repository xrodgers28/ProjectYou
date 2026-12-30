/* v1.8 (Dec 30, 2026: reads every record, not only the first 1,000.) */
/* v1.7 (Dec 8, 2026, Scott): RULE brisk minutes include workouts, never extra. The 'Watch-counted brisk minutes (no workout started)' row is gone from the day list; a note says the brisk minutes include the walks and rides listed. */
/* v1.6 (Dec 8, 2026, Scott): refresh button moved to the banner's upper right corner. */
/* v1.5 (Dec 8, 2026, Scott): tiny refresh button under the Weekly exercise goal title; re-reads Apple Health and spins while it works. */
/* v1.4 (Dec 5, 2026, Scott): week labels lighter grey and lighter weight, placed directly above the date; dates not bold. */
/* v1.3 (Dec 5, 2026, Scott): brisk row sub-label adds 'estimated by Claude' (ring minutes minus logged workout minutes is an estimate). */
/* v1.2 (Dec 5, 2026, Scott): row renamed to Watch-counted brisk minutes (no workout started). */
/* v1.1 (Dec 4, 2026, Scott): past weeks carry small grey all-caps labels (Last week, Two weeks ago, ...), the panel title reads Last month’s results, and the date range above it is gone. */
/* Weekly exercise goal, habits dashboard banner v1.0 (Dec 1, 2026).
   Shows this week's exercise time and steps against Scott's weekly goal (7h and 70,000 steps, his pick on Dec 1, 2026;
   the top of the US guideline range, 5h and 10,000 steps a day, shows in grey beside it), one line per kind of activity he did
   (walking always, a ride or a run only when they happened), and a day dot per day.
   Pull the shade down for the week in bubbles, his 12-month weekly average, the last four weeks as mini lines with a met-both-goals check,
   and a tap-a-day list of that day's walks, rides and runs.
   Reads health_metrics (apple_exercise_time, step_count, walking_running_distance) and
   health_workouts (walking, cycling, running) from Apple Health. Only days that have happened count.
   Week runs Monday to Sunday and the day ends at 2am (PY.today()). Shadow root, so no page styles leak in. */
(function(){
var GOAL_MIN=420, GOAL_STEPS=70000, DAY_MIN=60, GUIDE_MIN=300, GUIDE_STEPS=70000; /* goal raised Dec 1, 2026 to 7h + 70k; the top of the US guideline range (300 min, 10,000 steps a day) shows in grey under it */
var GOAL_TXT=hmTxtPlain(GOAL_MIN)+' + '+(GOAL_STEPS/1000)+'k steps', GUIDE_TXT=hmTxtPlain(GUIDE_MIN)+' + '+(GUIDE_STEPS/1000)+'k steps';
function hmTxtPlain(m){var h=Math.floor(m/60),r=m%60;return h+'h'+(r?' '+(r<10?'0':'')+r+'m':'')}
var C_TIME='#7d81c2', C_STEPS='#4fa08a', INK='#1f2a44', MUTED='#5b6472', SLATE='#8a93a1', FAINT='#9aa6b4', LINE='#e3e7ee';
var G=0.78; /* the goal line sits at 78% of the track; the rest is room for going over */
var ICON={"walk": [[28, 48], "data:image/png;base64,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"], "run": [[41, 48], "data:image/png;base64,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"], "bike": [[46, 48], "data:image/png;base64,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"]};
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var DL=['M','T','W','T','F','S','S'], DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
var KM=0.621371;
var CSS=':host{display:block;margin:9px 0;font-family:Arial,Helvetica,sans-serif;color:'+INK+'}'
+'*{box-sizing:border-box}button{font-family:inherit}'
+'.card{background:#fff;border-radius:16px;box-shadow:0 8px 22px rgba(31,42,68,.07);overflow:hidden}'
+'.bar{position:relative;display:flex;align-items:center;gap:14px;min-height:110px;padding:8px 4px 8px 20px}'
+'.hd{width:150px;flex:none;font-size:21px;font-weight:700;line-height:1.15}'
+'.rf{position:absolute;top:6px;right:8px;z-index:2;width:18px;height:18px;padding:0;border:0;background:none;color:#9aa0a6;cursor:pointer;opacity:.7}.rf:hover{opacity:1;color:#444}.rf svg{width:14px;height:14px;display:block}.rf.spin svg{animation:rfspin .8s linear infinite}@keyframes rfspin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.rf.spin svg{animation:none;opacity:.4}}'
+'.mid{flex:1;min-width:0;position:relative}'
+'.ln{display:flex;align-items:center;height:22px}.trk{width:85%;flex:none;position:relative;height:22px}'
+'.thin{position:absolute;left:0;right:0;height:6px;border-radius:3px;background:'+LINE+';overflow:hidden}'
+'.thin i{position:absolute;top:0;bottom:0;left:0}'
+'.lab{margin-left:10px;font-family:Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;font-size:11px;white-space:nowrap}'
+'.lab b{font-weight:700;color:'+MUTED+'}.lab b u{text-decoration:none;font-weight:400}.lab em{font-style:normal;color:'+SLATE+';margin-left:8px}'
+'.ic{position:absolute;top:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #fff);display:block}'
+'.pole{position:absolute;top:0;width:16px;margin-left:-8px;cursor:help}.pole>span.l{position:absolute;left:7px;top:0;bottom:0;width:2px;background:'+INK+';border-radius:1px}'
+'.pole .gl{position:absolute;left:14px;bottom:0;transform:translateY(50%);font-size:10px;line-height:12px;color:'+MUTED+';white-space:nowrap}'
+'.pole .tip{display:none;position:absolute;right:14px;top:-4px;white-space:nowrap;background:#fff;border:1px solid '+LINE+';border-radius:8px;box-shadow:0 12px 34px rgba(31,42,68,.10);padding:6px 10px;font-size:12px;color:'+INK+';z-index:5}'
+'.pole:hover .tip,.pole:focus .tip{display:block}'
+'.dots{display:flex;align-items:center;gap:12px;height:18px;margin-top:10px}'
+'.dt{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:'+MUTED+'}.dt span{width:15px;height:15px;border-radius:50%;display:block}'
+'.sum{flex:none;width:196px;display:flex;flex-direction:column;align-items:flex-end;gap:2px;margin-left:auto}'
+'.sr{display:flex;align-items:center;justify-content:flex-end;gap:8px}.sr i{width:9px;height:9px;border-radius:50%;flex:none}'
+'.sr b u{text-decoration:none;font-weight:400;font-size:.62em}.sr b{font-family:Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;font-size:28px;font-weight:700;line-height:1;letter-spacing:-.5px}'
+'.sr span{font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:'+MUTED+';line-height:1.15;width:52px}'
+'.tg{width:44px;height:44px;background:none;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}'
+'.tg span{width:28px;height:28px;border:1px solid '+LINE+';border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center}'
+'.tg svg{transition:transform .2s}'
+'.sh{border-top:1px solid '+LINE+';padding:20px;display:flex;flex-direction:column;gap:16px}'
+'.kick{font-size:10.5px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:'+MUTED+'}'
+'.h21{font-size:21px;font-weight:700}.sm{font-size:12.5px;color:'+MUTED+'}'
+'.pill{display:flex;align-items:center;gap:8px;background:#eef2f8;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:700;white-space:nowrap}.pill i{width:9px;height:9px;border-radius:50%}'
+'.grid{display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr);gap:32px;align-items:start}'
+'.wk7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:center;text-align:center}'
+'.wkh{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid '+LINE+';padding-top:10px;font-size:13px;font-weight:700}'
+'.num{font-family:Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums}'
+'.bub{border-radius:50%;text-align:center;line-height:1.05;font-size:10.5px;display:flex;align-items:center;justify-content:center;font-family:Roboto,Arial,sans-serif;font-size:11.5px;font-weight:700;color:'+INK+';margin:auto}'
+'.bt{width:100%;height:72px;background:none;border:0;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}'
+'.avg{display:flex;justify-content:space-between;align-items:center;background:#f4f6f9;border-radius:8px;padding:8px 12px;margin-top:10px}'
+'.gb{display:flex;flex-direction:column;gap:5px}.gb .t{display:flex;justify-content:space-between;font-size:13px}.gb .t b{font-weight:800}'
+'.gbar{height:8px;border-radius:999px;background:'+LINE+';overflow:hidden}.gbar i{display:block;height:100%}'
+'.acts{border:1px solid '+LINE+';border-radius:12px;box-shadow:0 4px 12px rgba(31,42,68,.05)}'
+'.ah{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px 16px;border-bottom:1px solid '+LINE+'}'
+'.ar{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid '+LINE+'}.ar:last-child{border-bottom:0}'
+'.chip{align-self:flex-start;background:#eef2f8;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;color:'+MUTED+';white-space:nowrap}'
+'.st3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.st3 div div:first-child{font-size:11.5px;color:'+MUTED+'}.st3 div div:last-child{font-family:Roboto,Arial,sans-serif;font-size:16px;font-weight:700}'
+'.foot{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:12.5px;color:'+MUTED+';border-top:1px solid '+LINE+';padding-top:12px}'
+'.msg{padding:20px;font-size:13px;color:'+MUTED+'}'
+'@media (max-width:760px){.hd{width:92px;font-size:17px}.sum{width:120px}.sr b{font-size:22px}.grid{grid-template-columns:1fr}}';

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ymd(t){var a=t.split('-');return Date.UTC(+a[0],+a[1]-1,+a[2])}
function addD(s,n){var d=new Date(ymd(s)+n*864e5);return d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2)}
function today(){try{if(window.PY&&PY.today){var t=PY.today();if(/^\d{4}-\d{2}-\d{2}$/.test(t))return t}}catch(e){}
 var p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hour12:false}).formatToParts(new Date()),o={};p.forEach(function(x){o[x.type]=x.value});
 var t=o.year+'-'+o.month+'-'+o.day;return (+o.hour<2)?addD(t,-1):t}
function monOf(t){var dow=new Date(ymd(t)).getUTCDay();return addD(t,-((dow+6)%7))}
function lab(s,yr){var a=s.split('-');return MON[+a[1]-1]+' '+(+a[2])+(yr?', '+a[0]:'')}
function hm(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return h?(h+'<u>h</u> '+(r<10?'0':'')+r+'<u>m</u>'):(r+'<u>m</u>')}
function hmShort(m){m=Math.round(m);return m<60?m+'m':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')}
function hmTxt(m){return hm(m).replace(/<\/?u>/g,'')}
function kfmt(n){return n>=1000?(Math.round(n/100)/10).toFixed(1)+'k':String(Math.round(n))}
function comma(n){return Math.round(n).toLocaleString('en-US')}
function mi(n){return (Math.round(n*10)/10).toFixed(1)+' mi'}
function rgba(h,a){return 'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')'}
function hatch(c){return 'repeating-linear-gradient(45deg,'+rgba(c,.85)+' 0 1px,#fff 1px 4.5px)'}
function clockET(ts){try{return new Date(ts).toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
function iconImg(k,box){var d=ICON[k];if(!d)return '';var w=d[0][0],h=d[0][1],sc=box/Math.max(w,h);return '<img alt="" src="'+d[1]+'" style="width:'+(w*sc).toFixed(1)+'px;height:'+(h*sc).toFixed(1)+'px;display:block">'}
var KIND={walking:{k:'walk',name:'Walking',ic:'walk'},cycling:{k:'bike',name:'Bike ride',ic:'bike'},running:{k:'run',name:'Run',ic:'run'}};

/* ---------- the numbers ---------- */
function build(raw,td){
 var mon=monOf(td), days=[];
 function day(iso){var m=raw.m[iso]||{};return {iso:iso,counted:iso<=td,min:m.apple_exercise_time||0,steps:m.step_count||0,dist:m.walking_running_distance||0,has:!!raw.m[iso],w:raw.w[iso]||[]}}
 for(var i=0;i<7;i++)days.push(day(addD(mon,i)));
 var tot={min:0,steps:0,dist:0},kind={walk:{min:0,dist:0},bike:{min:0,dist:0},run:{min:0,dist:0}},lastData=null;
 days.forEach(function(d){if(!d.counted)return;tot.min+=d.min;tot.steps+=d.steps;tot.dist+=d.dist;if(d.has)lastData=d.iso;
  d.w.forEach(function(w){var K=KIND[w.kind];if(!K||K.k==='walk')return;kind[K.k].min+=w.minutes;kind[K.k].dist+=w.mi})});
 kind.walk.min=Math.max(0,tot.min-kind.bike.min-kind.run.min);
 kind.walk.dist=Math.max(0,tot.dist-kind.run.dist);
 var lines=[{k:'walk',name:'Walking',min:kind.walk.min,steps:tot.steps,dist:kind.walk.dist}];
 if(kind.bike.min>0)lines.push({k:'bike',name:'Bike ride',min:kind.bike.min,steps:0,dist:kind.bike.dist});
 if(kind.run.min>0)lines.push({k:'run',name:'Run',min:kind.run.min,steps:0,dist:kind.run.dist});
 var prev=[];for(var p=1;p<=4;p++){var pm=addD(mon,-7*p),pd=[],pt=0,ps=0,pdi=0,kk={};for(var j=0;j<7;j++){var x=day(addD(pm,j));x.counted=true;pd.push(x);pt+=x.min;ps+=x.steps;pdi+=x.dist;x.w.forEach(function(w){kk[w.kind]=1})}prev.push({mon:pm,days:pd,min:pt,steps:ps,dist:pdi,kinds:kk,gaps:pd.filter(function(d){return !d.has}).length})}
 /* 12-month average: the 52 full weeks before this one */
 var a0=addD(mon,-364),am=0,as=0;Object.keys(raw.m).forEach(function(k){if(k>=a0&&k<mon){am+=raw.m[k].apple_exercise_time||0;as+=raw.m[k].step_count||0}});
 var wn=0,wm=0,wmi=0,pst=0,pdi=0;prev.forEach(function(w){pst+=w.steps;pdi+=w.dist;w.days.forEach(function(d){d.w.forEach(function(x){if(x.kind==='walking'&&x.minutes>=5){wn++;wm+=x.minutes;wmi+=x.mi}})})});
 var walkMin=wn?wm/wn:30, spm=pdi>0?pst/pdi:2000, walkSteps=wn?(wmi/wn)*spm:3000;
 var baseDay=Math.max(0,(pst-wmi*spm)/28), daysLeft=days.filter(function(d){return !d.has}).length; /* steps that come anyway from ordinary moving around */
 var nMin=Math.max(0,Math.ceil((GOAL_MIN-tot.min)/walkMin)), nSt=Math.max(0,Math.ceil((GOAL_STEPS-tot.steps-baseDay*daysLeft)/walkSteps));
 var walks={n:Math.max(nMin,nSt),min:Math.round(walkMin),steps:Math.round(walkSteps/100)*100};
 return {dis:raw.dis,mon:mon,td:td,days:days,tot:tot,lines:lines,prev:prev,walks:walks,spm:spm,goalMi:GOAL_STEPS/spm,avg:{min:am/52,steps:as/52},lastData:lastData};
}

/* ---------- drawing ---------- */
function thin(pct,col,top){if(pct<=0)return '';var gp=G*100,p=Math.min(pct,100);
 return '<div class="thin" style="top:'+top+'px"><i style="width:'+p.toFixed(1)+'%;background:'+col+'"></i>'+(p<gp?'<i style="left:'+p.toFixed(1)+'%;width:'+(gp-p).toFixed(1)+'%;background:'+hatch(col)+'"></i>':'')+'</div>'}
function thinSm(pct,col,top){if(pct<=0)return '';var gp=G*100,p=Math.min(pct,100);return '<div class="thin" style="top:'+top+'px;height:5px"><i style="width:'+p.toFixed(1)+'%;background:'+col+'"></i>'+(p<gp?'<i style="left:'+p.toFixed(1)+'%;width:'+(gp-p).toFixed(1)+'%;background:'+hatch(col)+'"></i>':'')+'</div>'}
function lineHTML(L){
 var tp=L.min/GOAL_MIN*G*100, sp=L.steps/GOAL_STEPS*G*100, tip=Math.min(100,Math.max(tp,sp,2));
 var aria=L.name+': '+hmTxt(L.min)+(L.steps?', '+comma(L.steps)+' steps':'')+(L.dist>0.05?', '+mi(L.dist):'');
 return '<div class="ln"><div class="trk" role="img" aria-label="'+esc(aria)+'">'+thin(tp,C_TIME,3)+thin(sp,C_STEPS,12)
  +'<span class="ic" style="left:'+tip.toFixed(1)+'%">'+iconImg(KIND[{walk:'walking',bike:'cycling',run:'running'}[L.k]].ic,21)+'</span></div>'
  +'<span class="lab"><b>'+hm(L.min)+'</b>'+(L.dist>0.05?'<em>'+mi(L.dist)+'</em>':'')+'</span></div>'}
function pie(d,i,td){
 if(!d.counted)return '<span style="border:1.5px dashed '+FAINT+'"></span>';
 var p=Math.min(100,d.min/DAY_MIN*100),ring=d.iso===td?';outline:1.5px solid '+INK+';outline-offset:1.5px':'';
 return '<span title="'+DN[i]+': '+hmTxt(d.min)+'" style="background:conic-gradient('+C_TIME+' '+p.toFixed(0)+'%,'+LINE+' 0)'+ring+'"></span>'}
function mins(m){m=Math.round(m);return m<60?m+' mins':hmTxt(m)}
function summary(S){
 var ml=GOAL_MIN-S.tot.min, sl=GOAL_STEPS-S.tot.steps, mil=sl/S.spm;
 function row(col,big,cap,sub){return '<div class="sr"><i style="background:'+col+'"></i>'+(sub?'<div style="display:flex;flex-direction:column;align-items:center"><b>'+big+'</b><div class="num" style="font-size:10.5px;color:'+SLATE+';margin-top:1px;white-space:nowrap">'+sub+'</div></div>':'<b>'+big+'</b>')+'<span>'+cap+'</span></div>'}
 return '<div class="sum" role="img" aria-label="'+(ml>0?hmTxt(ml)+' left':'time goal met')+', '+(sl>0?mi(mil)+' left, '+comma(sl)+' steps':'steps goal met')+'">'
  +row(C_TIME,ml>0?hm(ml):'+'+hm(-ml),ml>0?'left':'over')
  +row(C_STEPS,(Math.round(Math.abs(mil)*10)/10).toFixed(1),sl>0?'miles left':'miles over',(sl>0?'('+comma(sl)+' steps)':'(+'+comma(-sl)+' steps)'))+walksHTML(S.walks)+'</div>'}
function walksHTML(W){
 if(!W.n)return '<div style="font-size:10.5px;color:'+MUTED+';margin-top:1px">No more walks needed</div>';
 var k=Math.min(W.n,8),ic='';for(var i=0;i<k;i++)ic+='<span style="opacity:'+(i<k?1:.4)+'">'+iconImg('walk',11)+'</span>';
 return '<div title="About '+W.n+' more walks of about '+W.min+' minutes and '+comma(W.steps)+' steps each, based on your walks over the last 4 weeks" style="display:flex;align-items:center;gap:5px;margin-top:1px;font-size:10.5px;color:'+MUTED+';white-space:nowrap"><span style="display:flex;gap:1px;align-items:flex-end">'+ic+'</span>'+(W.n>8?'<span>+'+(W.n-8)+'</span>':'')+'<span>&asymp; '+W.n+' walk'+(W.n>1?'s':'')+' left</span></div>'}
function bannerHTML(S,open){
 var n=S.lines.length,hl=22*n,ph=hl+19;
 var pole='<div style="position:absolute;left:0;right:0;top:0;height:'+ph+'px;pointer-events:none"><div style="width:85%;position:relative;height:100%">'
  +'<div class="pole" tabindex="0" style="pointer-events:auto;left:'+(G*100).toFixed(1)+'%;height:'+ph+'px"><span class="l"></span><span class="tip">Black line is the weekly goal, past it is bonus</span>'
  +'<span class="gl">Weekly goal: '+hmTxtPlain(GOAL_MIN)+' + '+Math.round(S.goalMi)+' mi + '+(GOAL_STEPS/1000)+'k steps'+'<br><span style="color:'+SLATE+'">Guideline: '+hmTxtPlain(GUIDE_MIN)+' + '+Math.round(GUIDE_STEPS/S.spm)+' mi + '+(GUIDE_STEPS/1000)+'k steps &middot; you aim higher</span></span></div></div></div>';
 var dots='<div class="dots">'+S.days.map(function(d,i){return '<span class="dt">'+DL[i]+pie(d,i,S.td)+'</span>'}).join('')+'</div>';
 return '<div class="bar"><button class="rf'+(window.__exgSpin?' spin':'')+'" id="rf" type="button" title="Refresh: pull the latest exercise data" aria-label="Refresh the weekly exercise goal"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.7-4"/><path d="M13 2v3h-3"/></svg></button><div class="hd">Weekly<br>exercise goal</div><div class="mid"><div style="position:relative">'+S.lines.map(lineHTML).join('')+pole+dots+'</div></div>'
  +summary(S)+'<button class="tg" id="tg" aria-expanded="'+open+'" aria-label="'+(open?'Pull the shade up to close the week':'Pull the shade down to open the week')+'"><span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="'+INK+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate('+(open?180:0)+'deg)"><path d="M3 5l4 4 4-4"/></svg></span></button></div>'}
function bsize(m){return m<=0?6:Math.round(Math.min(62,22+m*0.4))}
function shadeHTML(S,sel,view){
 var pace=S.tot.min/GOAL_MIN, gone=S.days.filter(function(d){return d.counted}).length/7;
 var st=S.tot.min>=GOAL_MIN?['#1e8e5a','Goal met']:(pace>=gone?['#1e8e5a','On pace']:['#c68a2e','Slightly behind pace']);
 var leftDays=7-S.days.filter(function(d){return d.counted}).length, need=Math.max(0,GOAL_MIN-S.tot.min), per=leftDays?Math.ceil(need/leftDays):0;
 var cur='<div class="wk7">'+S.days.map(function(d,i){
  if(!d.counted)return '<div style="height:72px;display:flex;align-items:center;justify-content:center"><span class="bub num" style="width:40px;height:40px;border:1.5px dashed '+FAINT+';color:'+MUTED+'" title="'+DN[i]+': about '+per+' minutes needed">'+(per||'')+'</span></div>';
  var s=bsize(d.min),on=d.iso===sel;
  return '<button class="bt" data-day="'+d.iso+'" aria-pressed="'+on+'" aria-label="'+DN[i]+': '+hmTxt(d.min)+', '+d.w.length+' workouts. Tap for details."><span class="bub" style="width:'+s+'px;height:'+s+'px;background:'+rgba(C_TIME,.22)+';border:2px solid '+C_TIME+(on?';box-shadow:0 0 0 3px '+INK:'')+'">'+(d.min>=20?hmShort(d.min):'')+'</span></button>'}).join('')+'</div>';
 var avg='<div class="avg"><span style="font-size:11.5px;font-weight:700;color:'+MUTED+'">12-month average</span><span class="num" style="font-size:12.5px;color:'+MUTED+';white-space:nowrap"><b style="color:'+INK+'">'+hm(S.avg.min).replace(/<u>/g,'<span style="font-weight:400">').replace(/<\/u>/g,'</span>')+'</b> a week<span style="margin:0 8px;color:'+SLATE+'">&middot;</span><b style="color:'+INK+'">'+kfmt(S.avg.steps)+'</b> steps a week</span></div>';
 var tick=function(ok){return '<span title="'+(ok?'Both goals met':'Not both goals met')+'" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;'+(ok?'background:#1e8e5a':'background:#fff;border:1.5px solid #c68a2e')+'">'+(ok?'<svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.2l2 2 4-4.4"/></svg>':'<span style="width:6px;height:1.5px;background:#c68a2e"></span>')+'</span>'};
 var metT=0,metS=0;S.prev.forEach(function(w){if(w.min>=GOAL_MIN)metT++;if(w.steps>=GOAL_STEPS)metS++});
 var seg=function(v,t){var on=view===v;return '<button data-view="'+v+'" aria-pressed="'+on+'" style="border:0;border-radius:999px;padding:4px 12px;min-height:28px;font-size:11.5px;font-weight:700;cursor:pointer;background:'+(on?'#fff':'transparent')+';color:'+(on?INK:MUTED)+';box-shadow:'+(on?'0 1px 3px rgba(31,42,68,.12)':'none')+'">'+t+'</button>'};
 var WAGO=['Last week','Two weeks ago','Three weeks ago','Four weeks ago'];
 var wlab=function(i){return '<span style="display:block;white-space:nowrap;font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:'+FAINT+';margin-bottom:2px">'+(WAGO[i]||((i+1)+' weeks ago'))+'</span>'};
 var prevHead='<div class="wkh" style="color:'+MUTED+';align-items:center;flex-wrap:wrap;row-gap:6px"><span style="white-space:nowrap">Last 4 weeks</span><span class="num" style="font-weight:400;margin-left:auto;margin-right:12px;min-width:0">'+metT+' of 4 hit time &middot; '+metS+' of 4 hit steps</span><span role="group" aria-label="Past weeks view" style="flex:none;margin-left:auto;display:inline-flex;gap:2px;background:#eef2f8;border-radius:999px;padding:2px">'+seg('lines','Lines')+seg('circles','Circles')+'</span></div>';
 var prevCircles=S.prev.map(function(w,wi){var met=w.min>=GOAL_MIN&&w.steps>=GOAL_STEPS;
  return '<div style="display:flex;justify-content:space-between;align-items:flex-end;padding-top:12px;font-size:13px;font-weight:400;color:'+MUTED+'"><span>'+wlab(wi)+lab(w.mon)+' to '+lab(addD(w.mon,6))+'</span><span class="num" style="display:flex;align-items:center;gap:6px;color:'+INK+'"><i style="width:9px;height:9px;border-radius:50%;background:'+(met?'#1e8e5a':'#c68a2e')+'"></i>'+hmTxt(w.min)+' &middot; '+kfmt(w.steps)+' steps</span></div>'
   +'<div class="wk7" style="height:64px">'+w.days.map(function(d,i){var s=bsize(d.min);return '<div role="img" aria-label="'+DN[i]+': '+hmTxt(d.min)+'"><span class="bub" style="width:'+s+'px;height:'+s+'px;'+(d.min>0?'background:'+rgba(C_TIME,.22)+';border:2px solid '+C_TIME:'background:'+FAINT)+'">'+(d.min>=20?hmShort(d.min):'')+'</span></div>'}).join('')+'</div>'}).join('');
 var prevLines=S.prev.map(function(w,wi){var ok=w.min>=GOAL_MIN&&w.steps>=GOAL_STEPS;
  var tp=w.min/GOAL_MIN*G*100,sp=w.steps/GOAL_STEPS*G*100;
  var ics=iconImg('walk',16)+(w.kinds.cycling?iconImg('bike',16):'')+(w.kinds.running?iconImg('run',16):''), tip=Math.min(100,Math.max(tp,sp,2));
  return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0 9px;border-top:1px solid '+LINE+'" role="img" aria-label="'+lab(w.mon)+' to '+lab(addD(w.mon,6))+': '+hmTxt(w.min)+', '+comma(w.steps)+' steps, '+(ok?'both goals met':'not both goals met')+'">'
   +'<div style="width:104px;flex:none">'+wlab(wi)+'<div style="font-size:12.5px;font-weight:400">'+lab(w.mon)+' to '+(+addD(w.mon,6).slice(8))+'</div></div>'
   +'<div style="flex:1;position:relative;height:20px">'+thinSm(tp,C_TIME,3)+thinSm(sp,C_STEPS,11)+'<span style="position:absolute;left:'+(G*100)+'%;top:-1px;width:2px;height:22px;background:'+INK+';margin-left:-1px"></span><span class="ic" style="left:'+tip.toFixed(1)+'%;display:flex;gap:2px;align-items:center;transform:translate(-8px,-50%)">'+ics+'</span></div>'
   +'<div class="num" style="width:210px;flex:none;font-size:11px;text-align:right;line-height:1.4"><span style="color:'+MUTED+'"><b>'+hm(w.min).replace(/<u>/g,'<span style="font-weight:400">').replace(/<\/u>/g,'</span>')+'</b> &middot; '+kfmt(w.steps)+' steps &middot; '+mi(w.dist)+'</span>'+(function(){var sm=GOAL_MIN-w.min,ss=GOAL_STEPS-w.steps,p=[];if(sm>0)p.push(mins(sm));if(ss>0)p.push((Math.round(ss/S.spm*10)/10).toFixed(1)+' miles ('+kfmt(ss)+' steps)');return (p.length&&!w.gaps?'<br><span style="color:#c05f7a;font-weight:400">'+p.join(', ')+' short</span>':'')+(w.gaps?'<br><span style="color:'+SLATE+'">'+w.gaps+' day'+(w.gaps>1?'s':'')+' of data missing, so this week is incomplete</span>':'')})()+'</div>'+tick(ok)+'</div>'}).join('');
 var prev=prevHead+(view==='circles'?prevCircles:prevLines);
 function gbar(name,val,goal,txt,col){return '<div class="gb"><div class="t"><b>'+name+'</b><span class="num" style="color:'+MUTED+'">'+txt+'</span></div><div class="gbar"><i style="width:'+Math.min(100,val/goal*100).toFixed(1)+'%;background:'+col+'"></i></div></div>'}
 var ml=Math.max(0,GOAL_MIN-S.tot.min), sl=Math.max(0,GOAL_STEPS-S.tot.steps);
 var goals='<div style="display:flex;flex-direction:column;gap:10px"><div style="font-size:12px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:'+MUTED+'">The week’s goals</div>'
  +gbar('Time',S.tot.min,GOAL_MIN,hmTxt(S.tot.min)+' of '+hmTxtPlain(GOAL_MIN)+(ml?' · '+hmTxt(ml)+' to go':' · done'),C_TIME)
  +gbar('Steps',S.tot.steps,GOAL_STEPS,comma(S.tot.steps)+' of '+comma(GOAL_STEPS)+(sl?' · '+comma(sl)+' to go':' · done'),C_STEPS)+'</div>';
 var sd=S.days.filter(function(d){return d.iso===sel})[0]||S.days[0], di=S.days.indexOf(sd);
 function arow(ic,name,sub,stats){return '<div class="ar" style="padding:7px 0;gap:10px"><span style="width:22px;flex:none;display:flex;justify-content:center">'+iconImg(ic,20)+'</span><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span style="font-size:14px;font-weight:700">'+name+'</span><span class="sm">'+sub+'</span></div><div class="num" style="font-size:12.5px;color:'+MUTED+';margin-top:1px">'+stats+'</div></div></div>'}
 var rows=sd.w.slice().sort(function(a,b){return a.start<b.start?-1:1}).map(function(w){var K=KIND[w.kind]||{name:w.kind,ic:'walk'};
  return arow(K.ic,esc(w.name||K.name),clockET(w.start),'<b style="color:'+INK+'">'+hmTxt(w.minutes)+'</b>'+(w.mi>0?' &middot; '+mi(w.mi)+' &middot; '+(w.mi/(w.minutes/60)).toFixed(1)+' mph':''))}).join('');
 if(!rows)rows='<div class="sm" style="padding:12px 0">'+(sd.has?'No walks, rides or runs logged as workouts this day. Exercise minutes still count.':'No Apple Health data for this day yet.')+'</div>';
 var wsum=sd.w.reduce(function(a,w){return a+w.minutes},0), other=Math.round(sd.min-wsum);
 if(sd.has&&sd.w.length&&sd.min>0)rows+='<div class="sm" style="padding:10px 0 2px">The '+hmTxt(sd.min)+' of brisk time above already includes these walks and rides. It is not on top of them.</div>';
 var slow=Math.round(wsum-sd.min);
 if(sd.has&&slow>=1&&sd.w.length)rows+='<div class="sm" style="padding:10px 0 2px">'+hmTxt(slow)+' of these walks was at an easy pace, so Apple does not count it in the exercise ring.</div>';
 var acts='<div class="acts"><div class="ah"><div><div style="font-size:15px;font-weight:800">Activities</div><div class="sm">'+DN[di]+', '+lab(sd.iso,true)+'</div></div><div class="num" style="font-size:12.5px;font-weight:700;text-align:right">'+hmTxt(sd.min)+' exercise<br><span style="font-weight:400;color:'+MUTED+'">'+comma(sd.steps)+' steps</span></div></div><div style="max-height:330px;overflow-y:auto;padding:4px 16px 8px">'+rows+'</div></div>';
 return '<div class="sh"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px"><div style="display:flex;flex-direction:column;gap:4px"><div class="h21">Last month’s results</div><div class="sm">Circles show brisk minutes, the same as your Apple exercise ring. Tap a day for its walks, rides and runs.</div></div><div class="pill"><i style="background:'+st[0]+'"></i>'+st[1]+'</div></div>'
  +'<div class="grid"><div style="display:flex;flex-direction:column;gap:8px"><div class="wk7" style="font-size:13px;font-weight:700;color:'+MUTED+'">'+DL.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>'
  +'<div class="wkh"><span>This week</span><span class="num">'+hmTxt(S.tot.min)+' of '+hmTxtPlain(GOAL_MIN)+' so far</span></div>'+cur+avg+prev+'</div>'
  +'<div style="display:flex;flex-direction:column;gap:16px">'+goals+acts+'</div></div>'
  +'<div class="foot"><span>From Apple Health: exercise minutes, steps, and each walk, ride and run.</span><span>Dashed = still to come, with the minutes a day needed.</span>'+(function(){var n=0,from=addD(S.mon,-28);Object.keys(S.dis||{}).forEach(function(k){if(k>=from&&k<=S.td)n++});return n?'<span>'+n+' day'+(n>1?'s':'')+' where your devices disagreed by over 10%; the larger number is used.</span>':''})()+(S.lastData?'<span>Data through '+lab(S.lastData,true)+'.</span>':'')+'</div></div>'}

/* ---------- the banner ---------- */
function mk(host){
 var root=host.attachShadow({mode:'open'}),open=false,S=null,err=null,sel=null;var view='lines';try{view=localStorage.getItem('exg_pastview')==='circles'?'circles':'lines'}catch(e){}
 try{open=localStorage.getItem('exg_open')==='1'}catch(e){}
 function render(){
  var body;
  if(err)body='<div class="msg">The weekly exercise goal could not load. '+esc(err)+'</div>';
  else if(!S)body='<div class="bar"><div class="hd">Weekly<br>exercise goal</div><div class="mid sm">Reading Apple Health…</div></div>';
  else body=bannerHTML(S,open)+(open?shadeHTML(S,sel,view):'');
  root.innerHTML='<style>'+CSS+'</style><div class="card">'+body+'</div>';
  var rf=root.getElementById('rf');if(rf)rf.addEventListener('click',function(){if(window.__exgSpin)return;window.__exgSpin=1;render();Promise.all([load(),new Promise(function(r){setTimeout(r,700)})]).then(function(){window.__exgSpin=0;render()},function(){window.__exgSpin=0;render()})});
  var tg=root.getElementById('tg');if(tg)tg.addEventListener('click',function(){open=!open;try{localStorage.setItem('exg_open',open?'1':'0')}catch(e){}render()});
  [].forEach.call(root.querySelectorAll('[data-view]'),function(b){b.addEventListener('click',function(){view=b.getAttribute('data-view');try{localStorage.setItem('exg_pastview',view)}catch(e){}render()})});
  [].forEach.call(root.querySelectorAll('[data-day]'),function(b){b.addEventListener('click',function(){sel=b.getAttribute('data-day');render()})});
 }
 var pyAll=async function(make){var out=[];for(var i=0;;i+=1000){var r=await make().range(i,i+999);if(r.error)return r;out=out.concat(r.data||[]);if(!r.data||r.data.length<1000)return {data:out,error:null}}};
 function load(){
  var sb=window.sb;if(!sb){setTimeout(load,400);return}
  var td=today(),mon=monOf(td),lo=addD(mon,-364),hi=addD(mon,6);
  return Promise.all([
   pyAll(function(){return sb.from('health_metrics').select('day,metric,value').in('metric',['apple_exercise_time','step_count','walking_running_distance']).gte('day',lo).lte('day',hi).order('day').order('id')}),
   sb.from('health_workouts').select('day,kind,start_ts,minutes,distance,distance_unit,raw').in('kind',['walking','cycling','running']).gte('day',addD(mon,-28)).lte('day',hi).limit(2000)
  ]).then(function(r){var e0=r[0].error||r[1].error;if(e0)throw e0;
   var raw={m:{},w:{}};
   var lo2={},dis={};
   (r[0].data||[]).forEach(function(x){var d=raw.m[x.day]||(raw.m[x.day]={});var v=+x.value||0;var k=x.day+x.metric;if(!(x.metric in d)||v>d[x.metric])d[x.metric]=v;if(x.metric!=='walking_running_distance'){if(k in lo2&&Math.min(lo2[k],v)<.9*Math.max(lo2[k],v))dis[x.day]=1;if(!(k in lo2)||v<lo2[k])lo2[k]=v}});raw.dis=dis;
   (r[1].data||[]).forEach(function(x){var dist=+x.distance||0;if(/km/i.test(x.distance_unit||''))dist*=KM;else if(/^m$/i.test(x.distance_unit||''))dist=dist/1000*KM;
    (raw.w[x.day]||(raw.w[x.day]=[])).push({kind:x.kind,start:x.start_ts,minutes:+x.minutes||0,mi:dist,name:x.raw&&x.raw.name})});
   S=build(raw,td);if(!sel||!S.days.some(function(d){return d.iso===sel&&d.counted})){var c=S.days.filter(function(d){return d.counted&&d.has});sel=(c.length?c[c.length-1]:S.days[0]).iso}
   err=null;render();
  }).catch(function(e){err=(e&&e.message)||String(e);if(window.console)console.error('[exercise goal banner]',e);render()});
 }
 render();load();
 document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});
}
function start(){[].forEach.call(document.querySelectorAll('#exerciseGoalHost,[data-exercise-goal]'),function(h){if(h.getAttribute('data-mounted'))return;h.setAttribute('data-mounted','1');mk(h)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
