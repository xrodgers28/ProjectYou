/* hony-card.js v1.10 (Dec 31, 2026): room for the scroll bar is kept from the start, so it no longer cuts the last letters of a line.
   hony-card.js v1.9 (Dec 31, 2026), Scott: "humans of ny I should be able to star stories i like". A star at the top of the
   story page keeps the story on screen in public.favorites (source_module hony or mtp), the list the Cue Card Library
   shows. Still link only: the row holds the post's link and date, no photo or text. HONY.open({deck, code, posted}) opens
   one kept story by itself, with no daily tick and no Next button; onStar(on) tells the host page the star changed.
   Same day, Scott's bug list: the card opens straight to the full postcard, photo and story side by side (stacked on an
   upright phone), no intro cover first. One frame with one clean border. The close button sits on the card. Closing no
   longer ticks the card, he ticks it himself; the tick passes the minutes the card was open to onTick(minutes).
   hony-card.js v1.8 (Dec 26, 2026): the same book now runs more than one Instagram deck. Humans of New York is the
   default deck; HONY.open({deck:'mtp', ...}) opens Most Traveled People (table mtp_posts). The mtp deck never shows a
   post twice: each post opened is kept in photog_seen as 'mtp:<code>', the first one opened on a day is that day's
   post on every device, and the newest unseen post comes next.
   hony-card.js v1.7 (Dec 13, 2026): the Humans of New York book card for the Cue Cards board. v1.5/1.6: both pages are playing-card shape (5:7), photo fits whole and swipes through the carousel, story page scrolls.
   Tap the tile: the cover swings open like a book. Left page = the day's portrait (a cropped frame of the
   original Instagram post). Right page = the story (the same post's own text, cropped to the caption).
   Only links are stored (table hony_posts: code, ord, posted_on). Nothing from the post is copied.
   Pick of the day = ord number (days since 1970 mod count), so every device agrees and nothing repeats
   until all have been shown. Host page calls HONY.open({day, supa, getDone, onTick}). */
