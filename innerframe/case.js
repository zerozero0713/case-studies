(()=>{
 'use strict';
 const one=(q,r=document)=>r.querySelector(q),all=(q,r=document)=>[...r.querySelectorAll(q)];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),curve='cubic-bezier(.22,.8,.21,1)',current='innerframe';
 const lightbox=one('#lightbox'),sheet=one('#chapters'),menu=one('.crumb'),links=all('.crumb nav a');
 const focusAt=el=>el.focus({preventScroll:true}),reveal=dlg=>dlg.showModal();
 const sections=links.map(a=>one(a.hash));
 function locate(){
   const threshold=menu.offsetHeight+36;
   let i=0;sections.forEach((s,n)=>{if(s.getBoundingClientRect().top<=threshold)i=n});
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)i=links.length-1;
   links.forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 addEventListener('resize',locate);addEventListener('scroll',locate,{passive:true});locate();
 one('.chapter-toggle').onclick=()=>{
   const nav=one('nav',sheet);nav.replaceChildren();
   links.forEach(a=>{const item=a.cloneNode(true);item.addEventListener('click',()=>sheet.close());nav.append(item)});
   sheet.showModal()
 };
 all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 all('dialog').forEach(d=>d.addEventListener('click',e=>{
   const rect=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close()
 }));
 const range=one('.compare input'),compare=one('.compare');
function compareAt(n){
  compare.style.setProperty('--cut',n+'%');range.value=n;
  range.setAttribute('aria-valuetext',n+'% Explore Freely, '+(100-n)+'% Follow Vincent');
  all('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.cut)===n)));
}
range.oninput=()=>compareAt(+range.value);
all('[data-cut]').forEach(b=>b.onclick=()=>compareAt(+b.dataset.cut));compareAt(34);
const label=one('.labelbtn'),detail=one('#artinfo'),pair=one('#i-more');
const intro=one('#bedroom-intro'),dismiss=one('.closeinfo',detail),hint=one('.if-hint');
const galleryHint=hint.textContent;
const openLink='#i-more';
function panel(open,{interact=false,entering=false}={}){
  label.setAttribute('aria-expanded',String(open));
  label.firstChild.nodeValue=open?'Less ':'More ';
  label.querySelector('span').textContent=open?'−':'+';
  detail.hidden=!open;
  pair.classList.toggle('is-reading',open);
  intro.hidden=open;
  hint.textContent=open?'Choose Enter to step inside The Bedroom.':galleryHint;
  if(!interact)return;
  if(open||location.hash===openLink){
    history.replaceState(history.state,'',open?openLink:'#i-panels');
  }
  if(open&&!reduce.matches){
    detail.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,easing:curve});
  }
  if(!entering)focusAt(open?dismiss:label);
  const node=open?pair:one('#i-panels');
  const bounds=node.getBoundingClientRect();
  if(bounds.top<menu.offsetHeight||bounds.bottom>innerHeight-10){
    node.scrollIntoView({block:'start',behavior:'instant'});
  }
}
label.onclick=()=>panel(detail.hidden,{interact:true});
dismiss.onclick=()=>panel(false,{interact:true});
one('.if-enter').addEventListener('click',()=>{
  if(!detail.hidden)panel(false,{interact:true,entering:true});
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!one('dialog[open]')&&!detail.hidden)panel(false,{interact:true});
});
function followLabelLink(){
  if(location.hash===openLink){
    const walk=one('#if-walk');
    if(!walk.hidden)one('.if-back',walk).click();
    panel(true);
    requestAnimationFrame(()=>pair.scrollIntoView({block:'start',behavior:'instant'}));
  }else if(!detail.hidden)panel(false);
}
addEventListener('hashchange',followLabelLink);
if(location.hash===openLink)followLabelLink();

 const viewer=one('.viewer'),resource=name=>name;
 const titles={'cafe-invitation':'Café Terrace at Night','starry-brush':'The Starry Night','almond-multiplayer':'One brush, two visitors',tour:'InnerFrame · The VR experience',nav:'Follow Vincent',modes:'Choosing a visit mode'};
 all('[data-image],[data-demo]').forEach(btn=>btn.onclick=()=>{
  const video=btn.dataset.demo,subject=video||btn.dataset.image;
  
  const el=document.createElement(video?'video':'img');
  one('#media-title').textContent=btn.dataset.sceneTitle||titles[subject];
  if(video){
    el.controls=true;el.playsInline=true;el.muted=subject!=='tour';el.loop=btn.classList.contains('if-zoom');
    el.poster='media/'+subject+'.jpg';
    if(subject==='tour'){
      const track=document.createElement('track');
      Object.assign(track,{kind:'captions',srclang:'en',label:'English',src:'media/'+subject+'.vtt'});
      el.append(track)
    }
    el.src=resource('media/'+subject+'.mp4');
    el.setAttribute('aria-label',titles[subject]);
  }else{el.src=resource('media/'+subject+(subject==='modes'?'.png':'.jpg'));el.alt=btn.dataset.alt||one('img',btn)?.alt||titles[subject]}
  viewer.replaceChildren(el);reveal(lightbox);
  if(video){
    el.play().catch(()=>{ /* Browser can require a separate tap. Native controls remain available. */ });
    el.addEventListener('error',()=>{
      const fallback=document.createElement('a');
      fallback.className='if-fallback';fallback.href=el.src;fallback.textContent='Open '+titles[subject]+' as MP4';
      viewer.append(fallback)
    },{once:true});
  }
});
lightbox.addEventListener('close',()=>{one('video',viewer)?.pause();viewer.replaceChildren()});

})();
/* Shared InnerFrame interactions. The illustration uses real Unity stills and an example line. */
(()=>{
 'use strict';
 const page=document.querySelector('article.inner');
 const pick=q=>page.querySelector(q);
 const stage=pick('.if-stage'),bubble=pick('.if-bubble'),grip=pick('.if-grip'),close=pick('.if-dismiss'),recall=pick('.if-recall'),live=pick('.if-sr');
 let drag=null,px=.5,py=.68;
 const clamp=(v,n)=>Math.max(0,Math.min(n,v));
 const space=()=>[Math.max(1,stage.clientWidth-bubble.offsetWidth-20),Math.max(1,recall.offsetTop-bubble.offsetHeight-19)];
 function place(x,y){
   if(!stage.clientWidth||bubble.hidden)return;
   const [w,h]=space();
   if(x!=null){px=clamp(x-10,w)/w;py=clamp(y-10,h)/h}
   bubble.style.left=(px*w+10)+'px';bubble.style.top=(py*h+10)+'px'
 }
 new ResizeObserver(()=>place()).observe(stage);
 grip.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag=[e.clientX-bubble.offsetLeft,e.clientY-bubble.offsetTop];
   grip.setPointerCapture(e.pointerId)
 });
 grip.addEventListener('pointermove',e=>{
   if(drag&&grip.hasPointerCapture(e.pointerId))place(e.clientX-drag[0],e.clientY-drag[1])
 });
 grip.addEventListener('lostpointercapture',()=>drag=null);
 grip.addEventListener('keydown',e=>{
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!delta)return;
   e.preventDefault();const speed=e.shiftKey?32:12;
   place(bubble.offsetLeft+delta[0]*speed,bubble.offsetTop+delta[1]*speed)
 });
 grip.addEventListener('click',e=>{
   if(e.detail===0){py=py>.5?.08:.93;place();live.textContent='Caption moved.'}
 });
 close.onclick=()=>{bubble.hidden=true;recall.focus({preventScroll:true});live.textContent='Sample caption dismissed.'};
 recall.onclick=()=>{
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   bubble.hidden=false;px=.5;py=.22;place();
   if(!reduced)bubble.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220});
   live.textContent='Vincent’s sample line returned above the portrait.';
   grip.focus({preventScroll:true})
 };


 // The two choices share the same framed painting. Enter plays the original Unity transition once.
 const entry=pick('.if-entry'),enter=pick('.if-enter'),walk=pick('#if-walk');
 const film=walk.querySelector('video'),back=pick('.if-back'),replay=pick('.if-replay'),status=pick('.if-step-status');
 const focus=button=>button.focus({preventScroll:true});
 const setFilmControl=()=>{
   replay.textContent=film.ended?'Replay':film.paused?'Play':'Pause';
 };
 function startFilm(){
   film.play().catch(()=>{
     if(walk.hidden)return;
     setFilmControl();
     if(film.error) {
       status.textContent='Preview unavailable. Showing the room.';
       replay.hidden=true;
       film.poster='media/room.jpg';
       film.load();
     }
   });
 }
 for(const event of ['pause','play','ended'])film.addEventListener(event,setFilmControl);
 film.addEventListener('ended',()=>status.textContent='Inside The Bedroom. Replay the transition or return to the gallery.');
 enter.addEventListener('click',()=>{
   entry.hidden=true;
   walk.hidden=false;
   replay.hidden=false;
   status.textContent='Entering The Bedroom.';
   film.currentTime=0;
   startFilm();focus(back)
 });
 replay.addEventListener('click',()=>{
   if(film.ended)film.currentTime=0;
   if(film.paused)startFilm();else film.pause()
 });
 function gallery(){
   film.pause();
   walk.hidden=true;
   entry.hidden=false;
   status.textContent='Back in the gallery.';
   focus(enter)
 }
 back.addEventListener('click',gallery);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!walk.hidden&&!document.querySelector('dialog[open]'))gallery()
 });
 const pauseIfHidden=()=>{if(document.hidden||document.querySelector('dialog[open]'))film.pause()};
 document.addEventListener('visibilitychange',pauseIfHidden);
 const dialogs=new MutationObserver(pauseIfHidden);
 document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)film.pause()}).observe(pick('#i-panels'));
})();

