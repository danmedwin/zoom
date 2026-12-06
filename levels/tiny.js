// Tiny creatures level (10^-3 m): the forest floor at the scale of a grain of sand.
// 1000 world units is about 3 mm. An ant walks through, a springtail jumps, dust mites crawl, pollen drifts down.
(function(){
const TAU=Math.PI*2;
let sd=91;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const blob=(r,n,j)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,rr=r*(1-j/2+R()*j);return[Math.cos(a)*rr,Math.sin(a)*rr]});
const SANDC=[['#ddd3bd','#a89a7d'],['#c79a78','#7f5b43'],['#8d857c','#4d4842'],['#ece6d6','#b5ab95'],['#d2b48a','#8c7352']];
const sand=Array.from({length:40},()=>{const r=36+Math.pow(R(),2.4)*230,c=SANDC[Math.floor(R()*SANDC.length)];
  return{x:(R()-.5)*3000,y:(R()-.5)*2000,r,pts:blob(r,9,.45),rot:R()*TAU,c,d:R()<.18?1.35:1}});
const crumbs=Array.from({length:260},()=>({x:(R()-.5)*4400,y:(R()-.5)*3200,r:6+R()*26,a:.15+R()*.25}));
const pollen=Array.from({length:28},()=>({x:(R()-.5)*3000,y:(R()-.5)*2400,r:11+R()*7,ph:R()*TAU,sp:8+R()*10,d:R()<.25?1.3:1}));
const mites=Array.from({length:3},(_,i)=>({cx:[-760,520,980][i],cy:[-420,-520,420][i],rad:60+R()*60,ph:R()*TAU,sp:.08+R()*.05,x:0,y:0,h:0}));
const spr={x:-300,y:-180,h:.4,tx:0,ty:0,fx:0,fy:0,jt:-1,next:4,sc:1,spin:0};
const ant={d:2400,x:0,y:0,h:0};
let last=0,tm=0;
function poly(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function antPath(d){// a gentle wandering line across the floor, looping
  const span=5200,u=((d%span)+span)%span-span/2;return[u,260+Math.sin(u/520)*160]}

function drawAnt(c,t){
  const[x,y]=antPath(ant.d),[x2,y2]=antPath(ant.d+30);ant.x=x;ant.y=y;ant.h=Math.atan2(y2-y,x2-x);
  const ph=ant.d/95;
  c.save();c.translate(x+60,y+90);c.rotate(ant.h);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,0,620,200,0,0,TAU);c.fill();c.restore();
  c.save();c.translate(x,y);c.rotate(ant.h);
  // legs: tripod gait (front and back on one side move with the middle on the other)
  c.lineCap='round';c.lineJoin='round';
  const bx=[170,80,-10],k1=[140,20,-170],k2=[230,10,-300];
  for(const s of[-1,1])for(let i=0;i<3;i++){const g=(i+(s>0?1:0))%2,sw=Math.sin(ph+g*Math.PI)*70,lift=Math.max(0,Math.cos(ph+g*Math.PI));
    const kx=bx[i]+k1[i]+sw*.6,ky=s*(210-lift*20),fx=kx+k2[i]*.8+sw*1.1,fy=s*(360-lift*40);
    c.strokeStyle='#3a1a0e';c.lineWidth=38;c.beginPath();c.moveTo(bx[i],s*40);c.lineTo(kx,ky);c.stroke();
    c.lineWidth=26;c.beginPath();c.moveTo(kx,ky);c.lineTo(fx,fy);c.stroke();
    c.lineWidth=16;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+(i===2?-40:40),fy+s*30);c.stroke()}
  // antennae: elbowed, tapping as it walks
  for(const s of[-1,1]){const tw=Math.sin(t*5+s)*40;c.strokeStyle='#3a1a0e';c.lineWidth=20;c.beginPath();c.moveTo(480,s*45);c.lineTo(640,s*190);c.lineTo(860+tw*.3,s*(150+tw));c.stroke()}
  const seg=(cx,rx,ry,c1,c2)=>{const g=c.createRadialGradient(cx-rx*.3,-ry*.4,ry*.1,cx,0,Math.max(rx,ry));g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.beginPath();c.ellipse(cx,0,rx,ry,0,0,TAU);c.fill()};
  seg(-410,240,175,'#7a3a22','#2a120a');// gaster
  c.strokeStyle='rgba(255,210,170,.18)';c.lineWidth=8;for(const k of[-480,-380,-280]){c.beginPath();c.ellipse(-410,0,Math.abs(k+410)+40,165,0,-1.2,1.2);c.stroke()}
  seg(-150,50,45,'#6a3020','#2a120a');// petiole
  seg(80,195,78,'#8a4426','#30160c');// thorax
  seg(385,155,135,'#8a4426','#2a120a');// head
  c.fillStyle='#120806';for(const s of[-1,1]){c.beginPath();c.ellipse(420,s*105,38,26,s*.4,0,TAU);c.fill()}// eyes
  c.fillStyle='rgba(255,255,255,.35)';for(const s of[-1,1]){c.beginPath();c.arc(410,s*98,9,0,TAU);c.fill()}
  c.strokeStyle='#3a1a0e';c.lineWidth=18;const mo=Math.sin(t*3)*.15;for(const s of[-1,1]){c.beginPath();c.moveTo(520,s*40);c.quadraticCurveTo(600,s*(90+mo*60),640,s*10);c.stroke()}
  c.strokeStyle='rgba(255,220,180,.25)';c.lineWidth=3;for(let i=0;i<26;i++){const hx=-600+i*45,hy=(i%2?1:-1)*(60+(i*37)%90);c.beginPath();c.moveTo(hx,hy);c.lineTo(hx-18,hy*1.15);c.stroke()}
  c.restore()}