(function(){
  var CSS=''
  +'.hy-ov{position:fixed;inset:0;z-index:99000;background:rgba(15,19,32,.74);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}'
  +'.hy-ov.on{opacity:1}'
  +'.hy-fit{position:relative;opacity:0;transform:scale(.94);transition:opacity .28s,transform .28s cubic-bezier(.2,.8,.3,1)}.hy-ov.on .hy-fit{opacity:1;transform:none}'
  +'.hy-x{position:absolute;top:-50px;right:0;width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:#1f2a44;font:24px/40px Arial,sans-serif;padding:0;cursor:pointer;z-index:3;box-shadow:0 2px 8px rgba(0,0,0,.25)}'
  +'.hy-x:focus-visible{outline:3px solid #ffd97a}'
  +'.hy-stage{position:absolute;left:0;top:0;transform-origin:top left;font-family:Arial,Helvetica,sans-serif;color:#1f2a44;background:#fffef9;border-radius:14px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.35);display:flex}'
  +'.hy-stage:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--hy-acc,#b4533c);z-index:6}'
  +'.hy-stage.tall{flex-direction:column}'
  +'.hy-kick{font-size:9.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--hy-acc,#b4533c)}'
  +'.hy-photo{position:relative;flex:none;margin-top:4px;background:#14110f;display:flex;align-items:center;justify-content:center;overflow:hidden}'
  +'.hy-pw{position:relative;overflow:hidden;flex:none}'
  +'.hy-pw iframe{position:absolute;left:0;top:0;width:326px;border:0;background:#fff;transform-origin:top left}'
  +'.hy-pm{color:#e9dccf;font:700 12px Arial,sans-serif;text-align:center;padding:0 24px}'
  +'.hy-idx{position:relative;flex:1;min-width:0;min-height:0;margin-top:4px;background:#fffef9;display:flex;flex-direction:column}'
  +'.hy-idxh{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px 16px;border-bottom:1px solid #e9b9aa;flex:none}'
  +'.hy-chk{position:relative;width:24px;height:24px;padding:0;border-radius:50%;border:2px solid #9aa6b4;background:#fff;cursor:pointer;flex:none;transition:transform .12s}'
  +'.hy-chk:before{content:"";position:absolute;inset:-8px}.hy-chk:focus-visible{outline:2px solid #3f6f8f;outline-offset:2px}'
  +'.hy-chk:hover{transform:scale(1.15);border-color:var(--hy-acc,#b4533c)}'
  +'.hy-chk.done{border:none;background:#5fae7e;display:flex;align-items:center;justify-content:center}'
  +'.hy-chk.done:after{content:"";width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-2px}'
  +'.hy-idxh .hy-kick{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  +'.hy-star{flex:none;width:34px;height:34px;margin:-6px 4px -6px 2px;padding:0;border:0;background:none;color:#8a94a3;font:22px/34px Arial,sans-serif;cursor:pointer}'
  +'.hy-star:hover{color:#d9a400}.hy-star.on{color:#d9a400}.hy-star:focus-visible{outline:2px solid #3f6f8f;border-radius:8px}'
  +'.hy-tst{position:absolute;left:10px;right:10px;bottom:48px;z-index:4;background:#1f2a44;color:#fff;font-size:11.5px;line-height:1.35;padding:8px 11px;border-radius:9px;opacity:0;visibility:hidden;transition:opacity .2s}'
  +'.hy-tst.show{opacity:1;visibility:visible}.hy-tst a{color:#ffd97a;font-weight:800;white-space:nowrap}'
  +'.hy-win{position:relative;flex:1;overflow-y:scroll;scrollbar-width:thin;overflow-x:hidden;margin:6px 0 0;background:#fff;-webkit-overflow-scrolling:touch}'
  +'.hy-sw{position:relative;overflow:hidden;width:250px}'
  +'.hy-sw iframe{position:absolute;left:0;top:0;width:326px;border:0;background:#fff;transform-origin:top left;pointer-events:none}'
  +'.hy-fade{position:absolute;left:0;right:0;bottom:0;height:0;pointer-events:none}'
  +'.hy-foot{flex:none;display:flex;justify-content:space-between;align-items:center;padding:7px 14px 10px;border-top:1px solid #efe3dc}'
  +'.hy-foot a{font-size:11.5px;font-weight:800;color:var(--hy-acc,#b4533c);text-decoration:none;white-space:nowrap}'
  +'.hy-more{border:0;background:var(--hy-acc,#b4533c);color:#fff;font:800 11.5px Arial,sans-serif;padding:7px 11px;border-radius:999px;cursor:pointer;white-space:nowrap}'
  +'.hy-more:hover{filter:brightness(.88)}'
  +'.hy-foot span{font-size:10.5px;font-weight:800;color:#9aa6b4;white-space:nowrap}'
  +'.hy-msg{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-size:13px;color:#5b6472;padding:0 30px}'
  +'@media(prefers-reduced-motion:reduce){.hy-fit,.hy-ov{transition:none!important}}';

  var DECKS={
    hony:{table:'hony_posts',name:'Humans of New York',short:'Humans of NY',handle:'humansofny',noun:'story'},
    mtp:{table:'mtp_posts',name:'Most Traveled People',short:'Most Traveled',handle:'mosttraveledpeople',noun:'post',acc:'#1d5f9e',once:'mtp:'}
  };
  var ROWS={};
  function ensureCss(){ if(document.getElementById('hy-css'))return; var s=document.createElement('style'); s.id='hy-css'; s.textContent=CSS; document.head.appendChild(s); }
  function loadRows(supa,D){
    if(!supa) return Promise.resolve([]);
    if(D.once) return loadOnce(supa,D);
    if(ROWS[D.table]) return Promise.resolve(ROWS[D.table]);
    return supa.from(D.table).select('code,ord,posted_on').order('ord',{ascending:true}).then(function(r){ if(r&&r.error) throw r.error; return (ROWS[D.table]=(r&&r.data)||[]); });
  }
  /* never-twice decks: what has been opened, and when, from the database plus this browser's own copy */
  function lsSeen(D){ try{ return JSON.parse(localStorage.getItem('igseen:'+D.once)||'{}'); }catch(e){ return {}; } }
  function loadOnce(supa,D){
    return Promise.all([
      supa.from(D.table).select('code,posted_on').order('posted_on',{ascending:false}).order('code',{ascending:true}),
      supa.from('photog_seen').select('photo_id,seen_at').like('photo_id',D.once+'%')
    ]).then(function(a){
      if(a[0].error) throw a[0].error; if(a[1].error) throw a[1].error;
      var seen=lsSeen(D); (a[1].data||[]).forEach(function(x){ seen[x.photo_id.slice(D.once.length)]=x.seen_at; });
      return (a[0].data||[]).map(function(x){ return {code:x.code,posted_on:x.posted_on,seen:seen[x.code]||null}; });
    });
  }
  /* the day's list: posts already opened that day, in the order they were opened, then everything never opened */
  function dayList(rows,day,dayOf){
    var on=rows.filter(function(r){ return r.seen&&dayOf(r.seen)===day; }).sort(function(a,b){ return new Date(a.seen)-new Date(b.seen); });
    return on.concat(rows.filter(function(r){ return !r.seen; }));
  }
  function markSeen(supa,D,row){
    if(row.seen) return; row.seen=new Date().toISOString();
    var m=lsSeen(D); m[row.code]=row.seen; try{ localStorage.setItem('igseen:'+D.once,JSON.stringify(m)); }catch(e){}
    supa.from('photog_seen').upsert({photo_id:D.once+row.code},{onConflict:'photo_id',ignoreDuplicates:true}).then(function(){},function(){});
  }
  function dayNumber(day){ var p=String(day).split('-'); return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000); }
  function pick(rows,day,shift){ if(!rows.length) return null; return rows[((dayNumber(day)+(shift||0))%rows.length+rows.length)%rows.length]; }
  /* the star: same row shape and same id recipe as cue-fav.js, so both agree on what is kept */
  function h32(str,seed){var h=seed^0xdeadbeef;for(var i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),2654435761);h^=h>>>13;h=Math.imul(h,1597334677);}return (h>>>0).toString(16).padStart(8,'0');}
  function idFor(s){var a=h32(s,1)+h32(s,2)+h32(s,3)+h32(s,4); return a.slice(0,8)+'-'+a.slice(8,12)+'-4'+a.slice(13,16)+'-8'+a.slice(17,20)+'-'+a.slice(20,32);}
  function favRow(mod,D,row){
    var p=String(row.posted_on||'').split('-'), M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var when=p.length===3?' from '+M[+p[1]-1]+' '+(+p[2])+', '+p[0]:'';
    return {content_type:D.noun,title:D.name+' '+D.noun+when,url:'https://www.instagram.com/p/'+row.code+'/',source:'Instagram @'+D.handle,source_module:mod,ref_table:'mod:'+mod,ref_id:idFor(mod+'|'+row.code)};
  }
  function el(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }

  var OPEN=null;
  function close(){
    if(!OPEN) return; var o=OPEN; OPEN=null;
    if(o.onMsg) window.removeEventListener('message',o.onMsg); window.removeEventListener('resize',o.rs); document.removeEventListener('keydown',o.onKey);
    o.ov.classList.remove('on');
    setTimeout(function(){ if(o.ov.parentNode) o.ov.parentNode.removeChild(o.ov); },300);
  }

  function open(opts){
    ensureCss(); if(OPEN) close();
    var day=opts.day, MOD=opts.deck||'hony', D=DECKS[MOD], ONE=opts.code?{code:opts.code,posted_on:opts.posted||null}:null;
    var ov=el('div','hy-ov'), fit=el('div','hy-fit'), stage=el('div','hy-stage'), T0=Date.now();
    ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label',D.name);
    var x=el('button','hy-x','&times;'); x.setAttribute('aria-label','Close'); x.onclick=close;
    /* story side */
    var idx=el('div','hy-idx');
    if(D.acc) ov.style.setProperty('--hy-acc',D.acc);
    var kick=el('span','hy-kick',D.name); var head=el('div','hy-idxh'); head.appendChild(kick); var star=el('button','hy-star','\u2606'); star.type='button'; star.style.visibility='hidden'; head.appendChild(star); var chk=el('button','hy-chk'); chk.type='button'; head.appendChild(chk);
    var win=el('div','hy-win'); var msg=el('div','hy-msg','Loading today’s '+D.noun+'…'); win.appendChild(msg);
    var foot=el('div','hy-foot'); var link=el('a',null,'On Instagram ›'); link.target='_blank'; link.rel='noopener'; link.href='https://www.instagram.com/'+D.handle+'/'; foot.appendChild(link); var more=el('button','hy-more','Next '+D.noun+' \u203A'); more.type='button'; foot.appendChild(more);
    idx.appendChild(head); idx.appendChild(win); idx.appendChild(foot); var tst=el('div','hy-tst'); tst.setAttribute('role','status'); idx.appendChild(tst);
    if(ONE){ chk.style.display='none'; more.style.display='none'; msg.textContent='Loading the '+D.noun+'\u2026'; }
    /* photo side */
    var photo=el('div','hy-photo');
    stage.appendChild(photo); stage.appendChild(idx); fit.appendChild(stage); fit.appendChild(x); ov.appendChild(fit);
    ov.addEventListener('click',function(e){ if(e.target===ov||e.target===fit) close(); });
    document.body.appendChild(ov);

    /* wide: photo and story side by side, 5:7 each. Upright phone: photo on top, story under it. */
    var PW=250, PH=346, PMH=0, FP=null, FW=null;
    function fitPhoto(){
      if(!FP||!PMH) return; var k=Math.min(PW/326,PH/PMH);
      FW.style.width=(326*k)+'px'; FW.style.height=(PMH*k)+'px'; FP.style.transform='scale('+k+')'; FP.style.top=(-55*k)+'px';
    }
    function scale(){
      var aw=window.innerWidth-16, ah=window.innerHeight-116, tall=aw<560&&ah>aw, W, H, k;
      if(tall){ W=250; k=Math.min(1.6,aw/W); H=Math.max(400,Math.min(560,ah/k)); k=Math.min(k,ah/H); PH=Math.round(H*.5); }
      else { W=500; H=350; k=Math.min(1.6,aw/W,ah/H); PH=H-4; }
      stage.classList.toggle('tall',tall); stage.style.width=W+'px'; stage.style.height=H+'px'; photo.style.width=PW+'px'; photo.style.height=PH+'px';
      stage.style.transform='scale('+k+')'; fit.style.width=(W*k)+'px'; fit.style.height=(H*k)+'px'; fit.style.marginTop='42px'; fitPhoto();
    }
    scale();
    function paintDone(){ var d=false; try{d=!!opts.getDone();}catch(e){} chk.classList.toggle('done',d); chk.setAttribute('aria-pressed',d?'true':'false'); chk.title=d?'Done. Tap to untick':'Tick when you have read it'; chk.setAttribute('aria-label',chk.title); }
    paintDone();
    chk.onclick=function(e){ e.stopPropagation(); try{ opts.onTick&&opts.onTick(Math.max(1,Math.round((Date.now()-T0)/60000))); }catch(er){} var n=0,t=setInterval(function(){ paintDone(); if(++n>170||OPEN!==state)clearInterval(t); },350); };
    function onKey(e){ if(e.key==='Escape'&&!document.querySelector('.cvmask')) close(); }
    document.addEventListener('keydown',onKey);
    window.addEventListener('resize',scale);

    var state={ov:ov,onMsg:null,rs:scale,onKey:onKey}; OPEN=state;
    requestAnimationFrame(function(){ ov.classList.add('on'); try{ x.focus({preventScroll:true}); }catch(e){} });

    /* the star belongs to the story on screen; a reply that lands after Next was tapped is ignored */
    var SROW=null, SON=false, SBUSY=false, STIME=null;
    function paintStar(){ star.classList.toggle('on',SON); star.textContent=SON?'\u2605':'\u2606'; star.setAttribute('aria-pressed',SON?'true':'false'); star.title=SON?'Starred. Tap to take the star off':'Star this '+D.noun; star.setAttribute('aria-label',star.title); }
    function say(h){ tst.innerHTML=h; tst.classList.add('show'); clearTimeout(STIME); STIME=setTimeout(function(){ tst.classList.remove('show'); },4500); }
    function readStar(row){
      SROW=row; SON=false; SBUSY=true; star.style.visibility=row&&opts.supa?'':'hidden'; paintStar(); if(!row||!opts.supa) return;
      opts.supa.from('favorites').select('id').eq('ref_table','mod:'+MOD).eq('ref_id',idFor(MOD+'|'+row.code)).limit(1).then(function(r){
        if(SROW!==row) return; SBUSY=false; SON=!!(r&&r.data&&r.data.length); paintStar();
      },function(){ if(SROW===row) SBUSY=false; });
    }
    star.onclick=function(e){
      e.stopPropagation(); if(SBUSY||!SROW) return;
      var row=SROW, on=!SON, f=favRow(MOD,D,row), t=opts.supa.from('favorites'); SBUSY=true; SON=on; paintStar();
      (on?t.upsert(f,{onConflict:'ref_table,ref_id'}).select('id'):t.delete().eq('ref_table',f.ref_table).eq('ref_id',f.ref_id).select('id')).then(function(r){
        if(r.error) throw r.error; if(!(r.data||[]).length&&on) throw new Error('not saved');
        try{ opts.onStar&&opts.onStar(on); }catch(er){}
        if(SROW!==row) return; SBUSY=false;
        say(on?'Starred \u2605'+(ONE?'':' <a href="cue-card-library.html?module='+MOD+'">See your starred '+(D.noun==='story'?'stories':'posts')+' \u203A</a>'):'Star taken off.');
      }).catch(function(){ if(SROW!==row) return; SBUSY=false; SON=!on; paintStar(); say('Could not save the star. Check that you are signed in, then try again.'); });
    };

    var shift=0, ROW=null, ALL=0;
    function showStory(rows){
      if(OPEN!==state) return;
      var row=ONE||(D.once?rows[shift]:pick(rows,day,shift)); readStar(row||null); tst.classList.remove('show');
      if(!row){ if(state.fm&&state.fm.parentNode) state.fm.parentNode.removeChild(state.fm); photo.innerHTML='<div class="hy-pm">No new posts left</div>'; var os=win.querySelector('.hy-sw'); if(os) win.removeChild(os); msg.style.display=''; msg.textContent=D.once&&ALL?'You have seen every saved post. New ones appear when they are added.':'Nothing saved yet.'; more.style.display='none'; link.href='https://www.instagram.com/'+D.handle+'/'; return; }
      if(D.once&&!ONE) markSeen(opts.supa,D,row);
      var base='https://www.instagram.com/p/'+row.code+'/';
      link.href=base;
      kick.textContent=shift?(D.short+' \u00B7 '+D.noun+' '+(shift+1)):D.name;
      /* clear the previous story */
      photo.innerHTML=''; FP=null; PMH=0; var old=win.querySelector('.hy-sw'); if(old) win.removeChild(old);
      if(state.fm&&state.fm.parentNode) state.fm.parentNode.removeChild(state.fm);
      if(state.onMsg) window.removeEventListener('message',state.onMsg);
      msg.style.display=''; msg.textContent='Loading the '+D.noun+'\u2026';
      /* photo page: the post's own frame, scaled to the card, header and footer trimmed, swipeable */
      var HD=55, FT=153;
      var pw=el('div','hy-pw'); pw.style.visibility='hidden'; var fp=el('iframe'); fp.src=base+'embed/'; fp.setAttribute('scrolling','no'); fp.title='Photos'; fp.style.height='760px'; pw.appendChild(fp); photo.appendChild(pw);
      var pm=el('div','hy-pm','Loading the photo\u2026'); pm.style.position='absolute'; photo.appendChild(pm);
      /* story page: measuring frame tells us where the story starts in the captioned frame */
      var fm=el('iframe'); fm.src=base+'embed/'; fm.style.cssText='position:absolute;left:-9999px;top:0;width:326px;height:900px;border:0;visibility:hidden'; fm.setAttribute('aria-hidden','true'); ov.appendChild(fm); state.fm=fm;
      var shown=false, pshown=false;
      var giveUp=setTimeout(function(){ if(!shown) msg.innerHTML='The '+D.noun+' would not load here.<br>Tap \u201COn Instagram\u201D to read it.'; if(!pshown) pm.innerHTML='The photo would not load here.<br>Tap \u201COn Instagram\u201D to see it.'; },9000);
      state.onMsg=function(e){
        var d=e.data; try{ if(typeof d==='string') d=JSON.parse(d); }catch(er){ return; }
        if(!d||d.type!=='MEASURE'||!d.details||!d.details.height) return;
        if(!pshown&&e.source===fp.contentWindow){
          pshown=true; var h=d.details.height, mh=Math.max(120,h-HD-FT);
          fp.style.height=h+'px'; FP=fp; FW=pw; PMH=mh; fitPhoto();
          pw.style.visibility=''; if(pm.parentNode) pm.parentNode.removeChild(pm); return;
        }
        if(!shown&&fm.contentWindow&&e.source===fm.contentWindow){
          shown=true; clearTimeout(giveUp);
          var off=Math.max(0,d.details.height-4); state.soff=off;   /* story starts just under the name and likes lines */
          var KS=Math.min(1,((win.clientWidth||235)-1)/350); state.ks=KS; var sw=el('div','hy-sw'); sw.style.width=(350*KS)+'px'; var fc=el('iframe'); fc.src=base+'embed/captioned/'; fc.setAttribute('scrolling','no'); fc.title='Story'; fc.style.height='3000px'; fc.style.width='350px'; fc.style.transform='scale('+KS+')'; fc.style.top=(-off*KS)+'px'; sw.style.height=(2600*KS-off*KS+6)+'px'; sw.appendChild(fc);
          win.insertBefore(sw,msg); msg.style.display='none'; win.scrollTop=0;
          if(fm.parentNode) fm.parentNode.removeChild(fm);
        }
        var fcw=win.querySelector('.hy-sw iframe'); if(fcw&&e.source===fcw.contentWindow){ var sw2=win.querySelector('.hy-sw'); sw2.style.height=Math.max(60,(d.details.height-state.soff)*state.ks+8)+'px'; }
      };
      window.addEventListener('message',state.onMsg);
    }
    more.onclick=function(e){ e.stopPropagation(); shift++; if(ROW) showStory(ROW); };
    if(ONE) showStory([]); else loadRows(opts.supa,D).then(function(rows){ ALL=rows.length; ROW=D.once?dayList(rows,day,opts.dayOf||function(t){ return window.PY.day(t); }):rows; showStory(ROW); }).catch(function(){ msg.textContent='Could not load today\u2019s '+D.noun+'.'; });
  }
  window.HONY={open:open,_fav:favRow,close:close,_pick:pick,_day:dayNumber,_dayList:dayList};
})();
