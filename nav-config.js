/* Dec 30 2026: my-sign-in.js makes the page helpers use Scott's saved sign-in. Loaded here once for every page that does not already load it in its head. */
if(!window.__mySignIn && document.readyState==='loading') document.write('<script src="my-sign-in.js?v=1.0"><\/script>');
/* Master nav config for Project YOU.
   Edit THIS file to change the top navigation on every page.
   - A group key must match the grey label text in the nav (e.g. "Operating System").
   - Each item is either a plain link {label, href}
     or a dropdown {label, children:[{label, href}, ...]}.
   - Any item can be given a "children" list to turn it into a sub-nav. */
window.NAV_CONFIG = {
  /* Sep 6 2026, Scott: the input system became two pages. "Staging Area" in the
     bar now opens Scott's Call (everything waiting on him); Claude's List sits
     beside it (everything waiting on Claude). All ToDos and Midnight Run came
     off the bar; both old pages stay reachable from the "previous versions"
     line at the bottom of the new pages. Calendar moved into this group so the
     grey CALENDAR label could go. */
  "To Do List": [
    /* Nov 25 2026, Scott: Todays Tasks gets a drop-down to Staging Area, Task Library and Project Dashboard. */
    { "label": "Todays<br>Tasks", "href": "index.html", "children": [
      /* Dec 5 2026, Scott: the drop-down must match the tabs on the Todays Tasks page, same names, same order (Today is the parent itself). AI Assistant added; "Project Dashboard" is "Projects Dashboard". */
      /* Dec 26 2026, Scott: Master plan sits beside Today, in the tabs and here. Jan 2 2027: it lives inside Project YOU now. The tab row itself is in tabs-nav.js. */
      { "label": "Master plan", "href": "master-plan.html" },
      { "label": "AI Assistant", "href": "ai-assistant.html" },
      { "label": "Staging Area", "href": "inbox.html" },
      { "label": "Task Library", "href": "task-library.html" },
      { "label": "Projects Dashboard", "href": "projects-dashboard.html" }
    ] },
    /* Oct 9 2026, Scott, nav simplification: Staging Area (scotts-call.html) and Claude's List
       (claudes-list.html) came off the bar. Both pages still work. Moving the links switched nothing off
       (three idle background jobs were paused separately). They now sit on Mission Control, Launch tab, Tools & pages, next to All ToDos. */
    { "label": "Calendar", "href": "calendar.html" },
    /* Nov 25 2026, Scott: Projects is its own item in the bar, right after Todays Tasks and Calendar. The board moved here from the Cue Cards page. */
    /* Nov 25 2026, Scott: the Projects drop-down is his full project list, in his order. */
    { "label": "All Projects", "href": "projects.html", "children": [
      /* Dec 24 2026, Scott: this menu is how he gets to every site he has built. Add each new site here AND in
         PROJ_LINKS on projects.html. The deleted Antigua site and the old single-page Boston link came out. */
      { "label": "TreadWell", "href": "treadwell.html" },
      { "label": "TreadWell: Launch Plan", "href": "treadwell-launch.html" },
      { "label": "TreadWell: Antigua Back Room", "href": "https://claude.ai/artifact/L9MU3CbtSgBkFRPmCRgqrS" },
      { "label": "TreadWell: Boston Back Room", "href": "https://claude.ai/artifact/Kap86f9YwRM3MGbmt2rMZZ" },
      { "label": "TreadWell: MV Back Room", "href": "https://claude.ai/artifact/A23yRyxMFDofStBkVMRr1N" },
      { "label": "TreadWell: New York Back Room", "href": "https://claude.ai/artifact/HZAZBvkhzbDGpuWa47xqft" },
      { "label": "TreadWell: Explore Boston", "href": "https://claude.ai/artifact/2J3jKCpvcDegJMrAzRVPrn" },
      { "label": "TreadWell: Explore MV", "href": "https://claude.ai/artifact/4RdfJXMz86kNPXPQXEQfvs" },
      { "label": "TreadWell: Explore New York", "href": "https://claude.ai/artifact/JzmfgTTeW9LJNAQAcAzLJP" },
      { "label": "Trip Planning Wizard (Master)", "href": "https://claude.ai/artifact/6b3QwzbAZRcxYGW7sPgyAz" },
      { "label": "California Trip Planner", "href": "https://claude.ai/artifact/6b3QwzbAZRcxYGW7sPgyAz#t-california-jgk-home" },
      { "label": "Antigua Trip Planner", "href": "https://claude.ai/artifact/D9nrtDdg5SZ5Uzk3WB7a7c" },
      { "label": "Map Builder", "href": "map-builder.html" }
    ] }
  ],
  /* Calendar (Aug 29 2026, Scott). ONE slot in the top bar, in line with the
     sub-nav principle: the bar holds sections, and the two ways of looking at
     the calendar - the running list and the week grid - are a tab strip on the
     page itself, built from CAL_NAV further down this file. */
  /* Sep 6 2026: emptied, the link lives in To Do List now. An empty group is
     hidden by the tidy-up at the bottom of this file. */
  "Calendar": [],
  "Habit Modules": [
    /* Oct 8 2026, Scott, nav clean-up: "Cue Cards" renamed Habit Cue Cards; Cue Card Library came off the bar
       (cue-card-library.html still exists, just not linked here); the Week in Review, now called Habit Dashboard,
       moved here to sit right after the Daily Habit Tracker. */
    { "label": "Habit Cue<br>Cards", "href": "habit-modules.html" },
    { "label": "Daily Habit<br>Tracker", "href": "daily-habit-tracker.html" },
    /* Nov 28 2026, Scott: Fill the Gaps drops from the Habit Dashboard, because it is what feeds the
       Daily Routine of a Creative banner on that page. Tapping Habit Dashboard still opens the dashboard. */
    { "label": "Habit<br>Dashboard", "href": "weekly-review.html", "children": [
      { "label": "Fill the Gaps", "href": "gap-filler.html" }
    ] }
    /* Oct 8 2026, Scott: Compass Time folded into Habit Worksheets (counts-toward-totals tick, minutes, Compass point = the sheet). The page stays only as a redirect. */
    /* Nov 12 2026, Scott: Environmental Health came off the main bar. It lives on the Habit Cue Cards board as a card, and on Mission Control. */
  ],
  /* Sep 3 2026, Scott. Two items left this group. Food Log moved to LISTS, where
     it is now the fifth tab. Intrinsic Capacity came off the bar entirely and is
     reached from Mission Control. What is left is the hub and the wheel. */
  "Quantified Self": [
    /* Nov 12 2026, Scott: Time Bandit Wheel moved under YouMatics and is called Time Bandit Wheel 2. YouMatics
       itself still opens its page when tapped; the small menu drops from it (an item with BOTH href and children). */
    /* Nov 14 2026, Scott: Cue Cards (now Habit Cue Cards), Stack Builder (now under Editors) and Coffee Days (now Life Logging) came out of YouMatics because they appear in other sections. */
    { "label": "YouMatics", "href": "qs-dashboard.html", "children": [
      { "label": "YouMatics Dashboard", "href": "ym-dashboard.html" },
      { "label": "Time Bandit Wheel 2", "href": "time-bandit-wheel-v2.html" },
      { "label": "Time Bandit Wheel (original)", "href": "index.html#wheel" },
      { "label": "Habits Tracker", "href": "qs-log.html" },
      { "label": "Clarity Compass", "href": "qs-wheel.html" },
      { "label": "Life Snapshot", "href": "life-snapshot.html" },
      { "label": "Travel Dashboard", "href": "where-ive-been.html" },
      { "label": "Decade View", "href": "decade.html" },
      { "label": "Winners and Losers", "href": "winners-losers.html" },
      { "label": "Similar Projects", "href": "similar-projects.html" }
    ] }
    /* Oct 8 2026, Scott: the end-of-week review (now "Habit Dashboard") moved to Habit Modules, right after the Daily Habit Tracker. */
    /* Oct 8 2026, Scott: the old wheel (index.html#wheel) came off this bar and now sits under Maps & Diagrams
       (see MAPS_NAV) and on Mission Control. The v2 page took over the name "Time Bandit Wheel" here. */
    /* Nov 12 2026: Time Bandit Wheel came off the bar here (see YouMatics above). */
  ],
  /* Displayed as LISTS - see NAV_GROUP_RENAME below. The key stays "Parking Lot"
     because that string is baked into every page's markup and is what navpatch
     matches on. Aug 24 2026, Scott. */
  "Parking Lot": [
    /* Nov 14 2026, Scott: All Lists is now LIFE LOGGING (things that actually happened). Same page address
       (all-lists.html) so no link breaks. Asa Activities moved under Travel, Coffee Days came over from YouMatics,
       and Bucket List sits LAST (Decision Review answer). Booze Log keeps the name set by another chat today. Dec 2 2026: Booze Log merged into the Sober Curious calendar; nav now points there. */
    /* Nov 30 2026, Scott: Year In Review (year-in-review.html) joins Life Logging, just above Bucket List, which stays last. */
    /* Dec 1 2026: Annual Calendar (annual-calendar.html) joins Life Logging under Year In Review. */
    /* Dec 2 2026, Scott: Year in Pictures (year-in-pictures.html), the museum-grid page he is exploring, sits under Year In Review. */
    { "label": "Life Logging", "href": "all-lists.html", "children": [
      { "label": "Connections", "href": "connections.html" },
      { "label": "Movies", "href": "movies.html" },
      { "label": "Coffee Days", "href": "coffee-days.html" },
      { "label": "Food Log", "href": "food-log.html" },
      { "label": "Sober Curious Log", "href": "annual-calendar.html?cat=sober" },
      { "label": "Year In Review", "href": "year-in-review.html" },
      { "label": "Year in Pictures", "href": "year-in-pictures.html" },
      { "label": "Annual Calendar", "href": "annual-calendar.html" },
      /* Dec 27 2026, Scott: Modes of Transport moved out of Mission 193 into Life Logging. Same page, same address. */
      { "label": "Modes of Transport", "href": "modes-of-transport.html" },
      /* Dec 30 2026, Scott: Asa Activities moved out of Mission 193 into Life Logging. Same page, same address. */
      { "label": "Asa Activities", "href": "asa-activities.html" },
      { "label": "Bucket List", "href": "my-bucket-list.html" }
    ] }
  ],
  /* Sep 3 2026, Scott: "travel list should be removed from main nav, it already
     sits in Where I've Been." The Travel slot is gone from the top bar. The three
     travel pages still link to each other through the TRAVEL_NAV strip below, and
     the way in from the bar is Mission Control, which carries a card for each. */
  /* Style Guide moved OUT of here into Mission Control, Sep 3 2026 (Scott).
     Sub-nav principle: the top bar holds sections, and the Style Guide is a
     thing you look up rather than a place you go, so it lives as a card on
     mission.html under "Maps & dashboards". Do not put it back in the bar. */
  /* Nov 12 2026, Scott: Travel is back in the main bar (it came off Sep 3). One slot, same as the old Lists pattern:
     it opens the Travel Log, and the Travel tab strip (TRAVEL_NAV below) carries Where I've Been, Future Travel
     and Safari Log. The small grey word above is hidden (see NAV_GROUP_RENAME). */
  "Travel": [
    /* Dec 27 2026, Scott: the section is now called Mission 193 (was Travel). Only the words changed: the page address stays travel.html,
       and the group key "Travel" stays because navpatch matches on it. Travel Log, Travel Charges and Travel Badges keep their own names. */
    /* Dec 29 2026, Scott picked "The new home page" for what opens first; it was travel.html, which is now Dashboard in the list below. */
    /* Dec 30 2026, Scott: the drop-down is now grouped by room. The rooms and their sections are listed once, in M193_ROOMS further down,
       and drawn from there. The flat list below is kept as it was on Dec 29, 2026, as the fallback if that list cannot be read. */
    { "label": "Mission 193", "href": "mission-193-home.html", "m193": true, "children": [
      /* Dec 30 2026, Scott: Mission 193 Home, the magazine front page with a globe and a road view. */
      { "label": "Mission 193 Home", "href": "mission-193-home.html" },
      { "label": "Dashboard", "href": "travel.html" },
      { "label": "Where I've Been", "href": "where-ive-been.html" },
      /* Dec 13 2026, Scott: Country Board (Mission 193), one tile per UN country, sits next to Where I've Been and reads the same list. */
      { "label": "Country Board", "href": "country-board.html" },
      /* Dec 25 2026, Scott: Story Routes (Mission 193), the 20 story trips on a tap-to-open map, sits next to the Country Board. */
      { "label": "Story Routes", "href": "story-routes.html" },
      { "label": "What Fits in 2027", "href": "what-fits-2027.html" },
      /* Dec 27 2026, Scott: How I Travel (Mission 193), the ranked travel style questions and the plan they write. */
      { "label": "How I Travel", "href": "travel-style.html" },
      /* Dec 27 2026, Scott: The Price of 193 (Mission 193), the ongoing cost research. */
      { "label": "The Price of 193", "href": "price-of-193.html" },
      /* Dec 29 2026, Scott: Points and Cards (Mission 193, in the Plan room of the new layout), cards, miles, status and end dates. His data is Scott-only in the database. */
      { "label": "Points and Cards", "href": "points-and-cards.html" },
      /* Jan 1 2027, Scott: The Fare Desk (Mission 193, in Plan), flight deals from New York to the countries left. The small box on the three home views opens it. */
      { "label": "The Fare Desk", "href": "fare-desk.html" },
      /* Jan 1 2027, Scott: M193 Creative Project (Mission 193, in the 193 Charter), working name Travel Rituals, souvenir ideas for every country. His data is Scott-only in the database. */
      { "label": "Travel Rituals (project)", "href": "travel-rituals.html" },
      /* Jan 1 2027, Scott: Traveling Tribes (Mission 193, in the 193 Charter), the chart of groups that travel together, by theme. His data is Scott-only in the database. */
      { "label": "Traveling Tribes", "href": "traveling-tribes.html" },
      /* Dec 27 2026, Scott: Inspiring Stories (Mission 193), every inspiring traveler in one easy to reach place. */
      { "label": "Inspiring Stories", "href": "inspiring-stories.html" },
      /* Dec 28 2026, Scott: My Positive Footprint (Mission 193), one dot per country where he left something good. TreadWell shows the same list. */
      { "label": "My Positive Footprint", "href": "positive-footprint.html" },
      { "label": "Future Travel", "href": "future-travel.html" },
      { "label": "Safari Log", "href": "safari-log.html" },
      { "label": "Travel Log", "href": "travel-log.html" },
      /* Nov 30 2026, Scott: Travel Charges, card charges from Monarch tagged as his, work, Max's, family or not travel. Tags save to the database so he never tags the same charge twice. */
      { "label": "Travel Charges", "href": "travel-charges.html" },
      /* Nov 14 2026, Scott: Travel Badges (Travel set, Give-back set, ladders) lives under Travel. */
      { "label": "Travel Badges", "href": "badges.html" }
    ] }
  ],
  /* Nov 12 2026, Scott: Editors is ONE dropdown in the bar. Habit Worksheets, Stack Builder and Daily Habits
     are nested inside it, in that order. Habit Worksheets came out of Habit Modules (it lives here only).
     The small grey group word is hidden (see NAV_GROUP_RENAME) because it would only repeat the button. */
  "Editors": [
    { "label": "Editors", "href": "editors.html", "children": [
      { "label": "Habit Worksheets", "href": "habit-worksheets.html" },
      { "label": "Stack Builder", "href": "stack-builder.html" },
      { "label": "Daily Habits", "href": "daily-template.html" },
      /* Nov 26 2026, Scott: the TreadWell Recon platform list moved out of the card
         and into the database, so it needs a page he can edit it on. */
      { "label": "Recon Platforms", "href": "recon-editor.html" },
      /* Nov 27 2026, Scott: the Brain page (what Claude has learned about sorting and tagging tasks) lives under Editors. */
      { "label": "Brain", "href": "brain.html" },
      /* Nov 29 2026, Scott: what used to be called templates are now called components. ONE Editors item: the Components page (thumbnails and info for each, Photo Selector included). Another chat had added "Templates" (templates.html) the same day; merged here so there is a single entry. */
      { "label": "Templates & Components", "href": "components.html" },
      /* Dec 27 2026, Scott: How I Travel is a template, listed here under Editors with its Mission 193 tag. It also keeps its Mission 193 tab. */
      { "label": "How I Travel · Mission 193", "href": "travel-style.html" },
      /* Nov 30 2026, Scott: one Automation Dashboard for every data source and scheduled job (Switchboard, By page, Jobs, Automated Tracking as the classic view). */
      { "label": "Automation Dashboard", "href": "automation-dashboard.html" }
    ] }
  ],
  "Operating System": [
    /* Oct 8 2026, Scott: Automated Tracking came off the bar and now sits on Mission Control (Launch tab, Tools & pages). */
    /* Sep 3 2026, Scott. Import moved to Mission Control and Guardrails moved to
       the Docs Library, so neither needs a slot in the bar any more. */
    /* Oct 8 2026, Scott: Cheat Sheet and Docs Library folded into Mission Control
       as tabs, so neither has a slot in the bar any more. Their old addresses
       (cheat-sheet.html, library.html) are stand-ins that redirect to the tab. */
    { "label": "Maps &amp;<br>Diagrams", "href": "maps.html" },
    { "label": "Mission<br>Control", "href": "mission.html" },
    /* Oct 10 2026, Scott: Chat Dashboard sits next to Mission Control. */
    { "label": "Chat<br>Dashboard", "href": "chat-dashboard.html" },
    /* Oct 6 2026, Scott: Presentation Mode goes in the main nav. Builds and
       presents the Project YOU talk from live pages plus classic slides.
       Oct 8 2026, Scott: show it as a small projector-screen icon, no words.
       The name stays as the hover tooltip and the screen-reader label. */
    { "label": "<svg class=\"pn-ico\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" role=\"img\" aria-label=\"Presentation Mode\"><title>Presentation Mode</title><path d=\"M3 4h18\"/><rect x=\"4.5\" y=\"4\" width=\"15\" height=\"10\" rx=\"1\"/><path d=\"M12 14v4\"/><path d=\"M8.5 21l3.5-3 3.5 3\"/><path d=\"M8 11l2.5-3 2 2 3-3.5\"/></svg>", "href": "presentation-mode.html" }
  ]
};

