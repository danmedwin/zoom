// Milky Way level (10^21 m): a barred spiral seen from above, turning once per "galactic year",
// with glowing nebulae, star clusters, the odd supernova, and the Sun in its small spur.
(function(){
const TAU=Math.PI*2;
let sd=2121;const R=()=>(sd=sd*16807%2147483647)/2147483647,G=()=>(R()+R()+R()+R()-2)*1.732;
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const R0=92,B=.213,PHI=8.2,BAR=.55,TURN=110;// arm start radius, pitch (about 12 degrees), arm length in radians, bar angle, seconds per turn
const ARMS=[{a0:BAR,w:1,f0:0},{a0:BAR+Math.PI,w:1,f0:0},{a0:BAR+Math.PI/2,w:.55,f0:.9},{a0:BAR-Math.PI/2,w:.55,f0:.9}];
const armPt=(a,f,spread)=>{const r=R0*Math.exp(B*f),w=(7+r*.036)*spread,rr=r+G()*w,an=a.a0-f+G()*.03*spread;return[Math.cos(an)*rr,Math.sin(an)*rr,r]};
// the Sun: about 26,000 light-years out (1 unit = 100 light-years), in a gap between two arms
const SUN_R=262,SUN_F=Math.log(SUN_R/R0)/B,SUN_A=ARMS[0].a0-SUN_F+Math.PI/4,SUN=[Math.cos(SUN_A)*SUN_R,Math.sin(SUN_A)*SUN_R];
const nebulae=[[0,3.2],[1,3.9],[0,5.1],[1,5.6],[2,4.4],[3,5.3],[0,6.6],[1,7.1],[3,6.9]].map(([i,f],j)=>{const[x,y]=armPt(ARMS[i],f,.5);return{x,y,r:15+R()*11,ph:R()*TAU,col:j%3===2?[110,220,230]:[255,96,160]}});
const openCl=[[0,4.3],[1,4.7],[2,5.6],[3,4.1],[0,6.0],[1,6.4],[2,6.9]].map(([i,f])=>{const[x,y]=armPt(ARMS[i],f,.7);return{x,y,r:9,col:[190,215,255],pts:Array.from({length:26},()=>[G()*3.6,G()*3.6,.7+R()*1.3])}});
const globs=Array.from({length:9},(_,i)=>{const d=330+R()*290,a=i/9*TAU+R()*.5;return{d,a,w:(R()<.5?-1:1)*(.006+R()*.006),r:8,x:0,y:0,col:[255,220,160],pts:Array.from({length:44},()=>[G()*2.6,G()*2.6,.6+R()*1.1])}});
const twinkle=Array.from({length:260},()=>{const i=R()*4|0,[x,y]=armPt(ARMS[i],ARMS[i].f0+R()*(PHI-ARMS[i].f0),1.3);return{x,y,r:.8+R()*1.3,ph:R()*TAU,sp:1+R()*2.5}});
const novae=Array.from({length:24},()=>{const i=R()*4|0,[x,y]=armPt(ARMS[i],2.5+R()*5.3,.8);return[x,y]});
const smudges=Array.from({length:70},()=>({u:R(),v:R(),r:2+R()*5,q:.3+R()*.7,a:R()*Math.PI,al:.08+R()*.16,c:R()<.5?[190,200,255]:[255,220,190]}));
const dust=Array.from({length:240},()=>({u:R(),v:R(),r:.5+R()*1.1,ph:R()*TAU}));
let tex=null,last=0,tm=0,rot=0;
setTimeout(()=>{if(!tex)tex=build()},1200);// paint ahead of time so arriving here does not stutter
function blob(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.5,rgba(col,a*.4));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
// the galaxy itself is painted once into a texture, then turned each frame
function build(){const T=1800,s=T/1300,cv=document.createElement('canvas');cv.width=cv.height=T;const c=cv.getContext('2d');c.setTransform(s,0,0,s,T/2,T/2);
  c.globalCompositeOperation='lighter';
  blob(c,0,0,645,[84,72,170],.13);blob(c,0,0,540,[80,104,220],.16);blob(c,0,0,300,[255,196,140],.18);
  // broad arm glow
  for(const a of ARMS)for(let i=0;i<620*a.w;i++){const f=a.f0+R()*(PHI-a.f0),[x,y,r]=armPt(a,f,1.1);blob(c,x,y,(12+R()*24)*(1-r/1500),[72,118,255],.1*a.w*(1-.45*f/PHI))}
  for(let i=0;i<70;i++){const d=(R()-.5)*.7,r=SUN_R*Math.exp(B*d),an=SUN_A-d*1.7+G()*.02;blob(c,Math.cos(an)*(r+G()*8),Math.sin(an)*(r+G()*8),9+R()*12,[80,125,255],.05)}// Orion Spur
  // dark dust lanes along the inner edge of each arm
  c.globalCompositeOperation='source-over';
  for(const a of ARMS)for(let i=0;i<420*a.w;i++){const f=a.f0+.3+R()*(PHI-a.f0-.6),r=R0*Math.exp(B*f)*.93+G()*5,an=a.a0-f+G()*.02;blob(c,Math.cos(an)*r,Math.sin(an)*r,5+R()*10,[6,3,14],.26)}
  c.globalCompositeOperation='lighter';
  // the disc: thousands of unresolved stars, warm toward the middle
  for(let i=0;i<5200;i++){const r=Math.min(640,-Math.log(1-R()*.985)*135),an=R()*TAU,z=.7+R()*1.1;c.fillStyle=r<170&&R()<.75?rgba([255,226,180],.18+R()*.4):rgba(R()<.5?[205,220,255]:[255,255,255],.12+R()*.34);c.fillRect(Math.cos(an)*r,Math.sin(an)*r,z,z)}
  // arm stars: young, blue and bright, with pink star-forming knots
  for(const a of ARMS)for(let i=0;i<3400*a.w;i++){const f=a.f0+R()*(PHI-a.f0),[x,y]=armPt(a,f,1),k=R();
    if(k<.975){const z=.7+R()*1.5;c.fillStyle=rgba(k<.6?[196,214,255]:[255,255,255],.25+R()*.55);c.fillRect(x,y,z,z)}else blob(c,x,y,2.5+R()*5,[255,104,170],.4)}
  // bar and bulge of old golden stars
  c.save();c.rotate(BAR);c.scale(1,.4);blob(c,0,0,200,[255,200,132],.5);c.restore();
  blob(c,0,0,84,[255,222,170],.5);blob(c,0,0,30,[255,244,222],.7);
  return cv}
const toWorld=(x,y)=>{const co=Math.cos(rot),si=Math.sin(rot);return[x*co-y*si,x*si+y*co]};
function knot(c,o,t){blob(c,o.x,o.y,o.r*1.8,o.col,.3);for(const[dx,dy,z]of o.pts){c.fillStyle=rgba(o.col,.75+.25*Math.sin(t*3+dx*9));c.fillRect(o.x+dx-z/2,o.y+dy-z/2,z,z)}}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;rot=tm*TAU/TURN;if(!tex)tex=build();
  // far background: other galaxies as faint smudges
  const T=Math.max(Q.W,Q.H)+200,s0=Q.S/Q.k;Q.screen();
  const wrap=(p,d)=>[((p.u*T-Q.cam.x*s0*d)%T+T)%T-100,((p.v*T-Q.cam.y*s0*d)%T+T)%T-100];
  for(const p of dust){const[x,y]=wrap(p,.03);c.globalAlpha=.2+.2*Math.sin(t+p.ph);c.fillStyle='#dfe6ff';c.fillRect(x,y,p.r,p.r)}c.globalAlpha=1;
  for(const p of smudges){const[x,y]=wrap(p,.07);c.save();c.translate(x,y);c.rotate(p.a);c.scale(1,p.q);blob(c,0,0,p.r*2.2,p.c,p.al);c.restore()}
  Q.layer(1);const px=1/Q.S;
  for(const g of globs){g.a+=dt*g.w;g.x=Math.cos(g.a)*g.d;g.y=Math.sin(g.a)*g.d}
  for(const g of globs)if(Math.sin(g.a*3+g.d)<0)knot(c,g,t);// some pass behind the disc
  c.save();c.rotate(rot);
  c.drawImage(tex,-650,-650,1300,1300);
  c.globalCompositeOperation='lighter';
  blob(c,0,0,60+6*Math.sin(t*.9),[255,236,200],.1+.05*Math.sin(t*.9));
  for(const s of twinkle){c.globalAlpha=Math.max(0,Math.sin(t*s.sp+s.ph));c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r,s.r)}c.globalAlpha=1;
  for(const n of nebulae){const p=.5+.5*Math.sin(t*.8+n.ph);blob(c,n.x,n.y,n.r*(1.15+.2*p),n.col,.32+.2*p);blob(c,n.x+n.r*.3,n.y-n.r*.2,n.r*.6,[255,190,220],.25+.2*p);blob(c,n.x,n.y,n.r*.3,[255,255,255],.35*p)}
  for(const o of openCl)knot(c,o,t);
  // a supernova every few seconds, somewhere along the arms
  const ni=Math.floor(tm/4),nf=tm/4-ni,[nx,ny]=novae[ni%novae.length],na=nf<.06?nf/.06:Math.exp(-(nf-.06)*7);
  if(na>.02){blob(c,nx,ny,26*na+4,[255,250,230],.9*na);c.strokeStyle=`rgba(255,250,230,${na})`;c.lineWidth=.8;const L=22*na;c.beginPath();c.moveTo(nx-L,ny);c.lineTo(nx+L,ny);c.moveTo(nx,ny-L);c.lineTo(nx,ny+L);c.stroke()}
  c.globalCompositeOperation='source-over';
  // the Sun
  c.globalAlpha=Math.min(1,1/(Q.k*Q.k));// the marker is a sign, not a thing: it fades as the view closes in on the Sun
  const pu=(t*.6)%1;c.strokeStyle=`rgba(255,207,92,${1-pu})`;c.lineWidth=1.6*px;c.beginPath();c.arc(SUN[0],SUN[1],5+pu*16,0,TAU);c.stroke();
  c.fillStyle='#ffcf5c';c.beginPath();c.arc(SUN[0],SUN[1],Math.max(2.4,3.5*px),0,TAU);c.fill();c.globalAlpha=1;
  c.restore();
  // the Sun's path around the centre
  c.beginPath();c.arc(0,0,SUN_R,0,TAU);c.strokeStyle='rgba(255,207,92,.22)';c.lineWidth=1.2*px;c.setLineDash([3*px,8*px]);c.stroke();c.setLineDash([]);
  for(const g of globs)if(Math.sin(g.a*3+g.d)>=0)knot(c,g,t);
  if(Q.k!==1)return;
  Q.screen();const[wx,wy]=toWorld(SUN[0],SUN[1]),[sx,sy]=Q.toScreen(wx,wy);c.textAlign='left';c.textBaseline='alphabetic';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6;
  c.font='600 13px Sora,system-ui,sans-serif';c.fillStyle='#ffcf5c';c.fillText('You are here',sx+14,sy-6);
  c.font='400 11px Sora,system-ui,sans-serif';c.fillStyle='rgba(255,225,160,.7)';c.fillText('the Sun, about 20 laps so far',sx+14,sy+9);c.shadowBlur=0;
}
function hit(x,y,Q){const co=Math.cos(-rot),si=Math.sin(-rot),lx=x*co-y*si,ly=x*si+y*co,tol=14/Q.S,d=Math.hypot(x,y);
  const at=(o,r)=>()=>{const[a,b]=toWorld(o.x,o.y);return[a,b,r]};
  if(Math.hypot(lx-SUN[0],ly-SUN[1])<Math.max(20,tol))return{k:'sun',ring:at({x:SUN[0],y:SUN[1]},24)};
  for(const g of globs)if(Math.hypot(x-g.x,y-g.y)<Math.max(g.r+7,tol))return{k:'cluster',name:'Globular cluster',size:'Hundreds of thousands of ancient stars',ring:()=>[g.x,g.y,g.r+12]};
  for(const n of nebulae)if(Math.hypot(lx-n.x,ly-n.y)<Math.max(n.r+4,tol))return{k:'nebula',ring:at(n,n.r+12)};
  for(const o of openCl)if(Math.hypot(lx-o.x,ly-o.y)<Math.max(o.r+5,tol))return{k:'cluster',ring:at(o,o.r+10)};
  if(d<95)return{k:'core',ring:()=>[0,0,105]};
  if(d<560)return{k:'arms',ring:at({x:lx,y:ly},48)};
  return null}
Z.register('milky',{start:{x:-90,y:0,z:.8},world:{rx:650,ry:650},zmin:.5,zmax:5,note:'One turn here stands for about 230 million years.',draw,hit,
  extent:620,up:()=>[0,0,540],down:()=>{const p=toWorld(SUN[0],SUN[1]);return[p[0],p[1],3]}});
})();
