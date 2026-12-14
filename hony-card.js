/* hony-card.js v1.7 (Dec 13, 2026): the Humans of New York book card for the Cue Cards board. v1.5/1.6: both pages are playing-card shape (5:7), photo fits whole and swipes through the carousel, story page scrolls.
   Tap the tile: the cover swings open like a book. Left page = the day's portrait (a cropped frame of the
   original Instagram post). Right page = the story (the same post's own text, cropped to the caption).
   Only links are stored (table hony_posts: code, ord, posted_on). Nothing from the post is copied.
   Pick of the day = ord number (days since 1970 mod count), so every device agrees and nothing repeats
   until all have been shown. Host page calls HONY.open({day, supa, getDone, onTick}). */
(function(){
  var CSS=''
  +'.hy-ov{position:fixed;inset:0;z-index:9000;background:rgba(15,19,32,.74);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}'
  +'.hy-ov.on{opacity:1}'
  +'.hy-x{position:absolute;top:14px;right:16px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#1f2a44;font-size:24px;line-height:1;cursor:pointer;z-index:3}'
  +'.hy-fit{position:relative}'
  +'.hy-stage{position:absolute;left:0;top:0;width:500px;height:350px;transform-origin:top left;perspective:1800px;font-family:Arial,Helvetica,sans-serif;color:#1f2a44}'
  +'.hy-book{position:absolute;inset:0;transition:transform .8s cubic-bezier(.4,.1,.2,1);transform:translateX(-125px)}'
  +'.hy-book.flip{transform:translateX(125px)}'
  +'.hy-book.open{transform:translateX(0)}'
  +'.hy-cover{position:absolute;left:250px;top:0;width:250px;height:350px;transform-origin:left center;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.4,.1,.2,1);z-index:5}'
  +'.hy-book.flip .hy-cover,.hy-book.open .hy-cover{transform:rotateY(-180deg)}'
  +'.hy-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:16px;overflow:hidden}'
  +'.hy-front{background:#fff;border:1px solid #c2c8d1;border-top:3px solid #b4533c;box-shadow:0 8px 22px rgba(31,42,68,.2);display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 12px 12px}'
  +'.hy-badge{width:48px;height:48px;border-radius:13px;background:#b4533c;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(31,42,68,.16)}'
  +'.hy-badge svg{width:23px;height:23px;color:#fff}'
  +'.hy-kick{font-size:9.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#b4533c}'
  +'.hy-nm{font-size:18px;font-weight:800;margin-top:5px}'
  +'.hy-ds{font-size:12.5px;color:#5b6472;line-height:1.45;margin-top:8px;flex:1}'
  +'.hy-play{font-size:12.5px;font-weight:800;color:#b4533c;margin-top:10px}'
  +'.hy-back{transform:rotateY(180deg);background:#14110f;border:1px solid #c2c8d1;border-top:3px solid #b4533c;box-shadow:0 8px 22px rgba(31,42,68,.2)}'
  +'.hy-photo{position:absolute;left:0;right:0;top:0;bottom:30px;background:#14110f;display:flex;align-items:center;justify-content:center;overflow:hidden}'
  +'.hy-pw{position:relative;overflow:hidden;flex:none}'
  +'.hy-pw iframe{position:absolute;left:0;top:0;width:326px;border:0;background:#fff;transform-origin:top left}'
  +'.hy-pm{color:#e9dccf;font:700 12px Arial,sans-serif;text-align:center;padding:0 24px}'
  +'.hy-lab{position:absolute;left:0;right:0;bottom:0;height:30px;padding:0 14px;background:#14110f;border-top:1px solid #2e2823;color:#fff;display:flex;align-items:center;justify-content:space-between;z-index:2;pointer-events:none}'
  +'.hy-lab .hy-kick{color:#f2c9b9;white-space:nowrap}.hy-lab .hy-h{white-space:nowrap}.hy-lab .hy-h{font-size:10.5px;font-weight:800;color:#e9dccf}'
  +'.hy-idx{position:absolute;left:250px;top:0;width:250px;height:350px;border-radius:16px;background:#fffef9;border:1px solid #c2c8d1;border-top:3px solid #b4533c;box-shadow:0 8px 22px rgba(31,42,68,.2);clip-path:inset(0 250px 0 0 round 16px);transition:clip-path .8s cubic-bezier(.4,.1,.2,1);z-index:1;display:flex;flex-direction:column}'
  +'.hy-book.open .hy-idx{clip-path:inset(0 0 0 0 round 16px)}'
  +'.hy-idxh{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px 16px;border-bottom:1px solid #e9b9aa;flex:none}'
  +'.hy-chk{width:22px;height:22px;border-radius:50%;border:2px solid #d3d9e2;background:#fff;cursor:pointer;flex:none;transition:transform .12s}'
  +'.hy-chk:hover{transform:scale(1.15);border-color:#b4533c}'
  +'.hy-chk.done{border:none;background:#5fae7e;display:flex;align-items:center;justify-content:center}'
  +'.hy-chk.done:after{content:"";width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-2px}'
  +'.hy-win{position:relative;flex:1;overflow-y:auto;overflow-x:hidden;margin:6px 0 0;background:#fff;-webkit-overflow-scrolling:touch}'
  +'.hy-sw{position:relative;overflow:hidden;width:250px}'
  +'.hy-sw iframe{position:absolute;left:0;top:0;width:326px;border:0;background:#fff;transform-origin:top left;pointer-events:none}'
  +'.hy-fade{position:absolute;left:0;right:0;bottom:0;height:0;pointer-events:none}'
  +'.hy-foot{flex:none;display:flex;justify-content:space-between;align-items:center;padding:7px 14px 10px;border-top:1px solid #efe3dc}'
  +'.hy-foot a{font-size:11.5px;font-weight:800;color:#b4533c;text-decoration:none;white-space:nowrap}'
  +'.hy-more{border:0;background:#b4533c;color:#fff;font:800 11.5px Arial,sans-serif;padding:7px 11px;border-radius:999px;cursor:pointer;white-space:nowrap}'
  +'.hy-more:hover{background:#9a4330}'
  +'.hy-foot span{font-size:10.5px;font-weight:800;color:#9aa6b4;white-space:nowrap}'
  +'.hy-msg{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-size:13px;color:#5b6472;padding:0 30px}'
  +'.hy-hint{position:absolute;left:0;right:0;bottom:12px;text-align:center;color:#fff;font:700 12px Arial,sans-serif;display:none}'
  +'.hy-idx.done{background:#f4f6f8}.hy-idx.done .hy-win{opacity:.55}'
  +'@media(prefers-reduced-motion:reduce){.hy-book,.hy-cover,.hy-idx,.hy-ov{transition:none!important}}';

  var ROWS=null;
  function ensureCss(){ if(document.getElementById('hy-css'))return; var s=document.createElement('style'); s.id='hy-css'; s.textContent=CSS; document.head.appendChild(s); }
  function loadRows(supa){
    if(ROWS) return Promise.resolve(ROWS);
    if(!supa) return Promise.resolve([]);
    return supa.from('hony_posts').select('code,ord').order('ord',{ascending:true}).then(function(r){ ROWS=(r&&r.data)||[]; return ROWS; });
  }
  function dayNumber(day){ var p=String(day).split('-'); return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000); }
  function pick(rows,day,shift){ if(!rows.length) return null; return rows[((dayNumber(day)+(shift||0))%rows.length+rows.length)%rows.length]; }
  function el(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }

  var OPEN=null;
  function close(){
    if(!OPEN) return; var o=OPEN; OPEN=null;
    if(o.onMsg) window.removeEventListener('message',o.onMsg); window.removeEventListener('resize',o.rs); document.removeEventListener('keydown',o.onKey);
    o.book.classList.remove('open'); o.book.classList.remove('flip'); o.ov.classList.remove('on');
    setTimeout(function(){ if(o.ov.parentNode) o.ov.parentNode.removeChild(o.ov); },700);
  }

  function open(opts){
    ensureCss(); if(OPEN) close();
    var day=opts.day;
    var ov=el('div','hy-ov'), fit=el('div','hy-fit'), stage=el('div','hy-stage'), book=el('div','hy-book');
    var x=el('button','hy-x','&times;'); x.setAttribute('aria-label','Close'); x.onclick=function(){ markRead(); close(); };
    /* right page: the story */
    var idx=el('div','hy-idx');
    var kick=el('span','hy-kick','Humans of New York'); var head=el('div','hy-idxh'); head.appendChild(kick); var chk=el('span','hy-chk'); chk.setAttribute('role','button'); chk.title='Tick when you have read it'; head.appendChild(chk);
    var win=el('div','hy-win'); var msg=el('div','hy-msg','Loading today’s story…'); win.appendChild(msg);
    var foot=el('div','hy-foot'); var link=el('a',null,'On Instagram ›'); link.target='_blank'; link.rel='noopener'; link.href='https://www.instagram.com/humansofny/'; foot.appendChild(link); var more=el('button','hy-more','Next story \u203A'); more.type='button'; foot.appendChild(more);
    idx.appendChild(head); idx.appendChild(win); idx.appendChild(foot);
    /* cover: front = the tile, back = the photo page */
    var cover=el('div','hy-cover');
    var front=el('div','hy-face hy-front','<div class="hy-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/></svg></div><div class="hy-kick" style="margin-top:14px">One person, one story</div><div class="hy-nm">Humans of New York</div><div class="hy-ds">One portrait a day and the story behind it, from the HONY feed.</div><div class="hy-play">Open ›</div>');
    var back=el('div','hy-face hy-back'); var photo=el('div','hy-photo'); back.appendChild(photo);
    var lab=el('div','hy-lab','<div class="hy-kick">Humans of NY</div><div class="hy-h">Swipe for more \u203A</div>'); back.appendChild(lab);
    back.onclick=function(e){ e.stopPropagation(); if(!book.classList.contains('open')) book.classList.add('open'); };
    cover.appendChild(front); cover.appendChild(back);
    book.appendChild(idx); book.appendChild(cover); stage.appendChild(book); fit.appendChild(stage); ov.appendChild(fit); ov.appendChild(x);
    var hint=el('div','hy-hint','Turn your phone sideways for a bigger book'); ov.appendChild(hint);
    ov.addEventListener('click',function(e){ if(e.target===ov||e.target===fit){ markRead(); close(); } });
    idx.addEventListener('click',function(e){ if(e.target.tagName==='A') markRead(); });
    document.body.appendChild(ov);

    function scale(){ var k=Math.min(1.25,(window.innerWidth-16)/500,(window.innerHeight-70)/350); stage.style.transform='scale('+k+')'; fit.style.width=(500*k)+'px'; fit.style.height=(350*k)+'px'; hint.style.display=(window.innerWidth<560&&window.innerHeight>window.innerWidth)?'block':'none'; }
    scale();
    function markRead(){ var d=false; try{d=!!opts.getDone();}catch(e){} if(!d){ try{ opts.onTick&&opts.onTick(); }catch(er){} } }
    function paintDone(){ var d=false; try{d=!!opts.getDone();}catch(e){} chk.classList.toggle('done',d); idx.classList.toggle('done',d); }
    paintDone();
    chk.onclick=function(e){ e.stopPropagation(); try{ opts.onTick&&opts.onTick(); }catch(er){} var n=0,t=setInterval(function(){ paintDone(); if(++n>12)clearInterval(t); },350); };
    function onKey(e){ if(e.key==='Escape'){ markRead(); close(); } }
    document.addEventListener('keydown',onKey);
    window.addEventListener('resize',scale);

    var state={ov:ov,book:book,onMsg:null,rs:scale,onKey:onKey}; OPEN=state;
    requestAnimationFrame(function(){ ov.classList.add('on'); setTimeout(function(){ if(OPEN===state) book.classList.add('flip'); },260); });

    var shift=0, ROW=null;
    function showStory(rows){
      if(OPEN!==state) return;
      var row=pick(rows,day,shift);
      if(!row){ msg.textContent='No stories saved yet.'; return; }
      var base='https://www.instagram.com/p/'+row.code+'/';
      link.href=base;
      kick.textContent=shift?('Humans of New York \u00B7 story '+(shift+1)):'Humans of New York';
      /* clear the previous story */
      photo.innerHTML=''; var old=win.querySelector('.hy-sw'); if(old) win.removeChild(old);
      if(state.fm&&state.fm.parentNode) state.fm.parentNode.removeChild(state.fm);
      if(state.onMsg) window.removeEventListener('message',state.onMsg);
      msg.style.display=''; msg.textContent='Loading the story\u2026';
      /* photo page: the post's own frame, scaled to the card, header and footer trimmed, swipeable */
      var K=250/326, HD=55, FT=153;
      var pw=el('div','hy-pw'); pw.style.visibility='hidden'; var fp=el('iframe'); fp.src=base+'embed/'; fp.setAttribute('scrolling','no'); fp.title='Photos'; fp.style.height='760px'; pw.appendChild(fp); photo.appendChild(pw);
      var pm=el('div','hy-pm','Loading the photo\u2026'); pm.style.position='absolute'; photo.appendChild(pm);
      /* story page: measuring frame tells us where the story starts in the captioned frame */
      var fm=el('iframe'); fm.src=base+'embed/'; fm.style.cssText='position:absolute;left:-9999px;top:0;width:326px;height:900px;border:0;visibility:hidden'; fm.setAttribute('aria-hidden','true'); ov.appendChild(fm); state.fm=fm;
      var shown=false, pshown=false;
      var giveUp=setTimeout(function(){ if(!shown) msg.innerHTML='The story would not load here.<br>Tap \u201COn Instagram\u201D to read it.'; if(!pshown) pm.innerHTML='The photo would not load here.<br>Tap \u201COn Instagram\u201D to see it.'; },9000);
      state.onMsg=function(e){
        var d=e.data; try{ if(typeof d==='string') d=JSON.parse(d); }catch(er){ return; }
        if(!d||d.type!=='MEASURE'||!d.details||!d.details.height) return;
        if(!pshown&&e.source===fp.contentWindow){
          pshown=true; var h=d.details.height, mh=Math.max(120,h-HD-FT);
          var k=Math.min(K,(350-30)/mh); pw.style.width=(326*k)+'px'; pw.style.height=(mh*k)+'px';
          fp.style.height=h+'px'; fp.style.transform='scale('+k+')'; fp.style.top=(-HD*k)+'px';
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
    more.onclick=function(e){ e.stopPropagation(); markRead(); paintDone(); shift++; if(ROW) showStory(ROW); };
    loadRows(opts.supa).then(function(rows){ ROW=rows; showStory(rows); }).catch(function(){ msg.textContent='Could not load today\u2019s story.'; });
  }
  window.HONY={open:open,close:close,_pick:pick,_day:dayNumber};
})();
