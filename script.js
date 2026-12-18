document.documentElement.classList.add('js');
const loader=document.querySelector('.loader'), count=document.querySelector('#load-count'), bar=document.querySelector('.loader-track i');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let start=performance.now(), finished=false;
function finish(){if(finished)return;finished=true;count.textContent='100%';bar.style.transform='scaleX(1)';setTimeout(()=>{loader.classList.add('done');document.body.classList.add('ready')},reduced?0:180);}
function tick(now){const p=Math.min(100,Math.floor((now-start)/14));count.textContent=String(p).padStart(2,'0')+'%';bar.style.transform='scaleX('+(p/100)+')';if(p<100)requestAnimationFrame(tick);else finish();}
if(reduced)finish();else requestAnimationFrame(tick);
setTimeout(finish,3000);
const nav=document.querySelector('.nav'),toggle=document.querySelector('.menu-toggle');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu')});
nav.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu')}));
const reveal=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!reduced){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});reveal.forEach(el=>observer.observe(el));}else reveal.forEach(el=>el.classList.add('visible'));
const cases={
doom:{title:'The Villain',image:'assets/doom.webp',intro:'A music-culture editorial concept built around the visual mythology of MF DOOM.',challenge:'Capture an instantly recognisable underground aesthetic without relying on a conventional portrait-led layout.',approach:'High-contrast imagery, gritty collage, dramatic red accents and vivid graphic details create a poster with the energy of independent music culture.',deliverables:'Editorial poster, visual art direction and campaign key visual.'},
ye:{title:'Beyond the Sound',image:'assets/ye.webp',intro:'A bold music artwork concept exploring the relationship between sound, identity and memory.',challenge:'Translate a complex musical identity into a compact, impactful visual composition.',approach:'Electric blue, oversized type, monochrome photography and record-inspired elements produce a dynamic, layered narrative.',deliverables:'Music poster, campaign artwork and type-led graphic identity.'},
kendrick:{title:'Voice of Culture',image:'assets/kendrick.webp',intro:'A culture-first editorial campaign concept inspired by Kendrick Lamar’s musical influence.',challenge:'Make a powerful editorial statement using a limited palette and a strong visual hierarchy.',approach:'Strong yellow-blue contrast, distressed layers and dominant typography give the portrait a raw, expressive visual language.',deliverables:'Editorial key art, poster and social campaign visual direction.'}};
const dialog=document.querySelector('#case-dialog');
let lastCard=null,closing=false,closeTimer;
function openCase(card){
  if(dialog.open)return;
  const c=cases[card.dataset.case];
  if(!c)return;
  lastCard=card;closing=false;
  dialog.classList.remove('is-closing');
  const image=dialog.querySelector('#dialog-image');
  image.src=c.image;image.alt=c.title+' poster';
  for(const key of ['title','intro','challenge','approach','deliverables'])dialog.querySelector('#dialog-'+key).textContent=c[key];
  dialog.showModal();document.body.classList.add('modal-open');
  dialog.scrollTop=0;
  dialog.querySelector('.close-dialog').focus({preventScroll:true});
}
function closeCase(){
  if(!dialog.open||closing)return;
  closing=true;
  if(reduced){dialog.close();return}
  dialog.classList.add('is-closing');
  closeTimer=setTimeout(()=>{if(dialog.open)dialog.close()},285);
}
document.querySelectorAll('.case-card').forEach(card=>card.addEventListener('click',()=>openCase(card)));
dialog.querySelector('.close-dialog').addEventListener('click',closeCase);
dialog.addEventListener('click',e=>{if(e.target===dialog)closeCase()});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeCase()});
dialog.addEventListener('close',()=>{
  clearTimeout(closeTimer);closing=false;
  dialog.classList.remove('is-closing');
  document.body.classList.remove('modal-open');
  if(lastCard)lastCard.focus({preventScroll:true});
});
document.querySelector('#contact-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;const name=new FormData(form).get('name').trim();const status=document.querySelector('#form-status');status.textContent='Thanks, '+name+'! Your demo enquiry is complete. No message was sent.';status.classList.add('success');form.reset();status.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});});

// Interaction choreography: frame-rate independent spring smoothing, no external libraries.
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const mix=(current,target,k)=>current+(target-current)*k;
const springStates=new Set();
let springFrame=0,lastSpringTime=0;
function scheduleSpring(state){
  springStates.add(state);
  if(!springFrame){lastSpringTime=performance.now();springFrame=requestAnimationFrame(runSprings)}
}
function runSprings(time){
  const dt=clamp(time-lastSpringTime,1,40);lastSpringTime=time;
  const k=1-Math.exp(-dt/66);
  for(const state of springStates){
    let moving=false;
    for(const key of Object.keys(state.target)){
      state.now[key]=mix(state.now[key],state.target[key],k);
      if(Math.abs(state.now[key]-state.target[key])>.015)moving=true;
    }
    if(!moving)Object.assign(state.now,state.target);
    state.draw(state.now);
    if(!moving)springStates.delete(state);
  }
  springFrame=springStates.size?requestAnimationFrame(runSprings):0;
}
const cardStates=[];
document.querySelectorAll('.case-card').forEach(card=>{
  const art=card.querySelector('.case-art'),label=card.querySelector('.view-case');
  const init={rx:0,ry:0,ix:0,iy:0,x:50,y:50,shine:0,lx:70,ly:30};
  const state={now:{...init},target:{...init},active:false,draw(v){
    for(const [key,val] of Object.entries({'--rx':v.rx+'deg','--ry':v.ry+'deg','--ix':v.ix+'px','--iy':v.iy+'px','--cx':v.x+'%','--cy':v.y+'%','--glare':v.shine,'--label-x':v.lx+'px','--label-y':v.ly+'px'}))art.style.setProperty(key,val);
  }};
  cardStates.push(state);
  let rect;
  function aim(e){
    if(reduced||!finePointer.matches||e.pointerType==='touch')return;
    if(!rect)rect=art.getBoundingClientRect();
    const x=clamp((e.clientX-rect.left)/rect.width,0,1), y=clamp((e.clientY-rect.top)/rect.height,0,1);
    state.active=true;
    const lx=clamp(x*rect.width,Math.min(rect.width/2,label.offsetWidth/2+10),Math.max(rect.width/2,rect.width-label.offsetWidth/2-10));
    const ly=clamp(y*rect.height,30,Math.max(30,rect.height-30));
    Object.assign(state.target,{rx:(.5-y)*13,ry:(x-.5)*13,ix:(x-.5)*-13,iy:(y-.5)*-13,x:x*100,y:y*100,shine:.85,lx,ly});
    card.classList.add('motion-hover');scheduleSpring(state);
  }
  function reset(){
    rect=null;state.active=false;card.classList.remove('motion-hover');
    Object.assign(state.target,init);scheduleSpring(state);
  }
  art.addEventListener('pointerenter',e=>{rect=art.getBoundingClientRect();if(!reduced&&finePointer.matches&&e.pointerType!=='touch'){aim(e);state.now.lx=state.target.lx;state.now.ly=state.target.ly}});
  art.addEventListener('pointermove',aim);
  art.addEventListener('pointerleave',reset);
  art.addEventListener('animationend',e=>{if(e.animationName==='poster-reveal')card.classList.add('poster-ready')});
  card.addEventListener('click',reset);
});
if(!reduced&&finePointer.matches){
  document.querySelectorAll('.nav-service,.hero-arrow,.text-link,.send').forEach(el=>{
    const state={now:{x:0,y:0},target:{x:0,y:0},active:false,draw(v){el.style.setProperty('--mag-x',v.x+'px');el.style.setProperty('--mag-y',v.y+'px')}};
    let r;
    el.addEventListener('pointerenter',()=>{r=el.getBoundingClientRect()});
    el.addEventListener('pointermove',e=>{if(!r||e.pointerType==='touch')return;state.active=true;state.target.x=clamp((e.clientX-r.left-r.width/2)*.16,-9,9);state.target.y=clamp((e.clientY-r.top-r.height/2)*.19,-6,6);scheduleSpring(state)});
    el.addEventListener('pointerleave',()=>{r=null;state.active=false;state.target.x=state.target.y=0;scheduleSpring(state)});
  });
}

// One frame per scroll event: native scrolling stays in control; no wheel interception.
const hero=document.querySelector('.hero'),meter=document.querySelector('.scroll-meter span'),orbit=document.querySelector('.orbit-right'),track=document.querySelector('.track');
let scrollFrame=0,previousY=scrollY,previousTime=performance.now(),velocity=0,marqueeRate=1,marqueeAnim=null,marqueeVisible=true;
function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)}
function updateScroll(time){
  scrollFrame=0;
  const y=scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  meter.style.transform='scaleX('+clamp(y/max,0,1)+')';
  if(!reduced&&hero){
    const p=clamp(y/Math.max(1,hero.offsetHeight),0,1);
    hero.style.setProperty('--hero-shift',p*58+'px');
    hero.style.setProperty('--glow-shift',p*-24+'px');
    hero.style.setProperty('--strip-shift',p*-13+'px');
    if(orbit)orbit.style.setProperty('--orb-y',p*-50+'px');
    const elapsed=clamp(time-previousTime,12,150);
    velocity=clamp((y-previousY)/elapsed,-2.5,2.5);
    previousY=y;previousTime=time;
    if(marqueeVisible)boostMarquee();
  }
}
let marqueeFrame=0,marqueeLast=0;
function boostMarquee(){
  if(!marqueeFrame){marqueeLast=performance.now();marqueeFrame=requestAnimationFrame(updateMarquee)}
}
function updateMarquee(now){
  const dt=clamp(now-marqueeLast,1,40);marqueeLast=now;
  const target=1+Math.abs(velocity)*.32;
  marqueeRate=mix(marqueeRate,target,1-Math.exp(-dt/180));
  velocity*=Math.exp(-dt/180);
  if(!marqueeAnim&&track.getAnimations)marqueeAnim=track.getAnimations().find(a=>a.animationName==='marquee');
  if(marqueeAnim&&typeof marqueeAnim.updatePlaybackRate==='function')marqueeAnim.updatePlaybackRate(marqueeRate);
  if(Math.abs(marqueeRate-1)>.005||Math.abs(velocity)>.01){marqueeFrame=requestAnimationFrame(updateMarquee)}else{marqueeFrame=0;marqueeRate=1;if(marqueeAnim&&typeof marqueeAnim.updatePlaybackRate==='function')marqueeAnim.updatePlaybackRate(1)}
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll,{passive:true});onScroll();
if(!reduced&&'IntersectionObserver' in window){
  const offscreen=new IntersectionObserver(entries=>{for(const e of entries){marqueeVisible=e.isIntersecting;track.style.animationPlayState=marqueeVisible?'':'paused'}},{rootMargin:'120px'});
  offscreen.observe(track.closest('.marquee-wrap'));
}