function drawSpring(c,t,dt){
  spr.next-=dt;
  // startled: when the ant comes close, jump straight away from it (springtails escape this way)
  if(spr.jt<0&&Math.hypot(ant.x-spr.x,ant.y-spr.y)<800){const a=Math.atan2(spr.y-ant.y,spr.x-ant.x)+(R()-.5)*.6,dd=650+R()*300;
    spr.tx=Math.max(-1300,Math.min(1300,spr.x+Math.cos(a)*dd));spr.ty=Math.max(-800,Math.min(800,spr.y+Math.sin(a)*dd));spr.turn=null;spr.jt=0;spr.fx=spr.x;spr.fy=spr.y;spr.h=Math.atan2(spr.ty-spr.y,spr.tx-spr.x)}
  if(spr.jt<0&&spr.turn==null&&spr.next<=0){const a=R()*TAU,dd=500+R()*500;spr.tx=Math.max(-1300,Math.min(1300,spr.x+Math.cos(a)*dd));spr.ty=Math.max(-800,Math.min(800,spr.y+Math.sin(a)*dd));
    spr.h0=spr.h;let dh=Math.atan2(spr.ty-spr.y,spr.tx-spr.x)-spr.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));spr.dh=dh;spr.turn=0}
  if(spr.turn!=null){spr.turn+=dt/0.7;const p=Math.min(1,spr.turn),e=p*p*(3-2*p);spr.h=spr.h0+spr.dh*e;if(p>=1){spr.turn=null;spr.jt=0;spr.fx=spr.x;spr.fy=spr.y}}
  let hgt=0;
  if(spr.jt>=0){spr.jt+=dt/0.55;const p=Math.min(1,spr.jt);spr.x=spr.fx+(spr.tx-spr.fx)*p;spr.y=spr.fy+(spr.ty-spr.fy)*p;hgt=Math.sin(Math.PI*p);
    if(p>=1){spr.jt=-1;spr.next=5+R()*4}}
  spr.sc=1+hgt*.7;
  c.save();c.translate(spr.x+40+hgt*220,spr.y+60+hgt*260);c.rotate(spr.h);c.fillStyle=`rgba(0,0,0,${.25-hgt*.15})`;c.beginPath();c.ellipse(0,0,280,90,0,0,TAU);c.fill();c.restore();
  c.save();c.translate(spr.x,spr.y);c.rotate(spr.h+spr.spin);c.scale(spr.sc,spr.sc);
  c.lineCap='round';c.strokeStyle='#4e5872';
  const lp=t*6;for(const s of[-1,1])for(let i=0;i<3;i++){const sw=hgt>0?0:Math.sin(lp+i*2+s)*14;c.lineWidth=12;c.beginPath();c.moveTo(130-i*70,s*35);c.lineTo(150-i*80+sw,s*120);c.lineTo(130-i*95+sw,s*160);c.stroke()}
  // furcula (the spring), folded under, flicked during a jump
  c.strokeStyle='#8a94ad';c.lineWidth=10;const fo=hgt>0?1:0;for(const s of[-1,1]){c.beginPath();c.moveTo(-230,0);c.lineTo(-230+(fo?-160:120),s*(fo?40:22));c.stroke()}
  const g=c.createLinearGradient(0,-60,0,60);g.addColorStop(0,'#a3aec8');g.addColorStop(.5,'#6d7895');g.addColorStop(1,'#3e465c');c.fillStyle=g;
  c.beginPath();c.moveTo(220,0);c.bezierCurveTo(220,-70,60,-62,-120,-58);c.bezierCurveTo(-260,-54,-280,-20,-280,0);c.bezierCurveTo(-280,20,-260,54,-120,58);c.bezierCurveTo(60,62,220,70,220,0);c.fill();
  c.fillStyle='rgba(30,36,52,.6)';for(let i=0;i<9;i++){c.beginPath();c.arc(150-i*45,((i*53)%70)-35,9+(i%3)*4,0,TAU);c.fill()}
  c.strokeStyle='rgba(40,46,64,.5)';c.lineWidth=4;for(let i=0;i<6;i++){const sx=120-i*65;c.beginPath();c.moveTo(sx,-58);c.quadraticCurveTo(sx-10,0,sx,58);c.stroke()}
  c.fillStyle='#1a1d28';for(const s of[-1,1]){c.beginPath();c.arc(185,s*30,13,0,TAU);c.fill()}
  c.strokeStyle='#5b6682';c.lineWidth=9;for(const s of[-1,1]){const w=Math.sin(t*3+s)*18;c.beginPath();c.moveTo(215,s*20);c.lineTo(300,s*(70+w*.3));c.lineTo(380,s*(80+w));c.lineTo(440,s*(60+w));c.stroke()}
  c.restore()}