/* Group labels that link to an index/landing page.
   When a group name here has a URL, navpatch.js renders its grey label as a
   clickable link (and marks it active on that page). */
window.NAV_GROUP_LINKS = {
  "Habit Modules": "habit-modules.html"
};

/* Rename a group WITHOUT touching a single page.
   The grey label text is baked into all 45 pages and is also the key that
   navpatch matches on, so you cannot rename a group by renaming its key here -
   it would stop matching and the group would go stale. Instead leave the key
   alone and add a line below: "<key in NAV_CONFIG above>": "<what to display>".
   navpatch applies this last, so nothing else has to change.
   Example:  "Habit Modules": "Cue Cards",
   Delete a line to go back to the original name. */
window.NAV_GROUP_RENAME = {
  /* Nov 12 2026: non-breaking spaces, so the grey words above the Editors and All Lists buttons are blank but keep their height. */
  "Editors": "\u00a0",
  "Travel": "\u00a0",
  "Parking Lot": "\u00a0"
};

/* Maps & Diagrams subsection.
   No dropdown: the top nav links straight to the Overview hub (maps.html), and
   navpatch.js renders THIS list as a horizontal strip on the six sub pages.
   One list, two places, so the strip can never drift from the nav again.
   Add a new map here and it appears on every sub page automatically. */
