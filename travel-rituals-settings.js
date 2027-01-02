/* travel-rituals-settings.js v3.2, Jan 2 2027: the home page box shows the shortlist, then the ideas. v3.1: Ideas on top, Shortlist second, no picture moved, and the X is the last tiny button (Scott). v3.0: one page with three places; Inspiration, the names and the seven connected ideas are links at the bottom (Scott). v2.6, Jan 2 2027: a mock-up can be a still picture (One Long Bench is the first). v2.5, Jan 1 2027: the Earlier list tab is off (Scott: it repeats the other tabs). Nothing was deleted: the list stays in the private row under orig, and this line in tabs brings it back: {id:'earlier',kind:'record',label:'Earlier list',data:'orig',jump:'ideas',star:'star',links}. Names is now Alternate names for this project. v2.4, Jan 1 2027: an idea with a mock film plays it in a pop-up; which idea has which film is in the private row under films, and the films are in the private storage place m193_films. v2.0: renamed from M193 Creative Project (Scott). v1.6: the round and verdict labels are off the page (Scott: "just cluttering the page"); they stay saved as hist and orig, and hist:'hist' on the first tab or labels:true on the last brings them back. The Travel Rituals (project) board (travel-rituals.html), on the Thumbnail Board template. Only words and settings live here.
   Private: the ideas, photos, names and earlier list are in table travel_style, row travel_rituals, and the taps in row travel_rituals_picks (signed in only). The home page shortlist reads "top" from the picks row. */
{
const links={'Round 1':'https://claude.ai/artifact/RSHoCuhVDBW9BQ8H1ziSAB','Round 2':'https://claude.ai/artifact/65MNw2rDfdGVbXd26fc6Va','Round 3':'https://claude.ai/artifact/LrsS2kywPqU98iyU3XgZ66','Round 4':'https://claude.ai/artifact/KqC8MPsj3h9GA8ARGcZ6uh'};
window.BOARD={
 title:'Travel Rituals (project)',version:'v3.2',wait:'Opening your ideas…',size:180,
 store:{url:'https://arnjntspmrhigodlssbn.supabase.co',key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM',table:'travel_style',data:'travel_rituals',picks:'travel_rituals_picks',films:'m193_films'},
 more:{title:'More for this project',links:[['Seven ways to connect the photos','connected-ideas.html']]},
 tabs:[
  {id:'ideas',kind:'pick',label:'My ideas',data:'ideas',one:'idea',many:'ideas',start:true,old:'my original wording',listHead:'Travel Rituals',star:'star',links,films:'films'},
  {id:'inspiration',kind:'browse',label:'Inspiration',data:'insp'},
  {id:'names',kind:'names',label:'Alternate names for this project',data:'names'}]
};
}
