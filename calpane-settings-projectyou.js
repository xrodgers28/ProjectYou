/* Calendar Edit Pane settings: Project YOU and TreadWell · v1.0 · Nov 29, 2026
   Swatches are the Clarity Compass colors from the Project YOU style guide.
   Your colors are ONE shared list for Project YOU and TreadWell, saved to the main database. */
window.CALPANE_SETTINGS={
  id:'Project YOU',
  swatches:[{list:[['#c05f7a','Physical Health'],['#4fa08a','Environmental Health'],['#5b8fce','Social Well-Being'],['#e0975a','Recreational Health'],['#cf9088','Sense of Purpose'],['#c6a63f','Mental Fitness'],['#7d81c2','Emotional Health'],['#8a93a1','Outlier']]},{label:'Lighter',list:[['#e6bfca','Physical Health, light'],['#b9d9d0','Environmental Health, light'],['#bdd2eb','Social Well-Being, light'],['#f3d5bd','Recreational Health, light'],['#ecd3cf','Sense of Purpose, light'],['#e8dbb2','Mental Fitness, light'],['#cbcde7','Emotional Health, light'],['#d0d4d9','Outlier, light']]}],
  maxCustom:8,
  store:(function(){
    var U='https://arnjntspmrhigodlssbn.supabase.co/rest/v1/rpc/', K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0.UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM', LIST='py';
    function call(fn,body){ return fetch(U+fn,{method:'POST',headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json();}); }
    var LS='calpane-your-colors-py';
    return {
      load:function(){ return call('calpane_colors_get',{p_list:LIST}).then(function(l){ try{localStorage.setItem(LS,JSON.stringify(l));}catch(e){} return Array.isArray(l)?l:[]; },function(){ try{return JSON.parse(localStorage.getItem(LS)||'[]');}catch(e){return [];} }); },
      save:function(list){ try{localStorage.setItem(LS,JSON.stringify(list));}catch(e){} return call('calpane_colors_put',{p_key:'cp-7e3a91c4b2',p_list:LIST,p_colors:list}); }
    };
  })()
};