window.MAPS_NAV = {
  "label": "\uD83D\uDDFA Maps",
  "hub": "maps.html",
  "ver": "Maps",
  "items": [
    { "label": "\u2190 Overview", "href": "maps.html" },
    { "label": "Site Map", "href": "site-map.html" },
    { "label": "Knowledge Graph", "href": "blueprint.html" },
    { "label": "Architecture Map", "href": "architecture-map.html" },
    { "label": "Data Flow Chart", "href": "dfd.html" },
    { "label": "Data Flow Map", "href": "data-flow-map.html" },
    { "label": "Spider Diagram", "href": "knowledge-graph.html" },
    { "label": "Adding to Knowledge Graph", "href": "kg-ingest-process.html" }
  ]
};

/* LISTS subsection (Aug 24 2026, Scott).
   Same idea as MAPS_NAV above, different shape: navpatch.js renders THIS list
   as a segmented tab bar across the four list pages, so the top nav needs one
   slot instead of six. The top-nav item points at the first list, which is why
   landing on LISTS puts you on Connections.

   ORDER IS FIXED (Scott, Aug 24: "dont have the items in the list change
   order"). The active tab lights up where it stands; it never moves to the
   front. Add a list here and it appears on every list page automatically.

   `count` is the key in the public.v_list_counts view, which returns one row
   per list. navpatch fetches that view ONCE, and only on these four pages, to
   fill the number beside each tab. A list with no `count` key simply shows no
   number - nothing breaks. */
