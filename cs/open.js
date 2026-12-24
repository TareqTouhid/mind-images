/* Case-study overlay for tareqtouhid.com. Lazy-loaded on first "View details" click. */
(function(){
 if(window.__csOpen)return;
 var BASE='/cs/',V='__V__',FONT='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,500..800&family=Inter:wght@400;500;600&display=swap';
 var host=null,sh=null,st={id:null,open:false,pushed:false,origin:null,busy:false,inert:[]},cache={};
 var BASECSS=':host{position:fixed;inset:0;z-index:2147483000;display:block;contain:layout style}.root{position:absolute;inset:0;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased;font-synthesis:none}.sc{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;outline:none;-webkit-overflow-scrolling:touch}.sc::-webkit-scrollbar{display:none}';
 function reduced(){return window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches}
 function fonts(){if(document.getElementById('cs-fonts'))return;var l=document.createElement('link');l.id='cs-fonts';l.rel='stylesheet';l.href=FONT;document.head.appendChild(l)}
 function txt(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.text()})}
 function script(u){return new Promise(function(res,rej){var s=document.createElement('script');s.src=u;s.onload=res;s.onerror=function(){rej(new Error(u))};document.head.appendChild(s)})}
 function load(id){
  if(cache[id])return cache[id];
  var b=BASE+id+'/',q='?v='+V;
  return cache[id]=Promise.all([txt(b+'case.css'+q),txt(b+'case.html'+q),window.__csCases&&window.__csCases[id]?0:script(b+'case.js'+q)]).then(function(r){return{css:r[0],html:r[1]}}).catch(function(e){delete cache[id];throw e});
 }
 window.__csPrefetch=function(id){fonts();load(id).catch(function(){})};
 function setVh(){if(host&&sh){var r=sh.querySelector('.root');if(r)r.style.setProperty('--vh',host.clientHeight+'px')}}
 function radius(x,y){var W=innerWidth,H=innerHeight;return Math.ceil(Math.hypot(Math.max(x,W-x),Math.max(y,H-y)))+4}
 function center(el){if(el&&el.isConnected){var r=el.getBoundingClientRect();if(r.width)return[r.left+r.width/2,r.top+r.height/2]}return[innerWidth/2,innerHeight/2]}
 function trap(on){
  if(on){
   st.inert=[];[].forEach.call(document.body.children,function(c){if(c!==host&&!c.inert){c.inert=true;st.inert.push(c)}});
   window.addEventListener('wheel',gate,{capture:true,passive:true});window.addEventListener('touchstart',gate,{capture:true,passive:true});
   window.addEventListener('touchmove',gate,{capture:true,passive:true});window.addEventListener('touchend',gate,{capture:true,passive:true});
   window.addEventListener('keydown',key,true);
  }else{
   st.inert.forEach(function(c){c.inert=false});st.inert=[];
   window.removeEventListener('wheel',gate,true);window.removeEventListener('touchstart',gate,true);window.removeEventListener('touchmove',gate,true);window.removeEventListener('touchend',gate,true);
   window.removeEventListener('keydown',key,true);
  }
 }
 /* the scene controller listens on window: stop gestures before they get there, never cancel them (the overlay scrolls natively) */
 function gate(e){e.stopPropagation()}
 function key(e){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();req();return}
  if(e.key!=='Tab')e.stopPropagation();
 }
 function pop(){if(st.open){st.pushed=false;finish()}}
 function req(){if(!st.open||st.busy)return;if(st.pushed){history.back()}else finish()}
 function finish(){
  if(!st.open||st.busy)return;st.busy=true;
  var c=center(st.origin),R=radius(c[0],c[1]),done=function(){
   host.style.display='none';sh.innerHTML='';host.style.clipPath='';host.style.opacity='';
   trap(false);st.open=false;st.busy=false;var o=st.origin;st.origin=null;
   if(o&&o.isConnected)try{o.focus({preventScroll:true})}catch(e){}
  };
  if(reduced()||!host.animate){host.style.opacity='0';setTimeout(done,160);return}
  var a=host.animate([{clipPath:'circle('+R+'px at '+c[0]+'px '+c[1]+'px)'},{clipPath:'circle(0px at '+c[0]+'px '+c[1]+'px)'}],{duration:620,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  a.onfinish=function(){a.cancel();done()};
 }
 function open(id,origin){
  if(st.open||st.busy)return;st.busy=true;
  if(!host){host=document.createElement('div');host.id='csHost';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','Case study details');host.style.display='none';sh=host.attachShadow({mode:'open'});document.body.appendChild(host);window.addEventListener('popstate',pop);window.addEventListener('resize',setVh)}
  fonts();
  load(id).then(function(d){
   var fn=window.__csCases&&window.__csCases[id];if(!fn)throw new Error('case fn');
   st.id=id;st.origin=origin||null;
   sh.innerHTML='<style>'+BASECSS+d.css+'</style>'+d.html;
   var root=sh.querySelector('.root'),sc=sh.getElementById('sc');
   host.style.display='block';setVh();
   var c=center(origin),R=radius(c[0],c[1]);
   host.style.clipPath='circle(0px at '+c[0]+'px '+c[1]+'px)';
   st.open=true;trap(true);
   try{history.pushState({cs:id},'',location.href);st.pushed=true}catch(e){st.pushed=false}
   fn(sh,sc,req);
   var cl=sh.getElementById('close');if(cl)cl.setAttribute('aria-label','Close');
   var end=function(){host.style.clipPath='';host.style.opacity='';st.busy=false;try{sc.focus({preventScroll:true})}catch(e){}};
   if(reduced()||!host.animate){host.style.clipPath='';st.busy=false;try{sc.focus({preventScroll:true})}catch(e){};return}
   var a=host.animate([{clipPath:'circle(0px at '+c[0]+'px '+c[1]+'px)'},{clipPath:'circle('+R+'px at '+c[0]+'px '+c[1]+'px)'}],{duration:820,easing:'cubic-bezier(.22,1,.36,1)'});
   host.style.clipPath='';a.onfinish=end;a.oncancel=end;
  }).catch(function(e){st.busy=false;st.open=false;if(origin&&origin.dataset.behance)location.href=origin.dataset.behance});
 }
 window.__csOpen=open;
})();
