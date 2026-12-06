// Atom level (10^-10 m): a carbon atom bonded to four hydrogens (methane), slowly turning.
// The electron cloud shimmers as a haze of possible positions; the bonds stretch and relax;
// the nucleus (drawn far larger than life) jiggles with six protons and six neutrons.
(function(){
const TAU=Math.PI*2;
let sd=612;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const BL=430,CR=250,HR=150;// bond length, carbon cloud radius, hydrogen cloud radius
const TET=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>v.map(x=>x/Math.sqrt(3)));
// nucleons packed in a small ball
const NUC=[];{const pts=[];while(pts.length<12){const p=[R()*2-1,R()*2-1,R()*2-1];if(Math.hypot(...p)<=1)pts.push(p)}
  pts.forEach((p,i)=>NUC.push({p:p.map(x=>x*16),pr:i%2===0,ph:R()*TAU}))}
const far=Array.from({length:26},()=>({x:(R()-.5)*6000,y:(R()-.5)*4000,r:60+R()*120,ph:R()*TAU,h:R()<.5}));
let rotA=0,rotB=0,last=0,Hs=[];
function rot([x,y,z]){let c=Math.cos(rotA),s=Math.sin(rotA);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(rotB);s=Math.sin(rotB);[y,z]=[y*c-z*s,y*s+z*c];return[x,y,z]}
const proj=([x,y,z])=>{const f=1/(1-z/2600);return[x*f,y*f,f]};
// a deterministic shimmer: each frame shows a new sample of where electrons might be
let fs=1;const F=()=>(fs=fs*16807%2147483647)/2147483647;
const gauss=()=>{let u=0;for(let i=0;i<3;i++)u+=F();return(u-1.5)/.87};
function cloudDots(c,cx,cy,sc,n,spread,col){c.fillStyle=col;for(let i=0;i<n;i++){const x=cx+gauss()*spread*sc,y=cy+gauss()*spread*sc;c.fillRect(x-1.6,y-1.6,3.2,3.2)}}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;rotA+=dt*.18;rotB=.5+Math.sin(t*.13)*.35;fs=1+Math.floor(t*14)%5000;
  // distant molecules drifting behind
  Q.layer(.35);for(const m of far){const x=m.x+Math.sin(t*.1+m.ph)*80,y=m.y+Math.cos(t*.09+m.ph)*80,g=c.createRadialGradient(x,y,0,x,y,m.r);g.addColorStop(0,m.h?'rgba(120,160,255,.10)':'rgba(170,140,255,.10)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,m.r,0,TAU);c.fill()}
  Q.layer(1);
  // hydrogens: positions on a turning tetrahedron, with bonds stretching and relaxing
  Hs=TET.map((v,i)=>{const L=BL*(1+.06*Math.sin(t*2.2+i*1.7)),p=proj(rot(v.map(x=>x*L)));return{x:p[0],y:p[1],f:p[2],z:rot(v)[2],i}});
  const order=[...Hs].sort((a,b)=>a.z-b.z);
  const drawH=h=>{const r=HR*h.f,g=c.createRadialGradient(h.x,h.y,0,h.x,h.y,r);g.addColorStop(0,'rgba(170,220,255,.55)');g.addColorStop(.6,'rgba(120,180,255,.18)');g.addColorStop(1,'rgba(120,180,255,0)');c.fillStyle=g;c.beginPath();c.arc(h.x,h.y,r,0,TAU);c.fill();
    cloudDots(c,h.x,h.y,h.f,40,HR*.35,'rgba(200,235,255,.75)');c.fillStyle='#ff5a5a';c.beginPath();c.arc(h.x,h.y,4*h.f,0,TAU);c.fill()};
  const drawBond=h=>{const g=c.createLinearGradient(0,0,h.x,h.y);g.addColorStop(0,'rgba(140,200,255,.0)');g.addColorStop(.5,'rgba(140,200,255,.28)');g.addColorStop(1,'rgba(140,200,255,.05)');
    c.save();c.translate(h.x*.5,h.y*.5);c.rotate(Math.atan2(h.y,h.x));const len=Math.hypot(h.x,h.y);c.fillStyle=g;c.beginPath();c.ellipse(0,0,len*.42,70*h.f,0,0,TAU);c.fill();
    c.fillStyle='rgba(190,225,255,.7)';for(let i=0;i<34;i++){c.fillRect(gauss()*len*.16-1.5,gauss()*22*h.f-1.5,3,3)}c.restore()};
  for(const h of order)if(h.z<0){drawH(h);drawBond(h)}
  // carbon: inner electrons close in, outer electrons shared out along the bonds
  const cg=c.createRadialGradient(0,0,0,0,0,CR);cg.addColorStop(0,'rgba(200,190,255,.65)');cg.addColorStop(.35,'rgba(150,140,255,.25)');cg.addColorStop(1,'rgba(120,110,255,0)');c.fillStyle=cg;c.beginPath();c.arc(0,0,CR,0,TAU);c.fill();
  cloudDots(c,0,0,1,90,40,'rgba(225,220,255,.8)');cloudDots(c,0,0,1,70,120,'rgba(200,195,255,.55)');
  // nucleus, glowing, much larger than life
  const ng=c.createRadialGradient(0,0,0,0,0,60);ng.addColorStop(0,'rgba(255,220,180,.5)');ng.addColorStop(1,'rgba(255,200,150,0)');c.fillStyle=ng;c.beginPath();c.arc(0,0,60,0,TAU);c.fill();
  const nu=NUC.map(n=>{const j=[Math.sin(t*9+n.ph)*1.2,Math.cos(t*8+n.ph)*1.2,0],p=rot(n.p.map((x,k)=>x+j[k]));return{...n,x:p[0],y:p[1],z:p[2]}}).sort((a,b)=>a.z-b.z);
  for(const n of nu){const r=9+n.z*.15,g=c.createRadialGradient(n.x-3,n.y-3,1,n.x,n.y,r);g.addColorStop(0,n.pr?'#ffb0a0':'#e6e6f0');g.addColorStop(1,n.pr?'#d8343a':'#8a8aa0');c.fillStyle=g;c.beginPath();c.arc(n.x,n.y,r,0,TAU);c.fill()}
  NUC.forEach((n,i)=>{const p=nu.find(q=>q.ph===n.ph);n.x=p.x;n.y=p.y});
  for(const h of order)if(h.z>=0){drawBond(h);drawH(h)}
}
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));return Math.hypot(px-ax-vx*k,py-ay-vy*k)}
function hit(x,y,Q){
  if(Q.S>1.2)for(const n of NUC)if(n.x!=null&&Math.hypot(x-n.x,y-n.y)<10)return{k:n.pr?'proton':'neutron',ring:()=>[n.x,n.y,16]};
  if(Math.hypot(x,y)<Math.max(26,12/Q.S))return{k:'nucleus',ring:()=>[0,0,42]};
  for(const h of Hs)if(Math.hypot(x-h.x,y-h.y)<Math.max(10,10/Q.S))return{k:'proton',name:'Proton (a hydrogen nucleus)',ring:()=>{const g=Hs[h.i];return[g.x,g.y,22]}};
  for(const h of Hs){const d=segDist(x,y,0,0,h.x,h.y),u=(x*h.x+y*h.y)/(h.x*h.x+h.y*h.y);if(d<60&&u>.25&&u<.8)return{k:'bond',ring:()=>{const g=Hs[h.i];return[g.x*.5,g.y*.5,Math.hypot(g.x,g.y)*.45]}}}
  if(Math.hypot(x,y)<CR)return{k:'cloud',ring:()=>[0,0,CR]};
  for(const h of Hs)if(Math.hypot(x-h.x,y-h.y)<HR)return{k:'cloud',name:'Electron cloud (hydrogen)',ring:()=>{const g=Hs[h.i];return[g.x,g.y,HR]}};
  return null}
Z.register('atom',{start:{x:-160,y:30,z:.9},world:{rx:900,ry:700},zmin:.5,zmax:6,note:'The nucleus is drawn thousands of times larger than it really is.',draw,hit,
  // out: the carbon atom's cloud is one bead on the DNA backbone. in: one proton of the nucleus
  extent:720,up:()=>[0,0,CR],down:()=>{const n=NUC[0];return n.x!=null?[n.x,n.y,9]:[0,0,9]}});
})();
