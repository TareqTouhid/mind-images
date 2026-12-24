(window.__csCases=window.__csCases||{}).timecrimes=(function(root,SC,closeCase){
  /* lens content, only facts from the project material. [brackets] are open items. */
  var CONTENT={
    product:{
      h:"Why this solution?",
      p:"Four decisions shaped the product.",
      cards:[
        ["Decision","Two times.","A booked time that freezes when the doctor arrives, and a live time that follows the real queue.",""],
        ["Decision","One number, never a range.","Calm because it is rounded to 5 minutes and held.","An early/late range, which we tried and rejected."],
        ["Decision","Serial order decides who goes in next.","Something people in a waiting room already understand.",""],
        ["Decision","One product, a view per role.","Assistant, patient, hospital admin and super admin.",""]
      ],
      p5:"A patient app that shows when to arrive, and an assistant app where one slide per patient is the only input. Hospital admin and platform admin panels sit on top of them.",
      chips:[]
    },
    eng:{
      h:"How it's built.",
      p:"The same three decisions, seen from the code.",
      cards:[
        ["Design intent","An estimate that narrows as information arrives, not one that jumps.","[Add: how the range is calculated and shown]","Tradeoff: [add]"],
        ["Implementation","Two prediction stages feeding one queue state.","[Add: how the two stages are built and when each runs]","Tradeoff: [add]"],
        ["Structure","Three views sharing one source of truth.","[Add: shared components and data flow]","Tradeoff: [add]"]
      ],
      p5:"A functional simulator I built myself, so each view runs on the same live queue.",
      chips:["Functional MVP","Interactive simulator","Shared queue state","[Add: stack]"]
    }
  };

  var cardsEl=root.getElementById('cards'),chipsEl=null;
  var h=root.getElementById('t4h'),pp=root.getElementById('t4p'),p5=root.getElementById('t5p');
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function todo(s){return esc(s).replace(/\[([^\]]+)\]/g,'<span class="todo">[$1]</span>')}
  function render(l){
    var c=CONTENT[l];
    h.textContent=c.h;pp.textContent=c.p;p5.textContent=c.p5;
    cardsEl.innerHTML=c.cards.map(function(x,i){
      return '<article class="card"><div class="n">0'+(i+1)+' · '+esc(x[0])+'</div><h3>'+todo(x[1])+'</h3><p>'+todo(x[2])+'</p>'+(x[3]?'<div class="rej"><b>'+(l==='eng'?'Tradeoff':'Rejected')+'</b><span>'+todo(x[3].replace(/^(Rejected|Tradeoff): /,''))+'</span></div>':'')+'</article>';
    }).join('');
  }
  var fades=[h,pp,p5];
  var btns=[].slice.call(root.querySelectorAll('.lens button'));
  var cur='product';
  function setLens(l){
    if(l===cur)return;cur=l;
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lens===l?'true':'false')});
    fades.forEach(function(e){e.classList.add('out')});cardsEl.classList.add('fade','out');
    setTimeout(function(){render(l);fades.forEach(function(e){e.classList.remove('out')});cardsEl.classList.remove('out')},300);
  }
  btns.forEach(function(b){b.addEventListener('click',function(){setLens(b.dataset.lens)})});
  render('product');

  /* close + magnetic secondary buttons */
  var cl=root.getElementById('close');
  cl.addEventListener('click',function(e){e.preventDefault();closeCase()});
  [].slice.call(root.querySelectorAll('.live')).forEach(function(el){
    var R=70,L=12;
    el.addEventListener('mousemove',function(e){
      var r=el.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      el.style.transition='transform .15s ease-out,background .3s,border-color .3s';
      el.style.transform='translate('+Math.max(-L,Math.min(L,dx*.28)).toFixed(1)+'px,'+(Math.max(-L,Math.min(L,dy*.28))-3).toFixed(1)+'px)';
    });
    el.addEventListener('mouseleave',function(){el.style.transition='transform .5s cubic-bezier(.2,.8,.2,1),background .3s,border-color .3s';el.style.transform=''});
  });

  /* horizontal scroll driven by vertical scroll, with layered parallax (no library) */
  var pin=root.getElementById('pin'),stage=root.getElementById('stage'),track=root.getElementById('track');
  var prog=root.getElementById('prog'),count={};
  var panels=[].slice.call(track.querySelectorAll('.panel'));
  var layers=[].slice.call(track.querySelectorAll('.layer'));
  var mq=window.matchMedia('(max-width:820px),(prefers-reduced-motion:reduce)');
  var vw,vh,trackW,dist,geo=[],ticking=false;
  function measure(){
    if(mq.matches){pin.style.height='auto';return}
    vw=SC.clientWidth;vh=SC.clientHeight;
    var lp=panels[panels.length-1];trackW=lp.offsetLeft+lp.offsetWidth;dist=Math.max(0,trackW-vw);
    pin.style.height=(dist+vh)+'px';
    geo=layers.map(function(el){
      var p=el.closest('.panel');
      return {el:el,speed:parseFloat(el.dataset.speed)||1,mid:p.offsetLeft+p.offsetWidth/2,left:p.offsetLeft};
    });
  }
  var cp=0,raf=0,lastIdx=-1,lastT=0,cx=0;
  function frame(t){
    raf=0;
    if(mq.matches)return;
    var dt=Math.min(64,t-(lastT||t-16.7));lastT=t;
    var y=SC.scrollTop-pin.offsetTop;
    var tp=Math.min(1,Math.max(0,y/Math.max(1,pin.offsetHeight-vh)));
    cp+=(tp-cp)*(1-Math.pow(.0009,dt/1000));
    if(Math.abs(tp-cp)<0.00003)cp=tp;
    var x=-cp*dist;
    track.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
    for(var i=0;i<geo.length;i++){
      var g=geo[i];
      var d=-(g.left+x)*(1-g.speed);
      g.el.style.transform='translate3d('+d.toFixed(2)+'px,0,0)';
    }
    prog.style.transform='scaleX('+cp+')';
    var idx=0,best=1e9;
    geo.forEach(function(){});
    panels.forEach(function(pn,i){var c=Math.abs(pn.offsetLeft+pn.offsetWidth/2+x-vw/2);if(c<best){best=c;idx=i}});
    if(idx!==lastIdx){lastIdx=idx;count.innerHTML='<b>0'+(idx+1)+'</b> / 0'+panels.length}
    if(cp!==tp)raf=requestAnimationFrame(frame);else lastT=0;
  }
  function onScroll(){if(!raf)raf=requestAnimationFrame(frame)}
  function relayout(){measure();cp=Math.min(1,Math.max(0,(SC.scrollTop-pin.offsetTop)/Math.max(1,pin.offsetHeight-vh||1)))||0;frame(performance.now())}
  SC.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',relayout);
  mq.addEventListener&&mq.addEventListener('change',function(){
    if(mq.matches){track.style.transform='';layers.forEach(function(l){l.style.transform=''});pin.style.height='auto'}
    relayout();
  });
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
  window.addEventListener('load',relayout);
  relayout();
});