window.LISTS_NAV = {
  /* Nov 14 2026, Scott: renamed Life Logging. Asa Activities moved to Travel, Coffee Days joined, Bucket List last.
     ORDER IS FIXED. */
  "label": "Life Logging",
  "ver": "Lists",
  "counts": "v_list_counts",
  "items": [
    { "label": "Connections",    "href": "connections.html",    "count": "connections" },
    { "label": "Movies",         "href": "movies.html",         "count": "movies" },
    { "label": "Coffee Days",    "href": "coffee-days.html" },
    { "label": "Food Log",       "href": "food-log.html" },
    { "label": "Sober Curious Log", "href": "annual-calendar.html?cat=sober" },
    /* Dec 5 2026, Scott: the three pages the Life Logging drop-down already had now sit in this tab bar too, same order. */
    { "label": "Year In Review", "href": "year-in-review.html" },
    { "label": "Year in Pictures", "href": "year-in-pictures.html" },
    { "label": "Annual Calendar", "href": "annual-calendar.html" },
    { "label": "Modes of Transport", "href": "modes-of-transport.html" },
    { "label": "Asa Activities", "href": "asa-activities.html" },
    { "label": "Bucket List",    "href": "my-bucket-list.html", "count": "bucket_list" }
  ]
};

/* CALENDAR subsection (Aug 29 2026, Scott).
   Third use of the same pattern as MAPS_NAV and LISTS_NAV, and deliberately not
   a fourth invention: navpatch.js renders this list as the segmented tab strip
   that sits under the top nav on the calendar pages, so the top bar needs one
   slot instead of two.

   ORDER IS FIXED, same as LISTS. The top-nav item points at items[0], which is
   why landing on Calendar lands on the running list rather than the week grid.
   Add a third way of looking at the calendar here and it appears on both
   existing pages on its own. */
