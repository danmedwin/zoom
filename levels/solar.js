// Solar system level (10^13 m): the Sun, eight planets at true relative speeds, the asteroid belt and a comet.
(function(){
const TAU=Math.PI*2;
let sd=33;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const YEAR=20;// seconds for one Earth orbit
const P=[['Mercury',110,6,'#b9a99a',.241,'rocky','About 4,900 km across'],['Venus',150,10,'#e8c27a',.615,'rocky','About 12,100 km across'],['Earth',195,11,'#3d7bd9',1,'rocky','About 12,700 km across'],['Mars',240,8,'#d0613a',1.88,'rocky','About 6,800 km across'],
 ['Jupiter',400,28,'#d9a066',11.86,'giant','About 140,000 km across'],['Saturn',500,23,'#e2c88a',29.46,'giant','About 116,000 km across'],['Uranus',600,16,'#8fd8e0',84,'giant','About 51,000 km across'],['Neptune',690,15,'#4a6ef0',164.8,'giant','About 49,000 km across']]
 .map(([n,a,r,col,per,k,size])=>({n,a,r,col,per,k,size,th:R()*TAU,x:0,y:0}));
const belt=Array.from({length:520},()=>({a:282+R()*54,th:R()*TAU,s:.6+R()*1.6,per:3.2+R()*2.4}));
const stars=Array.from({length:380},()=>({x:(R()-.5)*5000,y:(R()-.5)*5000,r:.6+R()*1.5,ph:R()*TAU}));
const gran=Array.from({length:36},()=>({a:R()*TAU,d:R()*46,r:5+R()*8,ph:R()*TAU}));
const CA=430,CE=.86,CT=42,CW=2.4;let comet={x:0,y:0,r:0};
let last=0,tm=0;
function cometPos(){const M=(tm/CT)*TAU;let E=M;for(let i=0;i<8;i++)E=M+CE*Math.sin(E);
  const x=CA*(Math.cos(E)-CE),y=CA*Math.sqrt(1-CE*CE)*Math.sin(E),c=Math.cos(CW),s=Math.sin(CW);return{x:x*c-y*s,y:x*s+y*c,r:CA*(1-CE*Math.cos(E))}}
// The Sun as one drawing (radius SUN_R at the origin). The neighbouring stars level draws this same picture for its Sun.
const SUN_R=56;
function sun(c,t){
  const cg=c.createRadialGradient(0,0,40,0,0,170);cg.addColorStop(0,'rgba(255,190,80,.55)');cg.addColorStop(1,'rgba(255,120,0,0)');c.fillStyle=cg;c.beginPath();c.arc(0,0,170,0,TAU);c.fill();
  const sg=c.createRadialGradient(-12,-12,5,0,0,56);sg.addColorStop(0,'#fff7c8');sg.addColorStop(.55,'#ffc040');sg.addColorStop(1,'#ff7a10');c.fillStyle=sg;c.beginPath();c.arc(0,0,56,0,TAU);c.fill();
  for(const g of gran){const r=g.r*(.8+.3*Math.sin(t*2+g.ph));c.fillStyle='rgba(255,240,170,.35)';c.beginPath();c.arc(Math.cos(g.a)*g.d,Math.sin(g.a)*g.d,r,0,TAU);c.fill()}
  for(let i=0;i<3;i++){const a=i*2.1+t*.07,h=14+10*Math.sin(t*.8+i*2);c.strokeStyle='rgba(255,150,60,.7)';c.lineWidth=3;c.beginPath();c.arc(Math.cos(a)*56,Math.sin(a)*56,h,a-Math.PI*.1,a+Math.PI*1.1,true);c.stroke()}
}
Z.art.sun=sun;Z.art.SUN_R=SUN_R;
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;
  Q.layer(.2);for(const s of stars){c.globalAlpha=.35+.35*Math.sin(t+s.ph);c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r*3,s.r*3)}c.globalAlpha=1;
  Q.layer(1);
  // orbits
  c.lineWidth=1.2/Q.S;c.strokeStyle='rgba(255,255,255,.13)';for(const p of P){c.beginPath();c.arc(0,0,p.a,0,TAU);c.stroke()}
  // belt
  c.fillStyle='rgba(200,185,160,.7)';for(const b of belt){b.th+=dt*TAU/(YEAR*b.per);c.fillRect(Math.cos(b.th)*b.a,Math.sin(b.th)*b.a,b.s*2,b.s*2)}
  sun(c,t);
  // comet
  comet=cometPos();const ux=comet.x/comet.r,uy=comet.y/comet.r,tl=Math.min(320,26000/comet.r);
  const tg=c.createLinearGradient(comet.x,comet.y,comet.x+ux*tl,comet.y+uy*tl);tg.addColorStop(0,'rgba(190,230,255,.8)');tg.addColorStop(1,'rgba(190,230,255,0)');
  c.strokeStyle=tg;c.lineCap='round';c.lineWidth=Math.min(18,2+1200/comet.r);c.beginPath();c.moveTo(comet.x,comet.y);c.lineTo(comet.x+ux*tl,comet.y+uy*tl);c.stroke();
  c.fillStyle='#eaf8ff';c.beginPath();c.arc(comet.x,comet.y,5,0,TAU);c.fill();
  // planets
  for(const p of P){p.th+=dt*TAU/(YEAR*p.per);p.x=Math.cos(p.th)*p.a;p.y=Math.sin(p.th)*p.a;
    c.save();c.translate(p.x,p.y);
    // Earth and its Moon are the Earth level's own drawing, scaled down, lit from the Sun's side
    if(p.n==='Earth'&&Q.art.earth){Q.art.sunDir=p.th;const k=p.r/Q.art.EARTH_R;c.scale(k,k);Q.art.earth(c,t,1/(Q.S*k),Q.art);c.restore();continue}
    if(p.n==='Saturn'){c.strokeStyle='rgba(226,200,138,.75)';c.lineWidth=6;c.beginPath();c.ellipse(0,0,p.r*2,p.r*.7,-.35,0,TAU);c.stroke()}
    const g=c.createRadialGradient(-p.r*.4,-p.r*.4,1,0,0,p.r);g.addColorStop(0,'#fff');g.addColorStop(.25,p.col);g.addColorStop(1,p.col);c.fillStyle=g;c.beginPath();c.arc(0,0,p.r,0,TAU);c.fill();
    if(p.n==='Jupiter'){c.save();c.clip();c.fillStyle='rgba(150,90,50,.45)';[-12,-4,6,14].forEach(y=>c.fillRect(-p.r,y,p.r*2,4));c.fillStyle='rgba(190,80,50,.8)';c.beginPath();c.ellipse(8,9,5,3,0,0,TAU);c.fill();c.restore()}
    if(p.n==='Earth'){c.fillStyle='#5aa457';c.beginPath();c.arc(-3,-2,4,0,TAU);c.arc(3,3,3,0,TAU);c.fill();const ma=t*TAU/(YEAR/13.4);c.fillStyle='#ddd';c.beginPath();c.arc(Math.cos(ma)*20,Math.sin(ma)*20,3,0,TAU);c.fill()}
    // shadow side away from the sun
    const sh=c.createLinearGradient(-Math.cos(p.th)*p.r,-Math.sin(p.th)*p.r,Math.cos(p.th)*p.r,Math.sin(p.th)*p.r);sh.addColorStop(.4,'rgba(0,0,10,0)');sh.addColorStop(1,'rgba(0,0,10,.75)');c.fillStyle=sh;c.beginPath();c.arc(0,0,p.r+.5,0,TAU);c.fill();
    c.restore()}
  // labels in screen space
  const la=1-Math.min(1,Math.abs(Math.log(Q.k))/.9);if(la<=0)return;// names fade out while zooming between levels
  Q.screen();c.font='400 13px Sora,system-ui,sans-serif';c.textAlign='left';c.globalAlpha=la;
  for(const p of P){const[sx,sy]=Q.toScreen(p.x,p.y);c.fillStyle='rgba(255,255,255,.65)';c.fillText(p.n,sx+p.r*Q.S+6,sy+4)}
  c.globalAlpha=1;
}
function hit(x,y,Q){
  if(Math.hypot(x,y)<66)return{k:'sun',ring:()=>[0,0,80]};
  for(const p of P)if(Math.hypot(x-p.x,y-p.y)<Math.max(p.r+8,16/Q.S))return{k:p.k,name:p.n,size:p.size,ring:()=>[p.x,p.y,p.r+16]};
  if(Math.hypot(x-comet.x,y-comet.y)<Math.max(26,18/Q.S))return{k:'comet',ring:()=>[comet.x,comet.y,30]};
  const d=Math.hypot(x,y);if(d>276&&d<342)return{k:'belt',ring:()=>[x,y,40]};
  return null}
Z.register('solar',{start:{x:0,y:0,z:.62},world:{rx:800,ry:800},zmin:.4,zmax:4,note:'Sizes and distances are not to scale. Orbit speeds are true to each other.',draw,hit,
  extent:800,up:()=>[0,0,SUN_R],// out: the Sun itself
  down:()=>{const e=P.find(p=>p.n==='Earth');return[e.x,e.y,e.r]}});// in: Earth on its orbit
})();