/* The Bedroom and Almond Blossom are visitor-controlled. */
document.querySelectorAll('.if-scene').forEach(scene=>{
  const shots=[...scene.querySelectorAll('.if-views img')];
  const notes=scene.querySelectorAll('.if-notes p');
  const step=scene.querySelector('.if-step');
  const zoom=scene.querySelector('.if-expand');
  const title=zoom.dataset.sceneTitle;
  let index=0;
  step.addEventListener('click',()=>{
    const next=(index+1)%shots.length;
    const shot=shots[next];
    const position=(next+1)+' of '+shots.length;
    const action=shot.dataset.action;
    shots[index].setAttribute('aria-hidden','true');
    notes[index].setAttribute('aria-hidden','true');
    shot.removeAttribute('aria-hidden');
    notes[next].removeAttribute('aria-hidden');
    step.querySelector('.if-position').textContent=(next+1)+' / '+shots.length;
    step.querySelector('.if-label').textContent=action;
    step.classList.toggle('is-last',next===shots.length-1);
    step.setAttribute('aria-label',action+' · '+title+' · '+position);
    zoom.dataset.image=shot.getAttribute('src').split('/').pop().replace(/\.jpg$/,'');
    zoom.dataset.alt=shot.alt;
    zoom.setAttribute('aria-label','Enlarge '+title+' · '+position);
    index=next;
  });
});