window.CAL_NAV = {
  "label": "Calendar",
  "ver": "Calendar",
  "items": [
    { "label": "List", "href": "calendar.html" },
    { "label": "Week", "href": "calendar-week.html" }
  ]
};

/* TRAVEL subsection (Sep 1 2026, Scott; top-bar slot removed Sep 3 2026).
   Fourth use of the same strip pattern as MAPS_NAV, LISTS_NAV and CAL_NAV.
   navpatch.js renders this list as the segmented tab strip under the top nav on
   the three travel pages.

   THE TOP BAR NO LONGER HAS A TRAVEL SLOT. This strip is what still ties the
   three pages together, so do not delete it: without it, opening any one travel
   page would give you no way to reach the other two. The way in from the bar is
   Mission Control. ORDER IS FIXED, same as LISTS and CALENDAR.

   No counts. The Travel Log reads travel_trips with Scott's signed-in session
   only (anon is REVOKED on those tables), so a count fetched with the public
   key would always come back empty. */
/* MISSION 193 ROOMS (Dec 30 2026, Scott). ONE list of the rooms and the sections in each, used by the dashboard (travel.html),
   the Mission 193 drop-down in the top bar, and the two-row menu on every Mission 193 page, the home page included.
   items: [id, name, room, 1 = the map stays beside it, 1 = coming (not built yet), the page it opens, 'off' or 'icon'].
   'off' = works but is not in the menu (its room lights up instead). 'icon' = the small picture button just before Edit. (Jan 1 2027, Scott)
   A section with no page opens inside travel.html. To turn a "coming" section on, change its 1 to 0.
   Scott can rename, reorder and move these with Edit on the dashboard. His version is saved in his own account; the dashboard leaves a
   copy in the browser (m193-nav) so the other pages can draw the same thing. */