function drawMite(c,m,t){
  const a=m.ph+t*m.sp*TAU;m.x=m.cx+Math.cos(a)*m.rad;m.y=m.cy+Math.sin(a)*m.rad*.7;m.h=a+Math.PI/2;
  c.save();c.translate(m.x,m.y);c.rotate(m.h);
  c.strokeStyle='rgba(225,205,170,.9)';c.lineCap='round';c.lineWidth=7;
  for(const s of[-1,1])for(let i=0;i<4;i++){const ang=(i<2?-.9+i*.5:.5+(i-2)*.55)*1,sw=Math.sin(t*7+i*1.7+s)*.18,L=70+(i===0?20:0);
    const bx=30-i*22,kx=bx+Math.cos(ang*s*0+(-(i-1.5)*.55)+sw)*L*.55,ky=s*(40+L*.5);c.beginPath();c.moveTo(bx,s*30);c.lineTo(kx,ky);c.lineTo(kx+(1.5-i)*22,ky+s*35);c.stroke()}
  const g=c.createRadialGradient(-10,-15,5,0,0,62);g.addColorStop(0,'rgba(250,240,220,.95)');g.addColorStop(1,'rgba(190,160,120,.85)');c.fillStyle=g;
  c.beginPath();c.ellipse(0,0,58,46,0,0,TAU);c.fill();
  c.fillStyle='rgba(200,170,130,.9)';c.beginPath();c.ellipse(55,0,18,15,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,250,235,.5)';c.lineWidth=2;for(let i=0;i<12;i++){const aa=i/12*TAU;c.beginPath();c.moveTo(Math.cos(aa)*50,Math.sin(aa)*40);c.lineTo(Math.cos(aa)*78,Math.sin(aa)*64);c.stroke()}
  c.strokeStyle='rgba(150,120,90,.35)';c.lineWidth=3;c.beginPath();c.moveTo(-40,-10);c.quadraticCurveTo(0,-30,30,-8);c.stroke();c.beginPath();c.moveTo(-40,12);c.quadraticCurveTo(0,30,30,10);c.stroke();
  c.restore()}

function drawPollen(c,p,t,dt){
  p.y+=p.sp*dt;if(p.y>1300)p.y=-1300;const x=p.x+Math.sin(t*.6+p.ph)*26;p.cx=x;
  c.save();c.translate(x,p.y);c.rotate(t*.3+p.ph);
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.arc(6,8,p.r,0,TAU);c.fill();
  c.strokeStyle='#e6b632';c.lineWidth=2;for(let i=0;i<14;i++){const a=i/14*TAU;c.beginPath();c.moveTo(Math.cos(a)*p.r*.8,Math.sin(a)*p.r*.8);c.lineTo(Math.cos(a)*p.r*1.35,Math.sin(a)*p.r*1.35);c.stroke()}
  const g=c.createRadialGradient(-p.r*.3,-p.r*.3,1,0,0,p.r);g.addColorStop(0,'#fff2a8');g.addColorStop(1,'#d9a520');c.fillStyle=g;c.beginPath();c.arc(0,0,p.r,0,TAU);c.fill();
  c.fillStyle='rgba(160,110,10,.45)';for(let i=0;i<5;i++){const a=i/5*TAU+.3;c.beginPath();c.arc(Math.cos(a)*p.r*.5,Math.sin(a)*p.r*.5,p.r*.16,0,TAU);c.fill()}
  c.restore()}

function drawGrain(c,s){c.save();c.translate(s.x,s.y);c.rotate(s.rot);
  c.fillStyle='rgba(0,0,0,.28)';c.save();c.translate(s.r*.12,s.r*.16);poly(c,s.pts);c.fill();c.restore();
  const g=c.createRadialGradient(-s.r*.35,-s.r*.4,s.r*.05,0,0,s.r*1.1);g.addColorStop(0,s.c[0]);g.addColorStop(1,s.c[1]);c.fillStyle=g;poly(c,s.pts);c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(-s.r*.3,-s.r*.35,s.r*.28,s.r*.12,-.6,0,TAU);c.fill();
  c.restore()}

