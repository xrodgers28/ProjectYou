/* components-data.js v1.63, Jan 2, 2027
   v1.63 (Jan 2, 2027): Text Blast added to Shared.
   v1.62 (Jan 2, 2027): Thumbnail Board v2.4, a film card shows a soft still while it loads.
   v1.61 (Jan 2, 2027): Thumbnail Board v2.3, no numbers beside the headlines.
   v1.60 (Jan 2, 2027): Thumbnail Board v2.2.
   v1.59 (Jan 2, 2027): Thumbnail Board v2.1, the ideas come first and the Shortlist second.
   v1.58 (Jan 2, 2027): Thumbnail Board v2.0, a Choose page has three places (Shortlist, the rest, Parked) and tiny buttons to move a card.
   v1.57 (Jan 2, 2027): Thumbnail Board v1.10, a still picture can replace the drawing and open large.
   v1.56 (Jan 1, 2027): Thumbnail Board v1.9, a Park button and a closed Parked section.
   v1.55 (Jan 1, 2027): Thumbnail Board v1.8, a film plays only while the mouse is on its picture.
   v1.54 (Jan 1, 2027): Thumbnail Board v1.7, a film takes the place of the picture.
   v1.53 (Jan 1, 2027): Thumbnail Board v1.6, a picture can play a film in a pop-up.
   v1.52 (Jan 1, 2027): the M193 Creative Project page is now Travel Rituals (project).
   v1.51 (Jan 1, 2027): Thumbnail Board v1.5, the star is the shortlist, an X deletes, a speech bubble opens a comment.
   v1.50 (Jan 1, 2027): Thumbnail Board v1.4, small pale buttons.
   v1.49 (Jan 1, 2027): Thumbnail Board v1.3, paler sources.
   v1.48 (Jan 1, 2027): Thumbnail Board v1.2, one text style in every tab and quieter sources.
   v1.47 (Jan 1, 2027): Thumbnail Board v1.1, Source Sans is its standard text.
   v1.46 (Jan 1, 2027): Thumbnail Board added to Shared, made from the M193 Creative Project page.
   v1.45 (Dec 27, 2026): How I Travel (Travel Style Questionnaire) is tagged Mission 193.
   v1.44 (Dec 27, 2026): Travel Style Questionnaire v1.10, anything typed or noted leaves the open list.
   v1.43 (Dec 27, 2026): Travel Style Questionnaire v1.9, a wider tile for longer write-ups.
   v1.42 (Dec 27, 2026): Travel Style Questionnaire v1.8, a link can open the page on only the open questions.
   v1.41 (Dec 27, 2026): Travel Style Questionnaire v1.7, a link can now open the page at one question.
   v1.40 (Dec 27, 2026): Travel Style Questionnaire v1.6, typed entries can be shown as suggestions with a reply under each, switched on in the settings.
   v1.39 (Dec 27, 2026): Travel Style Questionnaire v1.5, an optional "Find more like this" button on every question, switched on in the settings.
   v1.38 (Dec 27, 2026): Travel Style Questionnaire v1.4, several questions in one card, answers you can reword, a jump menu, written answers, and a For later section.
   v1.37 (Dec 27, 2026): Travel Style Questionnaire v1.1, tick as many answers as you like, plus "I don't know yet" and "Not a priority now" on every question.
   v1.36 (Dec 27, 2026): Travel Style Questionnaire added to Shared, a page guests, friends and family can fill in, with ranking.
   v1.34 (Dec 19, 2026): new Shared group (pieces for every project); Map Template v1.1 with its first new place, Greenwich CT.
   v1.33 (Dec 19, 2026): the small pills on each card (Antigua, Martha's Vineyard, Boston, Daily Habit Tracker and so on) are now links to the page they name. A pill with no page yet stays plain.
   v1.32 (Dec 19, 2026): Map is now its own template (Map Template v1.0): one shared page plus one settings file per place, usable outside the trip planner. The planner's Map tab stays as it is.
   v1.31 (Dec 13, 2026): Trip Planner Phase 4 and 5 in the living map: Today, Before you go, Trip pack, Family votes, Notes to Claude, Vendor Outreach, TreadWell, What to know, one photo store (trip/photos), Plan check (trip-plan.js), Map v2.1 files.
   v1.30 (Dec 13, 2026): Trip Planner Phase 1 to 3: one places file, one planner style, one Edit pencil and one Tell Claude button on every page, phone cards, Start a trip v1.6, and the living "How the Trip Planner fits together" map (window.TRIP_FITS).
   v1.29 (Dec 13, 2026): Hike Research, Photo selector, Destination Inspo, Map, Sources and Settings are now live in the Antigua planner.
   v1.28 (Dec 13, 2026): the Itinerary Planner card now opens the rebuilt Antigua planner; its pages show what is live and what is still coming, and Pet pickup is no longer part of it.
   v1.27: Accommodation (Stay) rebuilt; Trip Calendar v1.2 gets the edit pane, Pet pickup and Activities Yes picks; Restaurants v1.2 gets research shades and star maps.
   v1.26: Trip Calendar, Activities and Restaurants rebuilt and live in the new planner; every page shares planner.css and planner-nav.js.
   v1.25: the old Antigua trip site was deleted (found Dec 12, 2026). Itinerary Planner is being rebuilt: Itinerary is live again (PLN link), the other pages are marked to rebuild. Photo Picker v2.1 can now save picks for everyone and is used by the trip planner.
   v1.24: added Start a trip (the new-trip wizard).
   v1.23: the outer frame (index.html) is now a shell: one shared file plus index-settings-antigua.js per trip, with a blank index-settings-newtrip.js. Activities and Trip Calendar move to live. Blank New Trip settings exist for every page.
   v1.22: Trip Calendar corrected to baked (the live tab runs the copy inside the frame); blank New Trip settings files now exist for every page.
   v1.21: Trip Calendar, Accommodation, Hike Research, Photos, Restaurant Research and Email, Destination Inspo, Map and Sources are now true templates (shared page + one settings file per trip).
   v1.18: Pet pickup component added (calendar dog pickup and drop-off).
   v1.12: NESTING. An entry with parent:'<id>' is a page that lives INSIDE that template. It shows as a list on the parent's card, not as its own card. status 'baked' = the page works but still has Antigua words and data inside it, so it is not yet a shell (shared file + small settings file per place).
   THE one list behind the Components page (components.html). Add a component = add one entry here.
   Rule (Scott, Nov 24 + Nov 29, 2026): every component is ONE shared file plus a small settings file per place.
   Never a baked-in copy. Nov 29, 2026 (Scott): TWO kinds. type:'template' = a whole page stamped out per place (a mini microsite, e.g. a new TreadWell destination). type:'component' = a small piece that plugs into a page. type:'tool' = a reusable tool or page layout that fits neither (shown as 'Tools and looks').
   status: live | design | tobuild | file | baked
   img:'shot' = a screenshot kept in components-thumbs.json under the same id (retaken nightly); svg: a drawn picture used when there is no screenshot. */