window.M193_ROOMS = {
  rooms: [['home','Home'],['map','Map'],['charter','193 Charter'],['plan','Plan'],['past','Been'],['library','Library'],['give','Give back'],['streams','Workstreams'],['more','More']],
  items: [
    ['home','Home','home',0,0,'mission-193-home.html'],
    ['map','Map','map',1],
    /* Jan 1 2027, Scott: Countries and Limited Access Countries moved here from Plan. Someday left the menu: it is a layer on the map, and that layer opens the list. */
    ['countries','Countries','map',1],
    ['access','Limited Access Countries','map',1],
    ['someday','Someday','map',1,0,'','off'],
    ['how','How I Travel','charter',0,0,'travel-style.html'],
    /* Jan 1 2027, Scott: Travel Rituals is the update of this section, and what it held before is a tab on that page. The old address in travel.html opens it too. */
    /* Jan 1 2027, Scott: renamed from M193 Creative Project. */
    ['creative','Travel Rituals (project)','charter',0,0,'travel-rituals.html'],
    ['pitch','M193 Elevator Pitch','charter'],
    /* Jan 1 2027, Scott: the Mission 193 presentation area, the same slide builder as Project YOU and TreadWell. Later that day: an icon before Edit, not a 193 Charter section. */
    ['present','Presentations','charter',0,0,'m193-presentation.html','icon'],
    /* Jan 1 2027, Scott: the chart of traveling groups, the reference behind the Traveling Tribes slides. */
    ['tribes','Traveling Tribes','charter',0,0,'traveling-tribes.html'],
    /* Jan 1 2027, Scott: Inspiring Stories moved here from the Library. */
    ['stories','Inspiring Stories','charter',0,0,'inspiring-stories.html'],
    ['trips','Trips on deck','plan',1],
    ['fits','What fits in 2027','plan',0,0,'what-fits-2027.html'],
    /* Jan 1 2027, Scott: was called Dates. */
    ['dates','Rare Events','plan'],
    ['routes','Story Routes','plan',1],
    ['points','Points and cards','plan',0,0,'points-and-cards.html'],
    /* Jan 1 2027, Scott: flight deals, nested in Plan. */
    ['fares','The Fare Desk','plan',0,0,'fare-desk.html'],
    ['health','Health','plan',0,0,'travel-health.html'],
    ['planner','Planning notes','plan',0,0,'mission-193-planner.html'],
    ['cheat','M193 Cheat Codes','plan',0,1],
    ['been','Where I\u2019ve been','past',1],
    ['log','Travel Log','past',0,0,'travel-log.html'],
    ['safari','Safari Log','past',0,0,'safari-log.html'],
    ['charges','Travel Charges','past',0,0,'travel-charges.html'],
    ['badges','Travel Badges','past',0,0,'badges.html'],
    ['lists','Best-of lists','past',0,0],
    ['price','The Price of 193','library',0,0,'price-of-193.html'],
    ['resources','Resources','library',0,0],
    ['foot','My Positive Footprint','give',0,0,'positive-footprint.html'],
    ['streams','Workstreams','streams'],
    ['settings','Settings','more',1],
    ['older','Older pages','more']
  ],
  /* Home has three views of one page. The menu shows them as Home's own second row (Dec 30 2026, Scott picked "One bar, everywhere"). */
  views: [['magazine','Magazine'],['globe','Globe'],['road','Road']],
  /* the older pages, and the section that replaced each */
  older: {'where-ive-been.html':'been','country-board.html':'countries','story-routes.html':'routes','future-travel.html':'someday','mission-193-cards.html':'older'},
  ico: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18"/><rect x="4.5" y="4" width="15" height="10" rx="1"/><path d="M12 14v4"/><path d="M8.5 21l3.5-3 3.5 3"/></svg>',
  esc: function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});},
  order: function(all,o){var k=all.map(function(x){return x[0];}),l=(Array.isArray(o)?o:[]).filter(function(x,i,a){return k.indexOf(x)>=0&&a.indexOf(x)===i;});
    k.forEach(function(x,i){if(l.indexOf(x)<0)l.splice(i?l.indexOf(k[i-1])+1:0,0,x);});return l.map(function(x){return all[k.indexOf(x)];});},
  view: function(){var R=this,u={};try{u=JSON.parse(localStorage.getItem('m193-nav'))||{};}catch(e){}var N=u.names||{},M=u.room||{},T=u.secs||{};
    var ids=R.rooms.map(function(r){return r[0];}),fixed=function(t){return t==='map'||t==='home';};
    var at=function(t){var r=M[t[0]];return !fixed(t[0])&&ids.indexOf(r)>=0&&r!=='home'?r:t[2];};
    return R.order(R.rooms,u.rooms).map(function(r){return {id:r[0],name:N['room:'+r[0]]||r[1],items:R.order(R.items.filter(function(t){return !t[6]&&at(t)===r[0];}),T[r[0]]).map(function(t){
      return {id:t[0],name:N['tab:'+t[0]]||t[1],soon:!!t[4],href:t[5]&&!t[4]?t[5]:'travel.html#tab='+t[0]};})};}).filter(function(r){return r.items.length;});},
  /* the section the open page belongs to, or '' when it is not a Mission 193 page */
  here: function(){var R=this,k=R.at(),t=R.items.filter(function(t){return t[0]===k;})[0];return t&&t[6]==='off'?t[2]:k;},
  at: function(){var f=location.pathname.split('/').pop()||'index.html',R=this;if(f==='travel.html')return new URLSearchParams(location.hash.slice(1)).get('tab')||'map';
    if(R.older[f])return R.older[f];var t=R.items.filter(function(t){return t[5]===f;})[0];return t?t[0]:'';}
};