/* Start muted clips in view. Remember a deliberate pause across scroll and modal changes. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.if-film').forEach(card=>{
   const film=card.querySelector('video'), control=card.querySelector('.if-motion');
   const title=document.getElementById(card.getAttribute('aria-labelledby')).textContent;
   let visible=false, intent=null;
   film.muted=true;
   if(reduced.matches)film.autoplay=false;
   function state(){
     const action=film.paused?'Play ':'Pause ';
     control.classList.toggle('playing',!film.paused);
     control.setAttribute('aria-label',action+title);
     control.title=action+title;
   }
   function sync(){
     const enabled=intent===true || (intent===null && !reduced.matches);
     if(visible && !document.hidden && !document.querySelector('dialog[open]') && enabled){
       film.play().catch(state);
     }else film.pause();
   }
   const toggle=()=>{
     intent=film.paused;
     if(intent)visible=true;
     sync()
   };
   control.addEventListener('click',toggle);
   film.addEventListener('click',toggle);
   film.addEventListener('play',state);
   film.addEventListener('pause',state);
   film.addEventListener('error',()=>{
     control.hidden=true;
     film.removeEventListener('click',toggle);
     film.addEventListener('click',()=>card.querySelector('.if-zoom').click())
   });
   state();
   reduced.addEventListener('change',()=>{intent=null;sync()});
   new IntersectionObserver(entries=>{
     visible=entries[entries.length-1].intersectionRatio>=.25;
     sync()
   },{threshold:[0,.25]}).observe(film);
   document.addEventListener('visibilitychange',sync);
   const dialogs=new MutationObserver(sync);
   document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
 });
})();

/* A local diagram of the shared brush. No headset or room connection is required. */
(()=>{
 const duet=document.querySelector('.if-duet'), button=duet.querySelector('.if-paint');
 const hands=duet.querySelectorAll('.if-guest b'), status=duet.querySelector('.if-result');
 const states=[
   ['Paint the first bud','Visitor 1 has the brush. Watch both windows.',1],
   ['Put the brush down','The first flower opens for both visitors.',1],
   ['Pick up as Visitor 2','The brush returns to the windowsill.',0],
   ['Paint the next bud','Visitor 2 has the brush. The first flower stays open.',2],
   ['Try again','Both visitors see the two flowers they painted together.',2]
 ];
 let step=0;
 button.addEventListener('click',()=>{
   step=(step+1)%states.length;
   const [action,result,owner]=states[step];
   duet.dataset.step=String(step);
   hands.forEach((label,i)=>label.textContent=i+1===owner?'Holding brush':owner?'Watching':'Hands free');
   status.textContent=result;
   button.querySelector('span').textContent=action;
 });
})();