(function(){
var TW='https://claude.ai/artifact/EhPkzn9RfYKRnNE4fzaCFx';           // TreadWell component library (live artifact)
var ANT='https://claude.ai/artifact/VvLHvzV5q7brFDDhVdEtTc';          // OLD Antigua Dec 2026 trip site: DELETED (found Dec 12, 2026), this link no longer works
var PLN='https://claude.ai/artifact/D9nrtDdg5SZ5Uzk3WB7a7c';          // Rebuilt Antigua trip planner, live since Dec 13, 2026
var C='#2f8f7a',B='#3f6f8f',P='#a04a6a';
function S(bg,fg,inner){return '<svg viewBox="0 0 560 350" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="560" height="350" fill="'+bg+'"/>'+inner+'</svg>';}
function rows(fg,n,x,y,w,gap,h){var s='';for(var i=0;i<n;i++){s+='<rect x="'+x+'" y="'+(y+i*gap)+'" width="'+(w-(i%3)*38)+'" height="'+h+'" rx="'+(h/2)+'" fill="'+fg+'" opacity="'+(0.35+i*0.1)+'"/>';}return s;}
var svg={
 map:S('#e8f1f4','#1f6fa0','<rect width="560" height="350" fill="#b6d6e3"/><path d="M150 70 L300 50 L420 90 L470 180 L420 270 L300 300 L190 280 L120 200 Z" fill="#f6f3ea" stroke="#9ab7c1" stroke-width="3"/><path d="M170 120 L300 160 L430 150 M200 250 L300 160 L330 285" stroke="#f6c36b" stroke-width="6" fill="none" stroke-linecap="round"/>'+[[220,110,'#2f7d5b'],[350,120,'#1f6fa0'],[400,220,'#c0662b'],[260,240,'#e69138'],[180,190,'#5a4785']].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="15" fill="'+p[2]+'" stroke="#fff" stroke-width="4"/>';}).join('')+'<text x="300" y="205" font-size="30" fill="#c9962b" text-anchor="middle">★</text>'),
 planner:S('#f4eef1',P,'<rect x="50" y="40" width="460" height="40" rx="12" fill="'+P+'" opacity=".85"/>'+[0,1,2,3,4,5].map(function(i){return '<rect x="'+(62+i*72)+'" y="50" width="58" height="20" rx="10" fill="#fff" opacity="'+(i==0?.95:.5)+'"/>';}).join('')+[0,1,2].map(function(i){return '<rect x="'+(50+i*158)+'" y="104" width="144" height="196" rx="14" fill="#fff" stroke="'+P+'" stroke-width="2"/><rect x="'+(62+i*158)+'" y="118" width="120" height="70" rx="8" fill="'+P+'" opacity=".4"/>'+rows(P,4,62+i*158,204,110,20,10);}).join('')),
 photosel:S('#f4eef1',P,'<rect x="110" y="50" width="340" height="230" rx="16" fill="#fff" stroke="'+P+'" stroke-width="4"/><circle cx="220" cy="130" r="30" fill="'+P+'" opacity=".45"/><path d="M110 250 L210 170 L290 230 L350 180 L450 262 L450 264 Q450 280 434 280 L126 280 Q110 280 110 264 Z" fill="'+P+'" opacity=".6"/><circle cx="410" cy="82" r="22" fill="'+P+'"/><path d="M402 82 h16 M410 74 v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="150" y="304" width="260" height="14" rx="7" fill="'+P+'" opacity=".35"/>'),
 outreach:S('#e6f2ef',C,'<rect x="70" y="50" width="420" height="250" rx="16" fill="#fff" stroke="'+C+'" stroke-width="3" opacity=".95"/>'+[0,1,2,3].map(function(i){return '<rect x="96" y="'+(80+i*54)+'" width="38" height="28" rx="5" fill="none" stroke="'+C+'" stroke-width="3"/><path d="M98 84 L115 98 L132 84" fill="none" stroke="'+C+'" stroke-width="3"/><rect x="152" y="'+(86+i*54)+'" width="'+(230-i*20)+'" height="14" rx="7" fill="'+C+'" opacity=".5"/><circle cx="450" cy="'+(94+i*54)+'" r="13" fill="'+C+'" opacity="'+(i<2?1:.3)+'"/>';}).join('')),
 frame:S('#eef3e6','#4E6E2E','<rect x="50" y="40" width="460" height="46" rx="12" fill="#4E6E2E" opacity=".85"/>'+[0,1,2,3,4].map(function(i){return '<rect x="'+(64+i*88)+'" y="100" width="76" height="28" rx="14" fill="'+(i==1?'#4E6E2E':'#fff')+'" stroke="#4E6E2E" stroke-width="2"/>';}).join('')+'<rect x="50" y="150" width="460" height="150" rx="14" fill="#fff" stroke="#4E6E2E" stroke-width="2" stroke-dasharray="8 6"/><text x="280" y="232" font-family="Arial" font-size="22" font-weight="700" fill="#4E6E2E" text-anchor="middle" opacity=".7">each place fills this</text>'),
 daily:S('#e6f2ef',C,'<circle cx="190" cy="175" r="95" fill="none" stroke="'+C+'" stroke-width="34" opacity=".3"/><path d="M190 80 A95 95 0 1 1 100 205" fill="none" stroke="'+C+'" stroke-width="34" stroke-linecap="round"/><circle cx="190" cy="175" r="24" fill="'+C+'"/>'+rows(C,5,330,100,170,38,20)),
 annual:S('#eaf0f5',B,[0,1,2,3,4,5,6,7,8,9,10,11].map(function(r){var s='';for(var c=0;c<31;c++){if((r==1&&c>28)||(r==3&&c>29)||(r==5&&c>29)||(r==8&&c>29)||(r==10&&c>29))continue;var on=((r*7+c*13)%5)<2;s+='<rect x="'+(40+c*15.2)+'" y="'+(40+r*22.5)+'" width="12" height="17" rx="3" fill="'+B+'" opacity="'+(on?.85:.16)+'"/>';}return s;}).join('')),
 petpickup:S('#fdf6e6','#c9a227','<rect x="40" y="40" width="330" height="270" rx="14" fill="#fff" stroke="#c9a227" stroke-width="2"/>'+[0,1,2].map(function(i){return '<rect x="'+(56+i*104)+'" y="58" width="90" height="14" rx="7" fill="#c9a227" opacity=".35"/>';}).join('')+'<rect x="60" y="110" width="84" height="40" rx="8" fill="#fff4d6" stroke="#c9a227" stroke-dasharray="5 4" stroke-width="2"/><circle cx="76" cy="130" r="9" fill="#c9a227"/><rect x="270" y="220" width="84" height="40" rx="8" fill="#fff4d6" stroke="#c9a227" stroke-dasharray="5 4" stroke-width="2"/><circle cx="286" cy="240" r="9" fill="#c9a227"/><rect x="156" y="150" width="92" height="50" rx="8" fill="#B5D4F4" opacity=".8"/><rect x="390" y="40" width="130" height="270" rx="14" fill="#c9a227" opacity=".9"/><rect x="406" y="64" width="98" height="16" rx="8" fill="#fff" opacity=".9"/><rect x="406" y="96" width="98" height="26" rx="8" fill="#fff" opacity=".4"/><rect x="406" y="132" width="98" height="26" rx="8" fill="#fff" opacity=".4"/><rect x="406" y="168" width="98" height="26" rx="8" fill="#fff" opacity=".4"/><rect x="406" y="270" width="60" height="22" rx="11" fill="#fff"/>'),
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
  used:[['Antigua','live','https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS'],["Martha's Vineyard",'live','https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N'],['Boston','live, empty, nothing approved yet','https://claude.ai/artifact/SFHX4Pedqa6u1jnX1CSA1L']],
  files:'TreadWell-Explore-Activities-Template-v1.0 + a settings file per place',
  newplace:'Copy the settings file, change only its contents, give it its own storage prefix. Never copy the main file.'},
 {id:'table',type:'template',group:'TreadWell',name:'Activities Table',kick:'Sorted best first',
  what:'One table of every activity for a place, best first, with the impact dots, who it helps and a final column for whether it can happen on this trip. Filter chips (All, Kept, Parked, Failed) and a category coverage strip come built in.',
  status:'live',ver:'v1.1',date:'Nov 25, 2026',img:'shot',link:TW,
  used:[['Antigua','live','https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS'],["Martha's Vineyard",'live','https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N'],['Boston','live, 23 parked and 6 failed rows','https://claude.ai/artifact/SFHX4Pedqa6u1jnX1CSA1L']],
  files:'TreadWell-Table-Template-v1.0 + Settings-Antigua, Settings-MarthasVineyard',
  newplace:'Add one settings file with the place name, dates and rows.'},
 {id:'outreach',type:'template',group:'TreadWell',name:'Vendor Outreach',kick:'Correspondence',
  what:'Emails to the organizations at any destination in three steps: update all emails, save as Gmail drafts, approve and send. Notes under each vendor show when you emailed and when they replied.',
  status:'live',ver:'v2.3',date:'Nov 24, 2026',img:'shot',svg:svg.outreach,link:TW,
  used:[["Martha's Vineyard",'done','https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N'],['Antigua','not on component yet','https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS'],['Boston','live, needs trip dates and verified emails','https://claude.ai/artifact/SFHX4Pedqa6u1jnX1CSA1L']],
  files:'TreadWell-Vendor-Outreach-Template-v2.3 + settings per place',
  newplace:'Copy the settings file, change the organizations, dates, asks and map. Needs Gmail connected.'},
 {id:'photos',type:'component',group:'TreadWell',name:'Photo Picker',kick:'Pick the pictures',
  what:'Use this to review a WHOLE SET of listings (to swap a single picture on a page, use Photo Selector). One hero plus extras, pan and zoom, remove, add your own, credits. The crop frame always equals the card photo shape. v2.1 (Dec 12, 2026): a page can save picks for everyone instead of only in this browser; pasted photos are saved for Claude too. Without that setting it works exactly as v2.0.',
  status:'live',ver:'v2.1',date:'Dec 12, 2026',img:'shot',link:TW,
  used:[['Antigua trip planner (photo picks)','live, v2.1, saves for everyone',PLN],["Martha's Vineyard",'done, still on v2.0','https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N'],['TreadWell Antigua','uses Photo Selector instead (different job)','https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS'],['Boston','live, 0 real photos yet','https://claude.ai/artifact/SFHX4Pedqa6u1jnX1CSA1L']],
  files:'photo-picker.js v2.1 + photo-picker.css (shared) + photo-picker-settings-<place>.js per place. Master copy: Project YOU folder, _backups-2026-12-12-itinerary-mock',
  newplace:'Add one small settings file listing the activities and photo search words.'},
 {id:'backroom',type:'component',group:'TreadWell',name:'Back Room frame',kick:'Header and tabs',
  what:'The header, tab bar and tab order of every Back Room. Change a title or move a tab once, here, and it applies to every place.',
  status:'live',ver:'v1.1',date:'Nov 24, 2026',img:'shot',svg:svg.frame,link:TW,
  used:[["Martha's Vineyard",'done','https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N'],['Boston','live, v1.0','https://claude.ai/artifact/SFHX4Pedqa6u1jnX1CSA1L'],['Antigua','left alone','https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS']],
  files:'TreadWell-BackRoom-Frame-Template-v1.1 + settings per place',
  newplace:'Copy the settings file; edit tabs on the page is a preview, Copy order hands it to Claude to make official.'},

 {id:'daily',type:'tool',group:'Project YOU',name:'Daily Habits',kick:'The daily day',
  what:'The daily template your habit tracker draws from. Edit the day once and every day follows it.',
  status:'live',ver:'live',date:'',img:'shot',link:'daily-template.html',
  used:[['Daily Habit Tracker','live','daily-habit-tracker.html'],['Cue Cards','live','habit-cue-cards.html']],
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


 {id:'map',type:'template',group:'Shared',name:'Map Builder',kick:'One master map engine; every map is just data',
  what:'Anyone picks a place, then the map styles they want, and gets a map with every style to switch between, 18 real starter places to tick, and a list beside the map grouped by Places, Types of Places and Locations. Add places by search, by tapping the map, or by pasting a list. ONE master engine (map-engine-vX.js) runs every map, so changing it changes every map. Maps are saved to the database with short share links. Owner back room: styles, starter places, kinds, health lights, every map, and Release (preview on Antigua and Greenwich, then send live, with roll back). Replaces the Dec 19 Map Template (one engine, not two).',
  status:'live',ver:'v1.0',date:'Dec 20, 2026',svg:svg.map,link:'https://xrodgers28.github.io/ProjectYou/map-builder.html',
  used:[['Antigua, Dec 2026 (preview map)','live','https://xrodgers28.github.io/ProjectYou/map-builder.html#m=antigua'],['Greenwich (preview map)','live','https://xrodgers28.github.io/ProjectYou/map-builder.html#m=greenwich'],['Back room (owner)','live','https://xrodgers28.github.io/ProjectYou/map-room.html'],['Antigua Trip Planner, Map tab','own copy v2.1; moves onto Map Builder after the trip (after Dec 27, 2026)','https://claude.ai/artifact/D9nrtDdg5SZ5Uzk3WB7a7c'],['Old Map Template artifact','retired Dec 20, 2026, kept for reference','https://claude.ai/artifact/P1iLjZAeQjDXcGN1Z5nMLz']],
  files:'Site files: map-builder.html (tiny shell: reads back-room settings, loads the live engine; ?engine=next previews), map-engine-v1.0.js (the one master), mb-thumbs.js, mb-style-indigo.json, mb-style-charted.json, map-room.html (back room). Database: mb_maps (each map, data only, with a version number the engine upgrades on open), mb_settings (styles, starters, kinds, release). Free services: OpenFreeMap, EOX 2016 satellite, OpenTopoMap, Mapzen terrain tiles, OpenStreetMap search and Overpass.',
  newplace:'Nothing to copy. Open Map Builder, pick a place, pick styles. To change every map: publish map-engine-v1.1.js, set it as next, preview in the back room, then Send live.'},
 {id:'thumbnail-board',type:'template',group:'Shared',name:'Thumbnail Board',kick:'Small pictures, a title and one sentence',
  what:'A page of small pictures you take in at a glance: look, read the title, read one sentence. Each tab is one of four kinds. Browse shows pictures with sources. Choose has three places, the ideas, a Shortlist and Parked, with tiny buttons to move a card, an X to delete (and put back), a speech bubble for a comment, and a way to add your own. Names is a list of words to keep or remove. Look back is a plain record. Use as many tabs of each kind as you like. Thumbnails are 180 wide, the text is Source Sans, and both are single settings. A public board keeps taps in the visitor’s browser. A private one needs your sign-in and keeps everything in your account.',
  status:'live',ver:'v2.4',date:'Jan 2, 2027',svg:S('#eaf0f5',B,[0,1].map(function(r){return [0,1,2,3].map(function(i){var x=48+i*120,y=44+r*140;return '<rect x="'+x+'" y="'+y+'" width="104" height="68" rx="6" fill="'+['#2f6286','#e9b44c','#2f8f7a','#a04a6a'][(i+r)%4]+'" opacity=".8"/><rect x="'+x+'" y="'+(y+78)+'" width="70" height="9" rx="4" fill="'+B+'"/><rect x="'+x+'" y="'+(y+93)+'" width="100" height="6" rx="3" fill="'+B+'" opacity=".45"/><rect x="'+x+'" y="'+(y+104)+'" width="84" height="6" rx="3" fill="'+B+'" opacity=".45"/>';}).join('');}).join('')),link:'https://xrodgers28.github.io/ProjectYou/thumbnail-board.html',
  used:[['Sample board, made-up content','live','https://xrodgers28.github.io/ProjectYou/thumbnail-board.html'],['Mission 193: Travel Rituals (project), when signed in','live','https://xrodgers28.github.io/ProjectYou/travel-rituals.html']],
  files:'Site files: thumbnail-board.js (the master: how it works), thumbnail-board.css (the master: how it looks), thumbnail-board.html (the sample page), thumbnail-board-settings.js (the sample settings), fonts folder. First board: travel-rituals.html and travel-rituals-settings.js, with its content in the private table travel_style.',
  newplace:'Copy thumbnail-board.html and thumbnail-board-settings.js under new names, point the page at its settings, then change the words, the key and the pictures. To change every board at once, change the two master files only.'},
 {id:'text-blast',type:'template',group:'Shared',name:'Text Blast',kick:'One message, many people, each sent by name',
  what:'Pick from a few ready messages, edit the words, and tick who gets it. Every person has their own text you can change before it goes. Nothing is sent from the page: when it looks right you tell Claude, who sends each text one at a time and adds it to the Social Log.',
  status:'live',ver:'v1.0',date:'Jan 2, 2027',svg:S('#eaf0f5',B,[0,1,2].map(function(i){return '<rect x="50" y="'+(62+i*82)+'" width="26" height="26" rx="6" fill="'+(i<2?B:'#fff')+'" stroke="'+B+'" stroke-width="3"/><rect x="92" y="'+(68+i*82)+'" width="'+(110-i*18)+'" height="14" rx="7" fill="'+B+'" opacity=".45"/>'+(i<2?'<rect x="250" y="'+(44+i*82)+'" width="260" height="62" rx="18" fill="#1a6fcb"/><rect x="270" y="'+(62+i*82)+'" width="200" height="9" rx="4" fill="#fff"/><rect x="270" y="'+(80+i*82)+'" width="'+(130+i*30)+'" height="9" rx="4" fill="#fff" opacity=".7"/>':'');}).join('')),link:'https://claude.ai/artifact/ACzFyGc7VFBdsC2CwXSeZT',
  used:[['Sample, made-up people','live, private','https://claude.ai/artifact/ACzFyGc7VFBdsC2CwXSeZT'],['Happy New Year texts, 2027','live, private','https://claude.ai/artifact/EmDjog3caEK6ixWzT7Jxsb']],
  files:'index.html (shared: look and function) + settings.js (one per text blast). Master copy: Claude project files, text-blast-template folder.',
  newplace:'Ask Claude for a new text blast and say the occasion. Only the settings file changes: the title, the messages and the people.'},
 {id:'travel-style',type:'template',group:'Mission 193',name:'How I Travel (Travel Style Questionnaire)',kick:'How do you like to travel? Tick, rank, get a plan',
  what:'A guest, friend or family member taps what fits and puts it in order, and a short plan of how they like to travel writes itself beside the questions. Ranking works by dragging or with arrows. Not ready? Tap “I don’t know yet” or “Not a priority now” and the question is parked. Every answer can be marked Sure, Leaning or Could change, and changed later. Guests need no sign-in: answers stay in their own browser until they copy a link and send it. The guest version holds none of the owner’s answers. When the owner is signed in, the same page opens their own private version, saved to their account.',
  status:'live',ver:'v1.10',date:'Dec 27, 2026',svg:S('#f8f0e2','#8a5a12',[0,1,2].map(function(i){return '<circle cx="110" cy="'+(95+i*80)+'" r="24" fill="#8a5a12" opacity="'+(1-i*.25)+'"/><rect x="160" y="'+(80+i*80)+'" width="'+(300-i*70)+'" height="30" rx="15" fill="#8a5a12" opacity="'+(1-i*.25)+'"/>'}).join('')),link:'https://xrodgers28.github.io/ProjectYou/travel-style.html#guest',
  used:[['Guest version, ready to send','live','https://xrodgers28.github.io/ProjectYou/travel-style.html#guest'],['Mission 193: How I Travel (yours, when signed in)','live','https://xrodgers28.github.io/ProjectYou/travel-style.html']],
  files:'Site files: travel-style.html (the template: look and function only), travel-style-settings.js (the guest questions and words). Database, owner only: travel_style (settings, answers, and one dated copy of the answers per day).',
  newplace:'For a new audience, copy travel-style-settings.js, change the questions, words and key, and point a copy of the page at it. To change how every version works or looks, change travel-style.html only.'},
 {id:'planner',type:'template',group:'Family Planning',name:'Itinerary Planner',kick:'The whole trip site',
  what:'The whole multi-page trip planner and the master template for every future trip, built first for Antigua Dec 2026. Every page shares one style, one status vocabulary, one Edit pencil and one Tell Claude button, and reads where things are from one places file. See How the Trip Planner fits together below.',
  status:'live',ver:'v3.3',date:'Dec 13, 2026',img:'',svg:svg.planner,link:PLN,
  used:[['Antigua Dec 2026','live: Itinerary, Trip Calendar, Accommodation, Activities (Shortlist, Hike Research, Photo selector), Restaurants (Shortlist, Research, Compare, Email), Destination Inspo, Map, Sources and Settings. Still coming: TreadWell Antigua',PLN]],
  files:'Planner artifact: index.html (frame) + settings/trip.js; shared every page: claude-bridge.js v1.2, trip-core.js v1.1, planner-kit.js v1.0, trip-pages.css, star-map.js v1.1, color-pane-template.js, settings/looks.js; one places file: settings/places.js. Page shells and their settings files are listed in the map below. Dated copies of every shell and settings file: CoWork / _Global Assets / Templates (Trip-*).',
  newplace:'Run Start a trip. Claude copies the shared files and page shells once, then writes the new trip\'s settings files only (trip, places, and one per page).'},
 {id:'pl-wizard',parent:'planner',type:'template',group:'Family Planning',name:'Start a trip',kick:'New trip wizard',
  what:'v1.6 (Dec 13, 2026): where and when, tell me about the trip, anything booked, a few details for the pages (listing link, pet, dinners, local time zone), which pages, done. Saves to the trips table with the list of every shell and settings file the trip gets, then hands you the message that builds it.',status:'live',files:'Start a trip artifact + trips table (wizard_answers, planner)',plug:'',link:'https://claude.ai/artifact/Tr49tU3Xyunmcvsq4Yi2wP'},
 {id:'pl-itin',parent:'planner',type:'template',group:'Family Planning',name:'Itinerary',kick:'Trip timeline',
  what:'v3.3 (Dec 13, 2026). Flights, stay and car as cards, then a day-by-day timeline. Every item says its status in a word and a mark, has an Edit pencil, and Done ticks and answers save for everyone; answers land in the one inbox. New trip email is checked on every open.',status:'live',files:'itinerary.html (shared) + itinerary-settings-antigua.js (one per trip)',plug:'',link:PLN},
 {id:'pl-cal',parent:'planner',type:'template',group:'Family Planning',name:'Trip Calendar',kick:'Day-by-day calendar',
  what:'v3.4 (Dec 13, 2026): status words on blocks, drive times from the places file, Tell Claude replaces the mic button. Earlier: ticked Itinerary items or everything; Activities Yes picks placed by day and time; tap a block to recolor, re-icon or rename it (Calendar edit pane) or take it off; layers and undo. All saves for everyone.',status:'live',files:'calendar.html (shared) + color-pane-template.js + color-pane-settings-antigua.js (one per trip)',plug:'Calendar edit pane',link:PLN},
 {id:'pl-stay',parent:'planner',type:'template',group:'Family Planning',name:'Accommodation',kick:'Where you stay',
  what:'Live Dec 13, 2026 (v3.0). Big photo, check-in and check-out, beds, amenities, safety notes from the listing, a shared Ask the host checklist, nearby places and a star map.',status:'live',files:'accommodation.html (shared) + settings/stay.js (one per trip)',plug:'Star map',link:PLN},
 {id:'pl-act',parent:'planner',type:'template',group:'Family Planning',name:'Activities',kick:'Things to do',
  what:'v3.8 (Dec 13, 2026). Ranked shortlist with photos, costs, reviews, star maps and drive times. Edit pencil on every row and band, Add to calendar (the no-drag way in), and cards instead of the wide table on a phone.',status:'live',files:'activities.html (shared) + settings/activities.js (one per trip)',plug:'',link:PLN},
 {id:'pl-hike',parent:'planner',type:'template',group:'Family Planning',name:'Hike Research',kick:'Trails',
  what:'Rebuilt Dec 13, 2026 as a second list on the Activities shell (activities.html?list=hikes): top 12 AllTrails hikes with AllTrails photos, rating, distance, climb, star map, drive time from the villa, Open in AllTrails, sort shortest or longest first, 1st choice and runners-up. Draggable onto the Trip Calendar.',status:'live',files:'activities.html (shared shell) + settings/hikes.js (one per trip)',plug:'',link:PLN},
 {id:'pl-photos',parent:'planner',type:'template',group:'Family Planning',name:'Photos',kick:'Picture library',
  what:'v2.1 (Dec 13, 2026) wears the planner style. Rebuilt Dec 13, 2026 as Photo selector v2.0 on the TreadWell Photo Picker template v2.1: Hero plus extras per activity and hike, pan and zoom, paste your own, Google Images searches. Picks save for everyone and the Hero shows on Activities, Hikes and the Calendar.',status:'live',files:'photos.html + photo-picker.js and photo-picker.css (template v2.1, unchanged) + settings/photos.js (one per trip)',plug:'',link:PLN},
 {id:'pl-short',parent:'planner',type:'template',group:'Family Planning',name:'Restaurant Shortlist',kick:'Where to eat',
  what:'v3.2 (Dec 13, 2026): Edit pencil on every row and band (looks shared with Research), spots and checked drive times from the places file. Restaurants v3.0: booked dinners plus the restaurant Shortlist with hours, contacts, photos, shared notes, and a Research shade per restaurant (score, praised, what to order, before you go, sources, star map).',status:'live',files:'shortlist.html (shared) + settings/shortlist.js, settings/research.js and settings/research-content.js (one per trip)',plug:'Restaurant research shade, Star map',link:PLN},
 {id:'pl-res',parent:'planner',type:'template',group:'Family Planning',name:'Restaurant Research and Email',kick:'Ask for a table',
  what:'v3.1 (Dec 13, 2026): Edit pencil on every restaurant card. The Research, Compare and Email pages under Restaurants. Research lists suggestions, Compare puts places side by side, and Email builds the Ask for a table message to copy. Gmail drafts are made by Claude on request; nothing sends without your tap.',status:'live',files:'research.html + research-render.js (shared) + settings/research.js and settings/research-content.js (one per trip)',plug:'Restaurant research shade, Reservation email',link:PLN},
 {id:'pl-inspo',parent:'planner',type:'template',group:'Family Planning',name:'Destination Inspo',kick:'Little notes and unique places',
  what:'Live as a Preview since Dec 13, 2026: 58 short fact cards in 10 themes with credited photos and a source link on each; hearts save for everyone.',status:'live',files:'inspo.html + settings/inspo.js (one per trip) + trip-pages.css (shared)',plug:'',link:PLN},
 {id:'pl-map',parent:'planner',type:'template',group:'Family Planning',name:'Map',kick:'Trip map (also its own template: Map)',
  what:'Live as a Preview since Dec 13, 2026: our own drawn island map (no online tiles) with numbered pins, a close-up of English Harbour and drive times from the villa (5 checked on Google Maps, the rest estimates).',status:'live',files:'map.html + settings/map.js (words only) + settings/places.js (every spot, one per trip) + star-map.js (shared)',plug:'',link:PLN},
 {id:'pl-src',parent:'planner',type:'template',group:'Family Planning',name:'Sources',kick:'Where facts came from',
  what:'Live as a Preview since Dec 13, 2026: every website used, grouped by page, plus where each confirmation lives (no codes).',status:'live',files:'sources.html + settings/sources.js (one per trip)',plug:'',link:PLN},
 {id:'pl-set',parent:'planner',type:'template',group:'Family Planning',name:'Settings',kick:'Trip settings',
  what:'Live as a Preview since Dec 13, 2026: trip basics, tab order and hidden tabs, and colors with the Color coding Edit pane; saves for everyone and the frame falls back to the trip file if it is missing.',status:'live',files:'settings.html + settings/settings.js (one per trip); the frame reads the shared trip/settings',plug:'',link:PLN},
 {id:'pl-tw',parent:'planner',type:'template',group:'Family Planning',name:'TreadWell: Antigua',kick:'Purposeful travel pages',
  what:'Still coming: shows a Coming soon page in the live planner (Dec 13, 2026). Was: Explore Activities, Activities Table and Vendor Outreach for Antigua. Already registered under TreadWell.',status:'tobuild',files:'tw/ pages in the Antigua artifact',plug:'',link:''},
 {id:'photosel',type:'component',group:'Family Planning',name:'Photo Selector',kick:'Swap any picture',
  what:'Use this to swap ONE picture on a page (to review a whole set of listings, use TreadWell Photo Picker). Tap any picture to swap it: paste, choose a file, drop one in, or pick from photos already on the page. Zoom and drag to frame it, and each picture can go back to the original.',
  status:'live',ver:'v1.2',date:'Nov 29, 2026',img:'shot',svg:svg.photosel,link:ANT,
  used:[['Antigua Family Activity List: Activities, Itinerary and Restaurants pages','live, v1.2']],
  files:'photo-selector.js + photo-selector-settings-*.js (one per page)',
  newplace:'Copy a settings file, change the prefix and frame shape, add the two script tags, call PS.open(...) when a picture is tapped. Pictures save on this device; add a share setting (as the Restaurants settings file does) to save them for everyone.'},
 {id:'calpane',type:'component',group:'Family Planning',name:'Calendar edit pane',kick:'Color, icon and name',
  what:'One pane that recolors, re-icons and renames anything on a page: a calendar block, a to-do header, a card, a pill. Colors, your own saved colors, eyedropper, icon, rename and back to original. Each page only adds a small settings file.',
  status:'live',ver:'v1.0',date:'Nov 29, 2026',img:'shot',svg:svg.calpane,link:ANT,
  used:[['Test page','built, works'],['Antigua calendar','live','antigua-calendar.html'],['Todays Tasks headers','live','index.html']],
  files:'CoWork / _Global Assets / Templates: ColorPane-Template, Shared-Palette, Settings-CalendarBlock, Settings-Header, Demo (all v1.0, Nov 29, 2026)',newplace:'Load the template and shared colors, add one settings file, call open when something is tapped. Antigua carries an exact copy of the template plus its own settings file; the nightly check flags it if the copy drifts. Picked over the Calendar edit pane test (calendar-edit-pane.js, retired, kept) on Nov 29, 2026.'},
 {id:'petpickup',type:'component',group:'Family Planning',name:'Pet pickup',kick:'Dog pickup and drop-off',
  what:'Drag the Zingo pickup or drop-off chip from the side panel onto a day and it lands at the time you drop it. A little dog emoji and a one-line note for when a pet is picked up and dropped off. Two small dog blocks land on the calendar grid at the pickup time and the drop-off time (each with its own date), and a Pet pickup card in the side panel holds the name, emoji, dates and times. Any calendar can switch it on or off.',
  status:'live',ver:'v1.0',date:'Nov 29, 2026',img:'shot',svg:svg.petpickup,link:ANT,
  used:[['Antigua trip planner','no longer used (dropped from the rebuilt planner, Dec 13, 2026)'],['Todays Tasks calendar','not yet'],['TreadWell calendar','not yet']],
  files:'pet-pickup-template.js (master on the Project YOU site) + pet-pickup-settings-<place>.js. Antigua carries an exact copy of the template plus pet-pickup-settings-antigua.js.',
  newplace:'Load the template and a settings file, call PYPetPickup.create(...), mount it in the side panel, and add blocksForDay(date) to each day column when the grid draws. Saved on this device, and in the page storage where the page has one.'},
 {id:'shade',type:'component',group:'Family Planning',name:'Restaurant research shade',kick:'Window shade',
  what:'The Research from TripAdvisor and OpenTable shade that opens under a shortlisted restaurant: scores, praised and criticized, what to order, before you go, recent reviews, photos.',
  status:'live',ver:'live',date:'',img:'shot',svg:svg.shade,link:ANT,
  used:[['Restaurant Shortlist','live',PLN]],
  files:'Antigua Dec 2026 artifact, shortlist.html and research.html',newplace:'Built by hand for each shortlisted restaurant today.'},
 {id:'resmail',type:'component',group:'Family Planning',name:'Reservation email',kick:'Ask for a table',
  what:'The restaurant reservation email, with a no-set-time option and a single backup night. Sent list drag-reorders.',
  status:'live',ver:'live',date:'',img:'shot',svg:svg.email,link:ANT,
  used:[['Antigua research and email page','live',PLN]],
  files:'Antigua Dec 2026 artifact, research.html',newplace:''}
];
window.COMPONENTS_META={version:'v1.63',updated:'Jan 2, 2027'};
/* How the Trip Planner fits together (living map, v1.0, Dec 13, 2026). Update this list whenever a page, shared file or
   settings file changes; components.html draws the map from it. shared: files every page loads; each page lists the
   per-trip settings it reads and the shared saved data it writes. */
window.TRIP_FITS={checked:'Dec 13, 2026',example:PLN,
 flow:[['Start a trip','You answer a few screens; the answers and the build list save to the trips table.'],['Claude builds','Copies the shared files and page shells once, writes the trip\'s settings files.'],['The planner','One frame with a tab per page. Every page shares the same style, Edit pencil and Tell Claude button.'],['Saved for everyone','Picks, ticks, looks and notes save to the planner\'s shared storage, so the family sees the same thing.']],
 shared:[['claude-bridge.js','Loads first on every page and brings in the rest'],['settings/trip.js','The trip: key, place, dates, people, time zone'],['settings/places.js','Every spot and drive time, in one file'],['trip-core.js','Status words and marks, messages, the inbox'],['planner-kit.js','Tell Claude button, Edit pencil, photo chooser (tap any photo)'],['trip-plan.js','Plan check, drive and Leave by times, fill-the-gap ideas (Today, Itinerary, Before you go, Trip pack, Family)'],['trip-pages.css','The planner style: fonts, colors, version badge'],['Color coding Edit pane','color-pane-template.js + settings/looks.js']],
 pages:[
  ['Itinerary','itinerary.html',['itinerary-settings'],['places','trip-plan'],['itin_done','inbox','trip/looks','trip/photos']],
  ['Today','today.html',['itinerary-settings','settings/hikes.js','settings/shortlist.js'],['places','trip-plan'],['events','trip/votes']],
  ['Trip Calendar','calendar.html',['settings/calendar.js','pet pickup settings','settings/activities.js','settings/hikes.js'],['places'],['events','trip/pet','trip/palette','inbox']],
  ['Accommodation','accommodation.html',['settings/stay.js'],[],['trip/stay','inbox']],
  ['Activities','activities.html',['settings/activities.js','settings/shade.js'],['places','star map'],['trip/activities','trip/looks','trip/photos','events','inbox']],
  ['Vendor Outreach','outreach.html',['settings/outreach.js'],[],['trip/outreach']],
  ['Hike Research','activities.html?list=hikes',['settings/hikes.js'],['places','star map'],['trip/hikes','trip/looks','events','inbox']],
  ['Photo selector (the one photo tool)','photos.html',['settings/photos.js','settings/activities.js','settings/hikes.js','itinerary-settings','settings/research-content.js'],[],['photos/picks-activities','trip/photos','inbox']],
  ['Restaurant Shortlist','shortlist.html',['settings/shortlist.js','settings/research.js','settings/research-content.js'],['places'],['trip/shortlist','trip/looks','inbox']],
  ['Research, Compare, Email','research.html',['settings/research.js','settings/research-content.js'],['places'],['trip/looks','inbox']],
  ['Destination Inspo','inspo.html',['settings/inspo.js'],[],['trip/inspo','inbox']],
  ['Map','map.html',['settings/map.js','settings/basemap.json','img/map/terrain.jpg','img/map/satellite.jpg'],['places'],['inbox']],
  ['Family votes','votes.html',['itinerary-settings'],['trip-plan'],['trip/votes']],
  ['Notes to Claude','inbox.html',[],[],['inbox']],
  ['TreadWell Antigua','treadwell.html',['settings/treadwell.js'],[],['trip/votes']],
  ['Before you go','checklist.html',['settings/checklist.js','itinerary-settings'],['trip-plan'],['trip/checklist']],
  ['Trip pack','pack.html',['settings/pack.js','itinerary-settings'],['places','trip-plan'],[]],
  ['Sources','sources.html',['settings/sources.js'],[],['inbox']],
  ['Settings','settings.html',['settings/settings.js'],[],['trip/settings','inbox']]
 ]};
})();