/* Retired Dec 30 2026: the strip is drawn from M193_ROOMS above. Kept as the fallback. */
window.TRAVEL_NAV = {
  "label": "Mission 193",
  "ver": "Mission 193",
  "items": [
    /* Nov 12 2026, Scott: tab order is Where I've Been, Future Travel, Safari Log, Travel Log. The first tab is the one
       the Travel button in the top bar opens (and the one it lights up on), so the button points at it too. */
    /* Dec 27 2026: travel.html is now the dashboard (map, layers, one card per country). It comes first so every older page leads back to it. */
    /* Dec 29 2026, Scott: Home comes first now, because the Mission 193 button opens it. The dashboard is second. */
    { "label": "Home", "href": "mission-193-home.html" },
    { "label": "Dashboard", "href": "travel.html" },
    { "label": "Where I've Been", "href": "where-ive-been.html" },
    { "label": "Country Board", "href": "country-board.html" },
    { "label": "Story Routes", "href": "story-routes.html" },
    { "label": "What Fits in 2027", "href": "what-fits-2027.html" },
    { "label": "How I Travel", "href": "travel-style.html" },
    { "label": "The Price of 193", "href": "price-of-193.html" },
    { "label": "Points and Cards", "href": "points-and-cards.html" },
    { "label": "The Fare Desk", "href": "fare-desk.html" },
    { "label": "Travel Rituals (project)", "href": "travel-rituals.html" },
    { "label": "Traveling Tribes", "href": "traveling-tribes.html" },
    { "label": "Inspiring Stories", "href": "inspiring-stories.html" },
    { "label": "My Positive Footprint", "href": "positive-footprint.html" },
    { "label": "Future Travel", "href": "future-travel.html" },
    { "label": "Safari Log", "href": "safari-log.html" },
    { "label": "Travel Log", "href": "travel-log.html" },
    /* Dec 5 2026: Travel Charges was in the Travel drop-down but missing here; added so the tab bar matches the drop-down. */
    { "label": "Travel Charges", "href": "travel-charges.html" },
    { "label": "Travel Badges", "href": "badges.html" }
  ]
};

/* Read-only PostgREST endpoint used by the LISTS tab counts above. The anon key
   is already public in the source of every page on this site; it is lifted here
   so navpatch.js stays config-driven and no credential is typed into the shared
   script itself. */
window.PY_REST = {
  "url": "https://arnjntspmrhigodlssbn.supabase.co",
  "anon": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM"
};

/* ============================================================
   THE VERSION RULE  (written Aug 21, 2026 — closes ToDo 101)
   ============================================================
   Which pages must carry a version number, and where it lives.

   1. Every page a human navigates to carries a version. The only
      exemption is session-tracker-*.html: those are dated records
      of one session, not living pages, and a version on them
      would be noise.

   2. The version is declared in ONE place per page, in this order
      of preference:
        a. a .ver chip inside or next to the page's <h1>
        b. window.PY_VERSION set by the page
        c. an entry in PAGE_VERSIONS below, for pages that have
           neither and are not worth republishing to add one
      Never declare it twice in the source. navpatch.js copies the
      declared version everywhere else it needs to appear.

   3. Everything else that displays a version is a MIRROR, never a
      source: the .pn-ver chip in the nav, the fixed corner .badge,
      card-header chips drawn by JavaScript, and .verbadge on
      maps.html. navpatch.js syncs all of them at runtime. If you
      find a version number typed into any of those, it is a bug —
      the fix is to delete the literal, not to update it.

   4. Bump the version when you change what the page DOES. Not for
      copy tweaks. One bump per publish, not one per edit.

   5. If you add a new mirror element, add its selector to
      fixCardChips() in navpatch.js in the same commit, or it will
      silently drift the way maps.html did.
   ============================================================ */

/* Declared page versions.
   navpatch.js reads a page's version out of its own markup first. These are the
   pages that carry no version anywhere — no .ver chip, no badge — so the nav
   would sit empty forever. Declaring it here means one edit, not a page publish.
   Bump the number here when you ship a change to one of these pages. */
