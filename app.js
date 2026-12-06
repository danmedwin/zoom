// Zoom explorer engine: scale rail, camera, input, info cards, transitions, settings.
// Levels register with Z.register(id, def). def: {world:{rx,ry}, start:{x,y,z}, zmin, zmax, note,
//   init(api), draw(api), hit(x,y,api) -> {k, name?, ring:()=>[x,y,r]},
//   up()   -> [x,y,r]: the circle in this level's world that the next level out shows as one small object (e.g. the whole Earth),
//   extent: world radius of this level's scene around its up-circle; beyond it the scene fades out while it shrinks,
//   down() -> [x,y,r]: the circle in this level's world where the next level in lives (e.g. Earth on its orbit) }
// During a transition the engine keeps the smaller level's up-circle and the larger level's down-circle
// on exactly the same screen circle, so the linking object is one object at one position and size in both drawings.
(function(){
const L=window.LEVELS,$=id=>document.getElementById(id),TAU=Math.PI*2;
const defs={},art={};// art: drawings shared between levels, so a linking object is literally the same picture in both
const sup=n=>String(n).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const store={get(k,d){try{const v=localStorage.getItem('zx-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('zx-'+k,JSON.stringify(v))}catch(e){}}};

// ---------- rail ----------
const ol=$('lv');
ol.insertAdjacentHTML('beforeend',L.map((l,i)=>`<li><button class="tk" data-i="${i}" aria-label="${l.name}, 10 to the ${l.exp} metres"><span>${l.name}<small>10${sup(l.exp)} m</small></span></button></li>`).join(''));
const ticks=[...ol.querySelectorAll('.tk')];
ticks.forEach(b=>b.onclick=()=>{stopPlay();go(+b.dataset.i)});
$('up').onclick=()=>{stopPlay();go(cur+1)};
$('dn').onclick=()=>{stopPlay();go(cur-1)};
let tt;const toast=m=>{const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
function placeMarker(f){// f = fractional level index
  const a=ticks[Math.floor(f)]||ticks[0],b=ticks[Math.ceil(f)]||a,r=ol.getBoundingClientRect();
  const ya=a.getBoundingClientRect(),yb=b.getBoundingClientRect(),k=f-Math.floor(f);
  const y=(ya.top+ya.height/2)*(1-k)+(yb.top+yb.height/2)*k-r.top;$('mk').style.top=y+'px'}

// ---------- canvas ----------
const cv=$('c'),ctx=cv.getContext('2d');
let W=1,H=1,DPR=1;
const off=[document.createElement('canvas'),document.createElement('canvas')];
function resize(){placeHint();DPR=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth||1;H=cv.clientHeight||1;for(const c of [cv,...off]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}placeMarker(shownF)}
const ro=new ResizeObserver(resize);ro.observe(cv);

// ---------- state ----------
let cur=3,shownF=3,t=0,motion=store.get('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches),paused=!motion,sel=null;
let trans=null;// {from,to,p}
const cams={};
const camOf=i=>cams[i]||(cams[i]=Object.assign({x:0,y:0,z:1,vx:0,vy:0},defOf(i).start||{}));
const defOf=i=>defs[L[i].id]||placeholder;
let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;

// view = {S,cx,cy}: an explicit camera used during transitions; without it the level's own camera is used
function makeApi(i,c,view,target){
  const cam=camOf(i),S0=cam.z*Math.min(W,H)/1000,S=view?view.S:S0,k=view?S/S0:1,cx=view?view.cx:cam.x,cy=view?view.cy:cam.y;
  return {ctx:c,t,W,H,DPR,S,k,cx,cy,paused,R,TAU,cam,level:L[i],art,
    layer(dd){const s=S*dd;c.setTransform(DPR*s,0,0,DPR*s,DPR*(W/2-cx*s),DPR*(H/2-cy*s))},
    screen(){c.setTransform(DPR,0,0,DPR,0,0)},
    toScreen(x,y){return[(x-cx)*S+W/2,(y-cy)*S+H/2]},
    sel:target?sel:null}}
// the circle that links level i to its neighbour: which = 'up' (seen from the next level out) or 'down' (where the next level in lives)
function linkOf(i,which){const d=defOf(i),c=camOf(i),f=d[which]||(which==='down'?d.anchor:null),dr=which==='up'?620:8;let v=f?f():null;
  if(!v)v=[c.x,c.y,dr];return[v[0],v[1],v[2]||dr]}
const viewFor=(lk,P,r)=>{const S=r/lk[2];return{S,cx:lk[0]-(P[0]-W/2)/S,cy:lk[1]-(P[1]-H/2)/S}};
function drawLevel(i,c,view){
  const d=defOf(i);c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=1;c.fillStyle=L[i].bg;c.fillRect(0,0,W,H);
  if(!d._init){d._init=true;d.init&&d.init(makeApi(i,c))}
  const api=makeApi(i,c,view,true);d.draw(api);
  if(sel&&!view){const r=sel.ring();api.layer(1);c.beginPath();c.arc(r[0],r[1],r[2],0,TAU);c.strokeStyle='#ffcf5c';c.lineWidth=4/api.S;c.setLineDash([14/api.S,10/api.S]);c.lineDashOffset=-t*30/api.S;c.stroke();c.setLineDash([]);
    api.screen();const[sx,sy0]=api.toScreen(r[0],r[1]-r[2]),sy=sy0-10,nm=sel.name||L[i].items[sel.k][0];c.font='600 14px Sora,system-ui,sans-serif';c.textAlign='center';const tw=c.measureText(nm).width;c.fillStyle='rgba(5,16,22,.85)';c.fillRect(sx-tw/2-8,sy-20,tw+16,26);c.fillStyle='#ffcf5c';c.fillText(nm,sx,sy-2)}}

// ---------- placeholder for levels not yet drawn ----------
const placeholder={start:{x:0,y:0,z:1},world:{rx:900,ry:600},
  init(a){this.p=Array.from({length:120},()=>({x:(a.R()-.5)*2400,y:(a.R()-.5)*1600,r:2+a.R()*10,ph:a.R()*TAU,d:.5+a.R()}))},
  draw(a){const c=a.ctx;for(const dd of[.6,1,1.4]){a.layer(dd);for(const p of this.p){if(Math.abs(p.d-dd)>.25)continue;const x=p.x+Math.sin(a.t*.2+p.ph)*30,y=p.y+Math.cos(a.t*.17+p.ph)*30,g=c.createRadialGradient(x,y,0,x,y,p.r*3);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,p.r*3,0,TAU);c.fill()}}
    a.screen();c.textAlign='center';c.fillStyle='rgba(255,255,255,.55)';c.font='300 18px Sora,system-ui,sans-serif';c.fillText('This scene is drawn in a later batch.',a.W/2,a.H/2);c.font='400 14px Sora,system-ui,sans-serif';c.fillStyle='rgba(255,255,255,.4)';c.fillText('The fact and source below are final.',a.W/2,a.H/2+26)},
  hit(){return null}};

// ---------- UI text ----------
function placeHint(){const r=document.querySelector('.head').getBoundingClientRect();$('hint').style.top=Math.round(r.bottom+10)+'px'}
function setTexts(i){const l=L[i],d=defOf(i);requestAnimationFrame(placeHint);
  $('nm').textContent=l.name;$('ex').textContent='10'+sup(l.exp)+' m';$('sb').textContent=l.sub;$('nt').textContent=d.note||'';
  $('ft').textContent=l.fact;$('fqt').textContent='“'+l.src.t+'”';$('fqr').textContent=l.src.r+' ↗';$('fqr').href=l.src.u;
  $('fq').style.display=store.get('src',true)?'':'none';
  document.body.style.background=l.bg;document.title=l.name+' · Infinite Zoom Explorer';
  ticks.forEach((b,j)=>b.toggleAttribute('aria-current',j===i))}
function showInfo(h){sel=h;if(!h){$('info').classList.remove('on');return}
  const it=L[cur].items[h.k];$('ih').textContent=h.name||it[0];$('is').textContent=h.size||it[1];$('id').textContent=it[2];$('iw').textContent=it[3]||'';$('info').classList.add('on')}
$('ix').onclick=()=>showInfo(null);

// ---------- navigation ----------
function go(i,fromPlay){if(i<0||i>=L.length){toast(i<0?'This is the smallest level.':'This is the largest level.');return}
  if(i===cur&&!trans)return;
  if(trans){cur=trans.to;}
  showInfo(null);const from=cur;cur=i;const c=camOf(i),s=defOf(i).start||{};Object.assign(c,{x:s.x||0,y:s.y||0,z:s.z||1,vx:0,vy:0});
  // draw the destination once so that its moving parts (orbits, drifting grains) have positions before the first frame
  if(W>1)try{drawLevel(i,off[1].getContext('2d'))}catch(e){}
  // Play with nothing to read (facts and sources both hidden) is one long, gentle ride: slower moves with a softer start and stop
  const cine=!!fromPlay&&quiet();
  trans={from,to:i,p:0,cine,dur:reduce()?0.01:cine?3.6:Math.min(4,2.4+Math.abs(i-from)*.2)};
  $('fc').classList.add('fade');setTimeout(()=>{setTexts(i);$('fc').classList.remove('fade')},trans.dur*500);
  try{history.replaceState(null,'','#'+L[i].id)}catch(e){location.hash=L[i].id}}
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const quiet=()=>!store.get('fact',true)&&!store.get('src',true);
addEventListener('hashchange',()=>{const i=L.findIndex(l=>'#'+l.id===location.hash);if(i>=0&&i!==cur)go(i)});

// ---------- play ----------
let playing=false,dwell=0,playDir=1;
function stopPlay(){playing=false;$('play').setAttribute('aria-pressed','false');$('play').textContent='▶';$('play').setAttribute('aria-label','Play through all levels')}
$('play').onclick=()=>{if(playing){stopPlay();return}playing=true;dwell=0;$('play').setAttribute('aria-pressed','true');$('play').textContent='❚❚';$('play').setAttribute('aria-label','Stop playing');
  // travel toward whichever end of the scale is farther away (from the top, play zooms in)
  playDir=(L.length-1-cur)>=cur?1:-1};

// ---------- settings ----------
$('gear').onclick=()=>{const on=$('set').classList.toggle('on');$('gear').setAttribute('aria-expanded',on)};
$('optSrc').checked=store.get('src',true);$('optMotion').checked=motion;
const setCard=()=>{document.body.classList.toggle('nofact',!store.get('fact',true));document.body.classList.toggle('nosrc',!store.get('src',true))};setCard();
$('optFact').checked=store.get('fact',true);$('optFact').onchange=e=>{store.set('fact',e.target.checked);setCard()};
$('optSrc').onchange=e=>{store.set('src',e.target.checked);$('fq').style.display=e.target.checked?'':'none';setCard()};
const setPa=()=>{$('pa').textContent=paused?'▶':'❚❚';$('pa').setAttribute('aria-label',paused?'Resume motion':'Pause motion')};
$('optMotion').onchange=e=>{motion=e.target.checked;store.set('motion',motion);paused=!motion;setPa()};
$('pa').onclick=()=>{paused=!paused;setPa()};

// ---------- input ----------
const clampCam=(i)=>{const c=camOf(i),d=defOf(i),w=d.world||{rx:900,ry:600};c.z=Math.max(d.zmin||.6,Math.min(d.zmax||3.5,c.z));c.x=Math.max(-w.rx,Math.min(w.rx,c.x));c.y=Math.max(-w.ry,Math.min(w.ry,c.y))};
const S=()=>camOf(cur).z*Math.min(W,H)/1000;
const toWorld=(sx,sy)=>{const c=camOf(cur),s=S();return[(sx-W/2)/s+c.x,(sy-H/2)/s+c.y]};
function zoomAt(f,sx,sy){if(trans)return;const c=camOf(cur),[a,b]=toWorld(sx,sy);c.z*=f;clampCam(cur);const[e,g]=toWorld(sx,sy);c.x+=a-e;c.y+=b-g;clampCam(cur)}
let hinted=false;const fadeHint=()=>{if(!hinted){hinted=true;setTimeout(()=>$('hint').style.opacity=0,2500)}};
const ptrs=new Map();let down=null,moved=false,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size===1){down=[e.clientX,e.clientY];moved=false}else{const[a,b]=[...ptrs.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=true}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const pr=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomAt(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;return}
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){moved=true;cv.classList.add('drag')}
  if(moved&&!trans){const c=camOf(cur),s=S();c.x-=(e.clientX-pr[0])/s;c.y-=(e.clientY-pr[1])/s;clampCam(cur);fadeHint()}});
const up=e=>{ptrs.delete(e.pointerId);cv.classList.remove('drag');if(ptrs.size<2)pinch=0;
  if(down&&!moved&&ptrs.size===0&&!trans){const[x,y]=toWorld(e.clientX,e.clientY),d=defOf(cur);showInfo(d.hit?d.hit(x,y,makeApi(cur,ctx)):null);fadeHint();if(playing)stopPlay()}
  if(ptrs.size===0)down=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY);fadeHint()},{passive:false});
$('zi').onclick=()=>zoomAt(1.3,W/2,H/2);$('zo').onclick=()=>zoomAt(1/1.3,W/2,H/2);
const keys=new Set();
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.target.tagName==='INPUT')return;
  if(k==='escape'){showInfo(null);$('set').classList.remove('on')}
  if(/^(arrow|[wasd]$)/.test(k)){keys.add(k);if(k.startsWith('arrow'))e.preventDefault();fadeHint()}
  if(k==='+'||k==='=')zoomAt(1.2,W/2,H/2);if(k==='-')zoomAt(1/1.2,W/2,H/2);
  if(k==='pageup'||k===']'){e.preventDefault();stopPlay();go(cur+1)}if(k==='pagedown'||k==='['){e.preventDefault();stopPlay();go(cur-1)}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());

