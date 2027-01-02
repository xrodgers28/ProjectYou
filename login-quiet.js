/* login-quiet.js - Project YOU - v1.0 - Jan 2, 2027
   The ONE home for "no login box flash" (Scott, Jan 2, 2027: "everytime i visit that page the login box
   flashed for a moment before the page loads - can we disable that?").
   A page draws its login box first and hides it once the saved sign-in is checked. If this browser holds a
   saved sign-in, this file keeps the box (id "login") out of sight during that check. It steps aside as soon as
   the page has hidden the box itself, and lets the box show if the sign-in is gone or the check takes 8 seconds.
   It opens nothing: what a page may read is still decided by the sign-in.
   Load it in the <head>, without async or defer. */
(function(){
  'use strict';
  var K='sb-arnjntspmrhigodlssbn-auth-token', H=document.documentElement, t0=Date.now();
  function saved(){ try{ return !!JSON.parse(localStorage.getItem(K)).refresh_token; }catch(e){ return false; } }
  if(!saved()) return;
  var css=document.createElement('style'); css.textContent='html.py-known #login{display:none!important}';
  document.head.appendChild(css); H.classList.add('py-known');
  var timer=setInterval(function(){
    var box=document.getElementById('login');
    if(!box&&document.readyState==='loading') return;
    H.classList.remove('py-known');                                   /* look, without drawing */
    if(box&&box.offsetHeight&&saved()&&Date.now()-t0<8000) H.classList.add('py-known');
    else clearInterval(timer);
  },100);
})();