function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;
  // soil and leaf litter behind
  // everything lying on the ground shares one layer, so nothing slides against the floor; only floating pollen sits nearer
  Q.layer(1);for(const k of crumbs){c.fillStyle=`rgba(10,6,2,${k.a})`;c.beginPath();c.arc(k.x,k.y,k.r,0,TAU);c.fill()}
  c.save();c.translate(-900,-200);c.rotate(-.35);
  const lg=c.createLinearGradient(-900,0,900,0);lg.addColorStop(0,'rgba(120,72,30,.55)');lg.addColorStop(1,'rgba(90,52,20,.35)');c.fillStyle=lg;
  c.beginPath();c.moveTo(-1100,0);c.bezierCurveTo(-600,-640,500,-560,1100,0);c.bezierCurveTo(500,560,-600,640,-1100,0);c.fill();
  c.strokeStyle='rgba(200,150,90,.25)';c.lineWidth=10;c.beginPath();c.moveTo(-1100,0);c.lineTo(1100,0);c.stroke();
  c.lineWidth=5;for(let i=-4;i<=4;i++){if(!i)continue;const x0=i*220;c.beginPath();c.moveTo(x0,0);c.quadraticCurveTo(x0+120,-260*Math.sign(i)*0+(-260),x0+260,-480+Math.abs(i)*50);c.stroke();c.beginPath();c.moveTo(x0,0);c.quadraticCurveTo(x0+120,260,x0+260,480-Math.abs(i)*50);c.stroke()}
  c.fillStyle='rgba(26,20,8,.9)';[[300,-200,90],[-420,180,60],[620,140,50]].forEach(([a,b,r])=>{c.beginPath();c.ellipse(a,b,r,r*.7,.4,0,TAU);c.fill()});
  c.restore();
  // moss on the right
  c.strokeStyle='rgba(110,150,60,.5)';c.lineWidth=8;c.lineCap='round';
  for(let i=0;i<40;i++){const bx=1500+(i%8)*60,by=-700+Math.floor(i/8)*120,sw=Math.sin(t*.8+i)*12;c.beginPath();c.moveTo(bx,by+80);c.quadraticCurveTo(bx+sw,by+30,bx+20+sw,by-60);c.stroke()}
  for(const s of sand)drawGrain(c,s);
  for(const m of mites)drawMite(c,m,t);
  // a springtail in the air is drawn above the ant; on the ground, the ant walks over it
  const air=spr.jt>=0;if(!air)drawSpring(c,t,dt);
  ant.d+=dt*150;drawAnt(c,t);
  if(air)drawSpring(c,t,dt);
  for(const p of pollen)if(p.d===1)drawPollen(c,p,t,dt);
  // a few pollen grains drifting in the air above, a little nearer the eye
  Q.layer(1.12);for(const p of pollen)if(p.d!==1)drawPollen(c,p,t,dt);
}

function inAnt(x,y){const dx=x-ant.x,dy=y-ant.y,c=Math.cos(-ant.h),s=Math.sin(-ant.h),lx=dx*c-dy*s,ly=dx*s+dy*c;return lx>-660&&lx<560&&Math.abs(ly)<220}
function hit(x,y,Q){
  for(const p of pollen)if(p.d===1&&p.cx!=null&&Math.hypot(x-p.cx,y-p.y)<Math.max(p.r*1.6,14/Q.S))return{k:'pollen',ring:()=>[p.cx,p.y,p.r*2.2]};
  if(inAnt(x,y))return{k:'ant',ring:()=>[ant.x-60,ant.y,700]};
  if(Math.hypot(x-spr.x,y-spr.y)<300*spr.sc)return{k:'spring',ring:()=>[spr.x,spr.y,340*spr.sc]};
  for(const m of mites)if(Math.hypot(x-m.x,y-m.y)<85)return{k:'mite',ring:()=>[m.x,m.y,110]};
  for(const s of sand)if(Math.hypot(x-s.x,y-s.y)<s.r*.9)return{k:'sand',ring:()=>[s.x,s.y,s.r*1.25]};
  return null}

Z.register('tiny',{start:{x:0,y:0,z:.8},world:{rx:1500,ry:1000},zmin:.4,zmax:4,draw,hit,
  extent:1500,up:()=>[0,0,1250],// this patch of ground is a speck on a fingertip
  down:()=>{const p=pollen.find(p=>p.d===1&&p.cx!=null&&Math.abs(p.y)<500);return p?[p.cx,p.y,p.r]:null}});// one pollen grain: a single cell
})();
