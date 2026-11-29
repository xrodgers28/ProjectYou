/* components-data.js v1.11, Nov 29, 2026
   THE one list behind the Components page (components.html). Add a component = add one entry here.
   Rule (Scott, Nov 24 + Nov 29, 2026): every component is ONE shared file plus a small settings file per place.
   Never a baked-in copy. Nov 29, 2026 (Scott): TWO kinds. type:'template' = a whole page stamped out per place (a mini microsite, e.g. a new TreadWell destination). type:'component' = a small piece that plugs into a page. type:'tool' = a reusable tool or page layout that fits neither (shown as 'Tools and looks').
   status: live | design | tobuild | file
   img:'shot' = a screenshot kept in components-thumbs.json under the same id (retaken nightly); svg: a drawn picture used when there is no screenshot. */
(function(){
var TW='https://claude.ai/artifact/EhPkzn9RfYKRnNE4fzaCFx';           // TreadWell component library (live artifact)
var ANT='https://claude.ai/artifact/VvLHvzV5q7brFDDhVdEtTc';          // Antigua Dec 2026 family trip site (live artifact)
var C='#2f8f7a',B='#3f6f8f',P='#a04a6a';
function S(bg,fg,inner){return '<svg viewBox="0 0 560 350" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="560" height="350" fill="'+bg+'"/>'+inner+'</svg>';}
function rows(fg,n,x,y,w,gap,h){var s='';for(var i=0;i<n;i++){s+='<rect x="'+x+'" y="'+(y+i*gap)+'" width="'+(w-(i%3)*38)+'" height="'+h+'" rx="'+(h/2)+'" fill="'+fg+'" opacity="'+(0.35+i*0.1)+'"/>';}return s;}
var svg={
 photosel:S('#f4eef1',P,'<rect x="110" y="50" width="340" height="230" rx="16" fill="#fff" stroke="'+P+'" stroke-width="4"/><circle cx="220" cy="130" r="30" fill="'+P+'" opacity=".45"/><path d="M110 250 L210 170 L290 230 L350 180 L450 262 L450 264 Q450 280 434 280 L126 280 Q110 280 110 264 Z" fill="'+P+'" opacity=".6"/><circle cx="410" cy="82" r="22" fill="'+P+'"/><path d="M402 82 h16 M410 74 v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="150" y="304" width="260" height="14" rx="7" fill="'+P+'" opacity=".35"/>'),
 outreach:S('#e6f2ef',C,'<rect x="70" y="50" width="420" height="250" rx="16" fill="#fff" stroke="'+C+'" stroke-width="3" opacity=".95"/>'+[0,1,2,3].map(function(i){return '<rect x="96" y="'+(80+i*54)+'" width="38" height="28" rx="5" fill="none" stroke="'+C+'" stroke-width="3"/><path d="M98 84 L115 98 L132 84" fill="none" stroke="'+C+'" stroke-width="3"/><rect x="152" y="'+(86+i*54)+'" width="'+(230-i*20)+'" height="14" rx="7" fill="'+C+'" opacity=".5"/><circle cx="450" cy="'+(94+i*54)+'" r="13" fill="'+C+'" opacity="'+(i<2?1:.3)+'"/>';}).join('')),
 frame:S('#eef3e6','#4E6E2E','<rect x="50" y="40" width="460" height="46" rx="12" fill="#4E6E2E" opacity=".85"/>'+[0,1,2,3,4].map(function(i){return '<rect x="'+(64+i*88)+'" y="100" width="76" height="28" rx="14" fill="'+(i==1?'#4E6E2E':'#fff')+'" stroke="#4E6E2E" stroke-width="2"/>';}).join('')+'<rect x="50" y="150" width="460" height="150" rx="14" fill="#fff" stroke="#4E6E2E" stroke-width="2" stroke-dasharray="8 6"/><text x="280" y="232" font-family="Arial" font-size="22" font-weight="700" fill="#4E6E2E" text-anchor="middle" opacity=".7">each place fills this</text>'),
 daily:S('#e6f2ef',C,'<circle cx="190" cy="175" r="95" fill="none" stroke="'+C+'" stroke-width="34" opacity=".3"/><path d="M190 80 A95 95 0 1 1 100 205" fill="none" stroke="'+C+'" stroke-width="34" stroke-linecap="round"/><circle cx="190" cy="175" r="24" fill="'+C+'"/>'+rows(C,5,330,100,170,38,20)),
 annual:S('#eaf0f5',B,[0,1,2,3,4,5,6,7,8,9,10,11].map(function(r){var s='';for(var c=0;c<31;c++){if((r==1&&c>28)||(r==3&&c>29)||(r==5&&c>29)||(r==8&&c>29)||(r==10&&c>29))continue;var on=((r*7+c*13)%5)<2;s+='<rect x="'+(40+c*15.2)+'" y="'+(40+r*22.5)+'" width="12" height="17" rx="3" fill="'+B+'" opacity="'+(on?.85:.16)+'"/>';}return s;}).join('')),
 calpane:S('#f4eef1',P,'<rect x="40" y="40" width="330" height="270" rx="14" fill="#fff" stroke="'+P+'" stroke-width="2"/>'+[0,1,2,3,4,5].map(function(i){return '<rect x="'+(56+i*50)+'" y="58" width="42" height="14" rx="7" fill="'+P+'" opacity=".35"/>';}).join('')+'<rect x="56" y="100" width="92" height="50" rx="8" fill="'+P+'" opacity=".6"/><rect x="156" y="130" width="92" height="70" rx="8" fill="'+P+'" opacity=".4"/><rect x="256" y="170" width="92" height="46" rx="8" fill="'+P+'" opacity=".75"/><rect x="390" y="40" width="130" height="270" rx="14" fill="'+P+'" opacity=".92"/><rect x="406" y="64" width="98" height="16" rx="8" fill="#fff" opacity=".9"/><rect x="406" y="96" width="98" height="30" rx="8" fill="#fff" opacity=".35"/><rect x="406" y="140" width="98" height="30" rx="8" fill="#fff" opacity=".35"/><rect x="406" y="270" width="60" height="22" rx="11" fill="#fff"/>'),
 shade:S('#f4eef1',P,'<rect x="60" y="40" width="440" height="80" rx="14" fill="#fff" stroke="'+P+'" stroke-width="2"/><rect x="80" y="62" width="170" height="16" rx="8" fill="'+P+'" opacity=".7"/><rect x="80" y="90" width="110" height="12" rx="6" fill="'+P+'" opacity=".35"/><rect x="60" y="128" width="440" height="190" rx="0" fill="'+P+'" opacity=".12"/>'+[0,1,2,3,4].map(function(i){return '<rect x="84" y="'+(150+i*28)+'" width="'+(250-i*30)+'" height="14" rx="7" fill="'+P+'" opacity=".55"/><rect x="350" y="'+(150+i*28)+'" width="'+(130-i*10)+'" height="14" rx="7" fill="'+P+'" opacity=".3"/>';}).join('')),
 email:S('#f4eef1',P,'<rect x="90" y="70" width="380" height="220" rx="18" fill="#fff" stroke="'+P+'" stroke-width="4"/><path d="M96 82 L280 200 L464 82" fill="none" stroke="'+P+'" stroke-width="4"/>'+rows(P,3,150,222,250,22,10)),
 review:S('#eef1f6','#1f2a44',[0,1,2].map(function(i){return '<rect x="70" y="'+(48+i*88)+'" width="420" height="72" rx="14" fill="#fff" stroke="#dfe5ee" stroke-width="2"/><circle cx="104" cy="'+(84+i*88)+'" r="14" fill="'+(i==0?'#1e8e5a':'none')+'" stroke="#1e8e5a" stroke-width="4"/><rect x="134" y="'+(70+i*88)+'" width="'+(250-i*30)+'" height="14" rx="7" fill="#1f2a44" opacity=".6"/><rect x="134" y="'+(94+i*88)+'" width="150" height="10" rx="5" fill="#c68a2e" opacity=".7"/>';}).join('')),
 summary:S('#eef1f6','#1f2a44','<rect x="40" y="40" width="480" height="40" rx="10" fill="#1f2a44" opacity=".85"/>'+[0,1,2,3,4].map(function(i){return '<rect x="'+(52+i*95)+'" y="52" width="70" height="16" rx="8" fill="#fff" opacity=".85"/>';}).join('')+[0,1,2,3].map(function(r){return [0,1,2,3,4].map(function(i){var col=['#c0453b','#c68a2e','#1e8e5a'][(r+i)%3];return '<rect x="'+(52+i*95)+'" y="'+(100+r*52)+'" width="80" height="34" rx="9" fill="#fff" stroke="#dfe5ee" stroke-width="2"/><circle cx="'+(66+i*95)+'" cy="'+(117+r*52)+'" r="6" fill="'+col+'"/>';}).join('');}).join(''))
};
window.COMPONENTS=[
 {id:'explore',type:'template',group:'TreadWell',name:'Explore Activities',kick:'New destination page',
  what:'The member-facing page for a new place: activity cards with photo, length, cost, themes, the three-part write-up, impact rating, give-back slider and a map. Built from Antigua, the most complete one.',
  status:'live',ver:'v1.0',date:'Nov 24, 2026',img:'shot',link:TW,
  used:[['Antigua','live'],["Martha's Vineyard",'live'],['Boston','live, empty, nothing approved yet']],
  files:'TreadWell-Explore-Activities-Template-v1.0 + a settings file per place',
  newplace:'Copy the settings file, change only its contents, give it its own storage prefix. Never copy the main file.'},
 {id:'table',type:'template',group:'TreadWell',name:'Activities Table',kick:'Sorted best first',
  what:'One table of every activity for a place, best first, with the impact dots, who it helps and a final column for whether it can happen on this trip. Filter chips (All, Kept, Parked, Failed) and a category coverage strip come built in.',
  status:'live',ver:'v1.1',date:'Nov 25, 2026',img:'shot',link:TW,
  used:[['Antigua','live'],["Martha's Vineyard",'live'],['Boston','live, 23 parked and 6 failed rows']],
  files:'TreadWell-Table-Template-v1.0 + Settings-Antigua, Settings-MarthasVineyard',
  newplace:'Add one settings file with the place name, dates and rows.'},
 {id:'outreach',type:'template',group:'TreadWell',name:'Vendor Outreach',kick:'Correspondence',
  what:'Emails to the organizations at any destination in three steps: update all emails, save as Gmail drafts, approve and send. Notes under each vendor show when you emailed and when they replied.',
  status:'live',ver:'v2.3',date:'Nov 24, 2026',img:'shot',svg:svg.outreach,link:TW,
  used:[["Martha's Vineyard",'done'],['Antigua','not on component yet'],['Boston','live, needs trip dates and verified emails']],
  files:'TreadWell-Vendor-Outreach-Template-v2.3 + settings per place',
  newplace:'Copy the settings file, change the organizations, dates, asks and map. Needs Gmail connected.'},
 {id:'photos',type:'component',group:'TreadWell',name:'Photo Picker',kick:'Pick the pictures',
  what:'Photo review for any set of listings: one hero plus extras, pan and zoom, remove, add your own, credits. The crop frame always equals the member card photo shape.',
  status:'live',ver:'v2.0',date:'Nov 24, 2026',img:'shot',link:TW,
  used:[["Martha's Vineyard",'done'],['Antigua','not on component yet'],['Boston','live, 0 real photos yet']],
  files:'TreadWell-Photo-Picker-Template-v2.0 (script and look file) + settings per place',
  newplace:'Add one small settings file listing the activities and photo search words.'},
 {id:'backroom',type:'component',group:'TreadWell',name:'Back Room frame',kick:'Header and tabs',
  what:'The header, tab bar and tab order of every Back Room. Change a title or move a tab once, here, and it applies to every place.',
  status:'live',ver:'v1.1',date:'Nov 24, 2026',img:'shot',svg:svg.frame,link:TW,
  used:[["Martha's Vineyard",'done'],['Boston','live, v1.0'],['Antigua','left alone']],
  files:'TreadWell-BackRoom-Frame-Template-v1.1 + settings per place',
  newplace:'Copy the settings file; edit tabs on the page is a preview, Copy order hands it to Claude to make official.'},

 {id:'daily',type:'tool',group:'Project YOU',name:'Daily Habits',kick:'The daily day',
  what:'The daily template your habit tracker draws from. Edit the day once and every day follows it.',
  status:'live',ver:'live',date:'',img:'shot',link:'daily-template.html',
  used:[['Daily Habit Tracker','live'],['Cue Cards','live']],
  files:'daily-template.html',newplace:''},
 {id:'cardmaker',type:'tool',group:'Project YOU',name:'Mindset Card Maker',kick:'Build a card',
  what:'Type the words, add a picture to each tile and watch the real card draw. Saved cards go straight into the Mindset Training deck.',
  status:'live',ver:'live',date:'',img:'shot',link:'mindset-card-maker.html',
  used:[['Mindset Training deck','live']],
  files:'mindset-card-maker.html + mindset-tile.js (shared drawing code)',newplace:''},
 {id:'annual',type:'template',group:'Project YOU',name:'Annual Calendar',kick:'Year grid, one layer per thing',
  what:'A year grid you switch any tracked thing onto: 12 month rows, 31 days across. One shared grid plus a layers list, so adding a layer is adding one entry.',
  status:'design',ver:'v0.1 prototype',date:'Nov 29, 2026',img:'shot',svg:svg.annual,link:'https://claude.ai/artifact/VVKrhnC3d4asMRcbmjCbQE',
  used:[['Social (first layer)','planned'],['Cue Cards, Meditation, Exercise, Sober Curious','planned']],
  files:'claude/annual-calendar-template-plan.md (project doc)',newplace:'Add one entry to the layers list.'},
 {id:'review',type:'tool',group:'Project YOU',name:'Decision Review page',kick:'Answer by tapping',
  what:'Finished work reported in plain English, with tappable answers and a Copy my answers button. The house look for every question Claude asks you.',
  status:'file',ver:'skill',date:'',img:'shot',link:'',
  used:[['Every project','live']],
  files:'decision-review skill, template decision-review.html',newplace:''},
 {id:'summary',type:'tool',group:'Project YOU',name:'Session Summary page',kick:'End of a session',
  what:'The five-column tracker page that shows each input, its status, your call and what you do next, plus the handoff block.',
  status:'file',ver:'file',date:'',img:'shot',link:'',
  used:[['Every project','live']],
  files:'_Global Assets/Session-Summary-Page-Template.html',newplace:''},

 {id:'photosel',type:'component',group:'Family Planning',name:'Photo Selector',kick:'Swap any picture',
  what:'Tap any picture to swap it: paste, choose a file, drop one in, or pick from photos already on the page. Zoom and drag to frame it, and each picture can go back to the original.',
  status:'live',ver:'v1.2',date:'Nov 29, 2026',img:'shot',svg:svg.photosel,link:ANT,
  used:[['Antigua Family Activity List: Activities, Itinerary and Restaurants pages','live, v1.2']],
  files:'photo-selector.js + photo-selector-settings-*.js (one per page)',
  newplace:'Copy a settings file, change the prefix and frame shape, add the two script tags, call PS.open(...) when a picture is tapped. Pictures save on this device; add a share setting (as the Restaurants settings file does) to save them for everyone.'},
 {id:'calpane',type:'component',group:'Family Planning',name:'Calendar edit pane',kick:'Color, icon and name',
  what:'One pane that recolors, re-icons and renames anything on a page: a calendar block, a to-do header, a card, a pill. Colors, your own saved colors, eyedropper, icon, rename and back to original. Each page only adds a small settings file.',
  status:'live',ver:'v1.0',date:'Nov 29, 2026',img:'shot',svg:svg.calpane,link:ANT,
  used:[['Test page','built, works'],['Antigua calendar','live'],['TreadWell calendars','not on it yet'],['Todays Tasks headers','live']],
  files:'CoWork / _Global Assets / Templates: ColorPane-Template, Shared-Palette, Settings-CalendarBlock, Settings-Header, Demo (all v1.0, Nov 29, 2026)',newplace:'Load the template and shared colors, add one settings file, call open when something is tapped. Antigua carries an exact copy of the template plus its own settings file; the nightly check flags it if the copy drifts. Picked over the Calendar edit pane test (calendar-edit-pane.js, retired, kept) on Nov 29, 2026.'},
 {id:'shade',type:'component',group:'Family Planning',name:'Restaurant research shade',kick:'Window shade',
  what:'The Research from TripAdvisor and OpenTable shade that opens under a shortlisted restaurant: scores, praised and criticized, what to order, before you go, recent reviews, photos.',
  status:'live',ver:'live',date:'',img:'shot',svg:svg.shade,link:ANT,
  used:[['Restaurant Shortlist','live']],
  files:'Antigua Dec 2026 artifact, shortlist.html and research.html',newplace:'Built by hand for each shortlisted restaurant today.'},
 {id:'resmail',type:'component',group:'Family Planning',name:'Reservation email',kick:'Ask for a table',
  what:'The restaurant reservation email, with a no-set-time option and a single backup night. Sent list drag-reorders.',
  status:'live',ver:'live',date:'',img:'shot',svg:svg.email,link:ANT,
  used:[['Antigua research and email page','live']],
  files:'Antigua Dec 2026 artifact, research.html',newplace:''}
];
window.COMPONENTS_META={version:'v1.3',updated:'Nov 29, 2026'};
})();