window.PAGE_VERSIONS = {
  "social-orbit.html": "v1.1",
  "social-rings.html": "v1.0",
  "social-sky.html": "v1.0",
  "qs-health.html": "v0.2",
  "tracker.html": "v1.0",
  "midnight-run.html": "v3.0",

  /* ---- Site-wide reconciliation, Aug 23 2026 ----------------------------------
     Audited all 72 pages by running navpatch's own pageVer() logic in a browser
     rather than grepping, which is what caught that library.html and maps.html
     were fine and my regex was wrong. Result: nothing on the site displayed a
     WRONG version, but these 15 pages declared nothing at all. Their version
     existed only as a literal typed into the nav chip, which is a mirror. Nothing
     could verify it, and navpatch had nothing to sync from, so any future drift
     would have been silent, exactly as it was on how-we-work.html.

     Declared here rather than by editing 15 pages: one file instead of fifteen
     publishes, and the page still wins if it ever grows a real .ver chip, because
     pageVer() reads PY_VERSION, then the page markup, and only then this map.
     The values are what each page was already showing, so nothing changed on
     screen. decade.html and the old compass-sources tracker showed nothing at all
     and start at v1.0. reconciliation.html read a bare "v1", which the publish
     guard's regex cannot parse, so it is written properly as v1.0. */
  "ai.html": "v1.17",
  "bucket-list.html": "v1.4",
  "compass.html": "v1.8",
  "decade.html": "v1.0",
  "environmental.html": "v1.5",
  "feed.html": "v1.5",
  "habit-modules.html": "v6.49",
  "phone-habits.html": "v2.3",
  "creativity.html": "v1.1",
  "habit-worksheets.html": "v3.4",
  "life-snapshot.html": "v1.0",
  "open-mode.html": "v1.5",
  "qs-dashboard.html": "v3.8",
  "all-lists.html": "v1.4",
  "travel.html": "v4.0",
  "mission-193-home.html": "v1.10",
  "m193-presentation.html": "v1.2",
  "travel-rituals.html": "v2.6",
  "thumbnail-board.html": "v1.10",
  "traveling-tribes.html": "v2.2",
  "mission-193-planner.html": "v1.1",
  "mission-193-cards.html": "v1.8",
  "price-of-193.html": "v1.2",
  "points-and-cards.html": "v2.4",
  "what-fits-2027.html": "v1.3",
  "travel-health.html": "v1.0",
  "travel-style.html": "v1.10",
  "inspiring-stories.html": "v3.3",
  "badges.html": "v1.1",
  "modes-of-transport.html": "v1.18",
  "drink-log.html": "v2.0",
  "editors.html": "v1.2",
  "components.html": "v1.1",
  "reconciliation.html": "v1.0",
  "recreational.html": "v1.3",
  "session-tracker-2026-08-18-compass-sources-shipped.html": "v1.0",
  "takeaways.html": "v2.4",
  /* how-we-work.html shows its version in a .badge, which navpatch does not read as
     a declaration, so the nav chip sat on a hardcoded v1.5 while the page said v2.0.
     It has NO row in the pages table, so it cannot be republished from here at all,
     which is exactly the case this register exists for. If Scott ever uploads that
     page with a .ver chip in its h1, the page wins and this line can go. */
  "how-we-work.html": "v2.0"
};

/* ============================================================
   DARK-BACKGROUND HEADINGS  (rule, Aug 21, 2026, Scott)
   ============================================================
   On any page whose heading sits on a dark background, the
   heading text is VERY LIGHT GREY, never white and never the
   dark ink used on white pages.

   Change the shade here and every dark-bar heading on the site
   follows. navpatch.js works out which backgrounds are dark at
   load, so a new page inherits the rule with no extra work.
   ============================================================ */
window.ONDARK_INK = "#d6dce4";


/* ============================================================
   SECTION VERSION CHIPS, MADE SELF-CORRECTING (Aug 30, 2026)

   The Maps, Lists and Calendar tab strips each carried a hand-typed
   version, and they drifted. On Aug 30 2026 the Calendar strip still
   read "Calendar v1.0" while the two calendar pages were on v1.8, and
   Scott reasonably read the old number and concluded the work had not
   shipped. That is the second time a duplicated version number has
   misled him, so the fix is not to retype these three, it is to stop
   them being a second copy at all.

   The "ver" values above are now just the section NAME. This appends
   the version the PAGE ITSELF is showing, read from the same chip
   navpatch already treats as the page version. One source of truth,
   so the two can never disagree again. If anything here fails the chip
   simply reads the section name with no number, which is honest.
   ============================================================ */
(function(){try{
  var SEL='.secbar .ver, h1.ph-h1 .ver, .topbar .ver, #ver, h1 .ver, h1 .badge';
  function pageVer(){
    var els=document.querySelectorAll(SEL);
    for(var i=0;i<els.length;i++){
      var t=(els[i].textContent||'').trim();
      if(/^v\d+(\.\d+)*$/.test(t)) return t;
    }
    return null;
  }
  function fix(){
    var v=pageVer(); if(!v) return;
    var chips=document.querySelectorAll('.msub-ver, .lsub-ver, .csub-ver');
    for(var i=0;i<chips.length;i++){
      var base=(chips[i].textContent||'').trim().replace(/\s+v\d+(\.\d+)*$/,'');
      if(!base) continue;
      var want=base+' '+v;
      if(chips[i].textContent!==want) chips[i].textContent=want;
    }
  }
  function arm(){ fix(); setTimeout(fix,250); setTimeout(fix,1200); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',arm);
  else arm();
  window.addEventListener('load',fix);
}catch(e){ if(window.console) console.log('section version sync skipped',e); }})();


/* Sep 6 2026: hide any nav group that ended up with no links (Calendar moved
   into To Do List). Runs after navpatch has filled the bar. */
document.addEventListener('DOMContentLoaded',function(){
  try{document.querySelectorAll('.pynav .pn-group').forEach(function(g){var l=g.querySelector('.pn-links');if(l&&!l.children.length)g.style.display='none';});}catch(e){}
});
