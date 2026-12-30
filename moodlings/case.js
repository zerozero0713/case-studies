(()=>{
'use strict';
const one=(q,r=document)=>r.querySelector(q),all=(q,r=document)=>[...r.querySelectorAll(q)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const header=one('#header'),lightbox=one('#lightbox'),menu=one('#mobile-menu');
const current='moodlings',curve='cubic-bezier(.22,.8,.21,1)';
function reveal(d){d.showModal()}
one('.menu-toggle').onclick=()=>reveal(menu);
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('#mobile-menu a').forEach(a=>a.addEventListener('click',()=>menu.close()));
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
const nav=all('#header nav a'),chapters=nav.map(a=>one(a.hash));
function highlight(){
 let n=0;
 chapters.forEach((c,i)=>{if(c.getBoundingClientRect().top<header.offsetHeight+innerHeight*.24)n=i});
 if(scrollY+innerHeight>=document.body.scrollHeight-4)n=nav.length-1;
 nav.forEach((a,i)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',highlight,{passive:true});addEventListener('resize',highlight);highlight();
const steps=all('.walk-tabs button');
steps.forEach((s,i)=>{
 s.onclick=()=>{
   for (const e of steps){
    const chosen=e===s;
    e.setAttribute('aria-pressed',String(chosen));
    document.getElementById(e.getAttribute('aria-controls')).hidden=!chosen;
   }
 };
 s.onkeydown=ev=>{
   const j={ArrowUp:i-1,ArrowLeft:i-1,ArrowDown:i+1,ArrowRight:i+1,Home:0,End:steps.length-1}[ev.key];
   if(j==null)return;
   ev.preventDefault();
   const el=steps[(j+steps.length)%steps.length];
   el.focus({preventScroll:true});el.click();
 };
});
const reportChoices=all('.report-choices button');
function showReport(choice){
  if(choice.getAttribute('aria-pressed')==='true')return;
  for(const b of reportChoices){
    const active=b===choice;
    b.setAttribute('aria-pressed',String(active));
    const example=document.getElementById(b.getAttribute('aria-controls'));
    example.hidden=!active;
    if(active&&!reduce.matches)for(const item of example.children)item.animate([{opacity:.26},{opacity:1}],{duration:220,easing:curve});
  }
}
reportChoices.forEach((button,index)=>{
  button.addEventListener('click',()=>showReport(button));
  button.addEventListener('keydown',event=>{
    const n=reportChoices.length;
    const to={ArrowLeft:(index+n-1)%n,ArrowRight:(index+1)%n,Home:0,End:n-1}[event.key];
    if(to===undefined)return;
    event.preventDefault();
    reportChoices[to].focus({preventScroll:true});
    showReport(reportChoices[to]);
  });
});
const scenarios=all('.scene-tabs button');
for(const tab of scenarios){
  tab.onclick=()=>{
    for(const other of scenarios){
      other.setAttribute('aria-pressed',String(other===tab));
      document.getElementById(other.getAttribute('aria-controls')).hidden=other!==tab;
    }
  };
  tab.onkeydown=e=>{
    const i=scenarios.indexOf(tab);
    const target={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:scenarios.length-1}[e.key];
    if(target==null)return;
    e.preventDefault();
    const b=scenarios[(target+scenarios.length)%scenarios.length];
    b.focus({preventScroll:true});b.click();
  };
}
const viewer=one('.viewer');
const titles={daily:'Daily mood trend',week:'Weekly mood distribution',monthly:'Monthly self-rating',recap:'Monthly summary',map:'Choosing two feelings on the map',flip:'The Excited card in Monster Collection',m1:'Pick an island',m7:'Add context',settings:'Before · Export settings','sharing-en':'After · Mood trends only','sharing-zh':'After · 只分享情緒趨勢',preview:'Report preview',m18:'Building Moodlings',guide:'Choose a starting point',first:'Excited',pair:'Excited and anxious',whole:'The full emotion map'};
const resource=name=>name;
const saveData=!!navigator.connection?.saveData;
function setupPreview(card){
  const preview=one('video',card),toggle=one('.demo-toggle',card);
  const name=preview.id==='flip-preview'?'card flip':'map';
  let visible=false,intent='auto';
  preview.muted=true;
  function updateControl(){
    const playing=!preview.paused&&!preview.ended;
    const label=(preview.ended?'Replay':playing?'Pause':'Play')+' '+name+' preview';
    toggle.dataset.state=preview.ended?'ended':playing?'playing':'paused';
    toggle.title=label;
    toggle.setAttribute('aria-label',label);
    card.classList.toggle('previewing',playing);
  }
  function sync(){
    const active=visible && current==='moodlings' && !document.hidden && !one('dialog[open]');
    const wanted=intent==='manual'||(intent==='auto'&&!reduce.matches&&!saveData);
    if(!active||!wanted||preview.ended){
      if(!preview.paused)preview.pause();
      return;
    }
    if(!preview.paused)return;
    if(!preview.hasAttribute('src'))preview.src=resource(preview.dataset.movie);
    preview.play().catch(err=>{
      if(err.name==='AbortError')return;
      intent='paused';
      updateControl();
    });
  }
  function pause(){
    intent='paused';
    preview.pause();
  }
  toggle.addEventListener('click',()=>{
    if(!preview.paused&&!preview.ended){pause();return}
    intent='manual';
    if(preview.ended)preview.currentTime=0;
    visible=true;
    sync();
  });
  one('[data-demo]',card).addEventListener('click',()=>{
    pause();
    // The small card should show the collection again when the viewer closes.
    if(preview.id==='flip-preview' && preview.currentTime>0){
      preview.currentTime=0;
      updateControl();
    }
  });
  for(const event of ['play','pause','ended','error'])preview.addEventListener(event,updateControl);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      visible=entry.isIntersecting&&entry.intersectionRatio>=.6;
      sync();
    },{threshold:[0,.6,1],rootMargin:'-130px 0px 0px'});
    observer.observe(preview);
  }
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{if(reduce.matches)pause();else sync()});
  updateControl();
  return sync;
}
const previews=all('.demo-card').map(setupPreview);
const dialogState=new MutationObserver(()=>previews.forEach(sync=>sync()));
for(const dialog of all('dialog'))dialogState.observe(dialog,{attributes:true,attributeFilter:['open']});
all('[data-image],[data-demo]').forEach(btn=>btn.onclick=()=>{
  const video=btn.dataset.demo,subject=video||btn.dataset.image;
  const el=document.createElement(video?'video':'img');
  one('#media-title').textContent=titles[subject];
  if(video){
    el.controls=true;el.playsInline=true;el.muted=true;
    const preview=one('video[data-movie]',btn);
    if(preview)el.poster=preview.poster;
    el.src=resource(preview?.dataset.movie||'media/'+subject+'.mp4');
    el.setAttribute('aria-label',titles[subject]);
  }else{el.src=resource('media/'+subject+(['guide','first','pair','whole'].includes(subject)?'.webp':'.jpg'));el.alt=one('img',btn)?.alt||titles[subject]}
  viewer.replaceChildren(el);reveal(lightbox);
  if(video)el.play().catch(()=>{});
});
lightbox.addEventListener('close',()=>{one('video',viewer)?.pause();viewer.replaceChildren()});
// Keep the click target at the plane's nose, independent of animation timing.
(()=>{
const plane={name:'粉彩紙飛機',hot:[2,2],art:`
   <path d="M2 2.1 28.5 11.3 18.9 15.7 14.2 25.4 10.3 19.2 5.3 23.1Z" fill="url(#paper)"/>
   <path d="M2 2.1 18.9 15.7 14.2 25.4 10.3 19.2Z" fill="#9696c1"/>
   <path d="M2 2.1 18.9 15.7 14.2 25.4Z" fill="url(#blue)"/>
   <path d="M2 2.1 10.3 19.2 5.3 23.1Z" fill="#f8ccda"/>
   <path d="M6.4 5.2 22.8 11.2M6.8 8.1 14.1 21" fill="none" stroke="#fffdf8" stroke-width="1.2"/>`};
function cursorURL(p,active=false){
 const svg=`<svg width="28" height="28" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id="blue" x1=".2" y1="0" x2=".9" y2="1"><stop stop-color="${active?'#fac4d9':'#b8b0ea'}"/><stop offset=".48" stop-color="${active?'#ffe5ec':'#e3dbf9'}"/><stop offset="1" stop-color="${active?'#e299b6':'#94c9eb'}"/></linearGradient>
   <linearGradient id="paper" x1="0" x2="1" y1="0" y2=".6"><stop stop-color="#fffcf8"/><stop offset="1" stop-color="${active?'#ffbfd4':'#c9bff0'}"/></linearGradient>
  </defs>
  <g stroke-linejoin="round" stroke-linecap="round" stroke-width="1.28" stroke="#463d54">${p.art}</g></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29');
}
const root=document.documentElement;
for(const active of [false,true]){
  const cursor='url("'+cursorURL(plane,active)+'") '+plane.hot.join(' ')+', '+(active?'pointer':'auto');
  root.style.setProperty(active?'--cursor-link':'--cursor-base',cursor);
}
const cursorLayer=one('#plane-trail');
const fine=matchMedia('(pointer:fine) and (forced-colors:none)');
const trail={ms:860,length:272};
let flight=0,canvasCtx,dirty=null,previous=null,total=0;
const pointer=[];
const tau=Math.PI*2;
const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a));
const mix=(a,b,k)=>a+(b-a)*k;
const randomish=(a)=>{const n=Math.sin(17.34*a+1.02)*1538.364;return n-Math.floor(n)};
function backing(canvas,width,height){
  const d=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);
  const c=canvas.getContext('2d');
  c.setTransform(d,0,0,d,0,0);
  return c;
}
function drawLine(c,points,alpha){
  const scale=1;
  if(points.length<2||alpha<.01)return;
  const first=points[0],last=points.at(-1),total=last.s-first.s;
  if(total<1)return;
  c.save();c.lineJoin=c.lineCap='round';
  const slice=(s,i)=>{
    const a=points[i-1],b=points[i],t=clamp((s-a.s)/(b.s-a.s||1));
    return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),s};
  };
  function at(s){
    let lo=1,hi=points.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(points[mid].s<s)lo=mid+1;else hi=mid}
    return slice(s,lo)
  }
  function side(s,k){
    const p=at(s),a=at(s-8*scale),b=at(s+8*scale);
    const d=Math.hypot(b.x-a.x,b.y-a.y)||1;
    return {x:p.x-k*(b.y-a.y)/d,y:p.y+k*(b.x-a.x)/d}
  }
  const dark=header.classList.contains('night');
  const opacity=alpha*clamp(total/(29*scale));
  c.translate(12,13);
  const count=Math.max(8,Math.min(110,Math.ceil(total/(3*scale))));
  const colors=dark?[[255,202,216],[206,191,255],[165,221,254]]:[[225,137,168],[156,141,213],[99,169,211]];
  function pastel(t){
    const idx=t<.5?0:1,f=idx===0?2*t:2*t-1;
    return 'rgb('+colors[idx].map((v,i)=>Math.round(mix(v,colors[idx+1][i],f))).join(',')+')';
  }
  // A feathered stroke with a pencil-thin center. Width and saturation disappear at the tail.
  for(const [width,weight] of [[5,.11],[1.27,.78]]){
    let p=first;
    for(let i=1;i<=count;i++){
      const t=i/count,q=at(mix(first.s,last.s,t));
      c.globalAlpha=opacity*weight*Math.pow(t,.86);
      c.lineWidth=scale*width*(.24+.76*Math.sqrt(t));
      c.strokeStyle=pastel(t);
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();p=q;
    }
  }
  const grain=6.7*scale;
  for(let i=Math.ceil(first.s/grain);i*grain<last.s;i++){
    const t=(i*grain-first.s)/total;
    const p=side(i*grain,(randomish(i+9)-.5)*(1-t)*24*scale);
    c.globalAlpha=opacity*clamp(total/(100*scale))*(.34+.42*randomish(i))*Math.pow(t,.55)*clamp((1-t)*4);
    c.fillStyle=pastel(randomish(i+1));
    c.beginPath();c.arc(p.x,p.y,(.42+.88*randomish(i+43))*scale,0,tau);c.fill();
  }
  // The small beads echo the orbit around the pointer in the original illustration.
  const pitch=86*scale;
  for(let n=Math.ceil(first.s/pitch);n*pitch<last.s;n++){
    const t=(n*pitch-first.s)/total;
    const p=at(n*pitch);const r=(n%2?2.5:3.25)*scale;
    c.globalAlpha=opacity*clamp((total-19*scale)/(48*scale))*clamp(t*2.7)*clamp((1-t)*7)*.87;
    c.fillStyle=['#efb3c5','#b6d9ed','#c5b7e5'][n%3];c.strokeStyle=dark?'#fff8ee':'#84778c';c.lineWidth=.66*scale;
    c.beginPath();c.arc(p.x,p.y,r,0,tau);c.fill();c.stroke();
  }
  c.restore()
}

function softened(list){
  if(list.length<=2)return list;
  const out=[list[0]];
  for(let k=1;k<list.length-1;k++){
    const p=list[k],q=list[k+1],a=out.at(-1);
    const x=(p.x+q.x)/2,y=(p.y+q.y)/2,s=(p.s+q.s)/2;
    for(let j=1;j<=4;j++){
      const t=j/4,u=1-t;
      out.push({x:a.x*u*u+2*t*u*p.x+x*t*t,y:a.y*u*u+2*t*u*p.y+y*t*t,s:mix(a.s,s,t)});
    }
  }
  out.push(list.at(-1));return out;
}
function span(raw,now){
  if(raw.length<2)return [];
  const from=Math.max(raw.at(-1).s-trail.length,raw[0].s);
  while(raw.length>1&&(raw[1].s<from||raw[1].time<=now-trail.ms))raw.shift();
  if(raw.length<2)return [];
  const a=raw[0],b=raw[1];
  const f=clamp(Math.max((from-a.s)/(b.s-a.s||1),(now-trail.ms-a.time)/(b.time-a.time||1)));
  const begin={x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),s:mix(a.s,b.s,f)};
  return softened([begin,...raw.slice(1)]);
}
function clearFlight(){
  cancelAnimationFrame(flight);flight=0;previous=null;pointer.length=0;total=0;
  if(dirty&&canvasCtx)canvasCtx.clearRect(...dirty);
  dirty=null;
}
function resetCanvas(){
  clearFlight();
  canvasCtx=(!reduce.matches&&fine.matches)?backing(cursorLayer,innerWidth,innerHeight):null;
  if(!canvasCtx)cursorLayer.width=cursorLayer.height=0;
}
function paintLive(now){
  flight=0;
  if(dirty){canvasCtx.clearRect(...dirty);dirty=null}
  if(!pointer.length)return;
  const lag=Math.max(0,now-pointer.at(-1).time);
  if(lag>trail.ms||document.hidden||one('dialog[open]'))return clearFlight();
  const pts=span(pointer,now);
  if(pts.length>1){
    const xx=pts.map(p=>p.x),yy=pts.map(p=>p.y),x=Math.min(...xx),y=Math.min(...yy);
    dirty=[Math.floor(x)-54,Math.floor(y)-54,Math.ceil(Math.max(...xx)-x)+110,Math.ceil(Math.max(...yy)-y)+110];
    drawLine(canvasCtx,pts,Math.pow(clamp(1-lag/trail.ms),.88));
  }
  if(pointer.length>1)flight=requestAnimationFrame(paintLive);
}
function input(e){
  if(!canvasCtx)return;
  if(e.pointerType==='touch'||e.target.closest('video,dialog,input'))return clearFlight();
  const now=performance.now(),x=e.clientX,y=e.clientY;
  if(previous){
    const dist=Math.hypot(x-previous.x,y-previous.y);
    if(now-previous.time>185||dist>Math.max(395,innerWidth*.7))clearFlight();
    else if(dist<1.1)return;
    else total+=dist;
  }
  pointer.push(previous={x,y,time:now,s:total});
  if(pointer.length>200)pointer.shift();
  if(!flight)flight=requestAnimationFrame(paintLive);
}
window.addEventListener('pointermove',input,{passive:true});
root.addEventListener('pointerleave',clearFlight);
window.addEventListener('pointercancel',clearFlight);
window.addEventListener('blur',clearFlight);
document.addEventListener('visibilitychange',clearFlight);
window.addEventListener('resize',resetCanvas);
fine.addEventListener('change',resetCanvas);
reduce.addEventListener('change',resetCanvas);
resetCanvas();
})();


})();