// ---------- loop ----------
const ease=p=>p<.5?4*p*p*p:1-(-2*p+2)**3/2;
const soft=p=>(1-Math.cos(Math.PI*p))/2;// peak speed about half that of ease, for the continuous Play ride
let last=performance.now();
function frame(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(!paused)t+=dt;
  // walking
  const c=camOf(cur),s=S(),kk=keys,ix=(kk.has('arrowright')||kk.has('d'))-(kk.has('arrowleft')||kk.has('a')),iy=(kk.has('arrowdown')||kk.has('s'))-(kk.has('arrowup')||kk.has('w'));
  c.vx+=(ix*520/s-c.vx)*.12;c.vy+=(iy*520/s-c.vy)*.12;c.x+=c.vx*dt;c.y+=c.vy*dt;clampCam(cur);
  if(trans){trans.p=Math.min(1,trans.p+dt/trans.dur);const p=(trans.cine?soft:ease)(trans.p),dir=Math.sign(trans.to-trans.from);
    // One camera move for both drawings. q runs 0 (smaller level at rest) to 1 (larger level at rest). The linking circle's
    // screen radius changes geometrically and its centre glides from where it is now to where it rests in the destination.
    const lo=Math.min(trans.from,trans.to),hi=Math.max(trans.from,trans.to),q=dir>0?p:1-p,m=Math.min(W,H)/1000;
    const A=linkOf(lo,'up'),B=linkOf(hi,'down'),cl=camOf(lo),ch=camOf(hi),Sl=cl.z*m,Sh=ch.z*m;
    const ra=A[2]*Sl,rb=B[2]*Sh,r=ra*Math.pow(rb/ra,q);
    const P=[((A[0]-cl.x)*Sl+W/2)*(1-q)+((B[0]-ch.x)*Sh+W/2)*q,((A[1]-cl.y)*Sl+H/2)*(1-q)+((B[1]-ch.y)*Sh+H/2)*q];
    const ca=off[0].getContext('2d'),cb=off[1].getContext('2d');
    const vl=viewFor(A,P,r),keep=sel;sel=null;drawLevel(lo,ca,vl);drawLevel(hi,cb,viewFor(B,P,r));sel=keep;
    // The larger level is the ground. The smaller level sits on it as a soft-edged disc centred on the link, which shrinks
    // into place and fades once it is small. At rest (q=0) the disc has no edge and the smaller level fills the screen.
    const dl=defOf(lo),wl=dl.world||{rx:900,ry:600},ext=(dl.extent||Math.max(wl.rx,wl.ry)*1.15)*vl.S,mn=Math.min(W,H);
    const far=Math.hypot(Math.max(P[0],W-P[0]),Math.max(P[1],H-P[1]));let w=Math.min(1,q/.3);w=w*w*(3-2*w);
    if(ext*.55<far&&w>0){ca.setTransform(DPR,0,0,DPR,0,0);const g=ca.createRadialGradient(P[0],P[1],ext*.55,P[0],P[1],ext);g.addColorStop(0,'#000');g.addColorStop(1,`rgba(0,0,0,${1-w})`);
      ca.globalCompositeOperation='destination-in';ca.fillStyle=g;ca.fillRect(0,0,W,H);ca.globalCompositeOperation='source-over'}
    let al=Math.max(0,Math.min(1,(ext/mn-.05)/.25));al=al*al*(3-2*al);if(q>=1)al=0;
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(off[1],0,0);ctx.globalAlpha=al;ctx.drawImage(off[0],0,0);ctx.globalAlpha=1;
    shownF=trans.from+(trans.to-trans.from)*p;
    const ex=L[trans.from].exp+(L[trans.to].exp-L[trans.from].exp)*p;$('ex').textContent='10'+sup(Math.round(ex))+' m';
    if(trans.p>=1){trans=null;shownF=cur;$('ex').textContent='10'+sup(L[cur].exp)+' m'}}
  else{drawLevel(cur,ctx);shownF=cur;
    // with nothing to read, Play pauses only briefly at each level
    if(playing){dwell+=dt;if(dwell>(quiet()?1.6:6)){dwell=0;const n=cur+playDir;if(n>=0&&n<L.length)go(n,true);else stopPlay()}}}
  placeMarker(shownF);
  requestAnimationFrame(frame)}

window.Z={art,register(id,d){defs[id]=d},
  start(){const h=L.findIndex(l=>'#'+l.id===location.hash);cur=h>=0?h:L.findIndex(l=>l.id==='cell');shownF=cur;resize();setTexts(cur);setPa();requestAnimationFrame(frame)}};
})();
