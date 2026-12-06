// Quarks level (10^-15 m): inside a proton. Two up quarks and one down quark jitter inside,
// tied by springy gluon flux tubes. Gluons hop between quarks and swap their colour charge,
// so there is always one red, one green and one blue. Virtual quark pairs flash in and out.
(function(){
const TAU=Math.PI*2;
let sd=1919;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const PR=720;// proton radius
const RGB={r:[255,80,90],g:[80,230,130],b:[90,140,255]};
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const Q3=[{t:'u',col:'r',ph:R()*TAU,x:0,y:0},{t:'u',col:'g',ph:R()*TAU,x:0,y:0},{t:'d',col:'b',ph:R()*TAU,x:0,y:0}];
let gl=null,nextG=.8,pairs=[],nextP=.3,last=0,J=[0,0];
const swirl=Array.from({length:70},()=>({a:R()*TAU,r:R()*PR*.95,sp:(R()-.5)*.3,len:.2+R()*.5,w:2+R()*4,c:['r','g','b'][Math.floor(R()*3)]}));
const sea=Array.from({length:180},()=>({x:(R()-.5)*5000,y:(R()-.5)*3400,r:1+R()*2.5,ph:R()*TAU}));
function qpos(q,i,t){const base=i/3*TAU+t*.21,r=300+70*Math.sin(t*.9+q.ph);return[Math.cos(base)*r+Math.sin(t*3.1+q.ph)*40,Math.sin(base)*r+Math.cos(t*2.7+q.ph*2)*40]}
function tube(c,a,b,ca,cb,t,w){// a springy flux tube from a to b, fading from one colour to the other
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,rgba(ca,.75));g.addColorStop(1,rgba(cb,.75));
  c.strokeStyle=g;c.lineWidth=w;c.beginPath();for(let i=0;i<=40;i++){const k=i/40,wv=Math.sin(k*Math.PI*6-t*8)*18*Math.sin(k*Math.PI);const x=a[0]+dx*k+nx*wv,y=a[1]+dy*k+ny*wv;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;
  // a sea of energy beyond the proton
  Q.layer(.4);for(const s of sea){c.fillStyle=`rgba(220,170,255,${.15+.15*Math.sin(t*2+s.ph)})`;c.beginPath();c.arc(s.x,s.y,s.r*3,0,TAU);c.fill()}
  Q.layer(1);
  // the proton: a soft boundary, not a hard shell
  const pg=c.createRadialGradient(0,0,PR*.2,0,0,PR*1.15);pg.addColorStop(0,'rgba(120,60,160,.35)');pg.addColorStop(.8,'rgba(90,40,140,.22)');pg.addColorStop(1,'rgba(90,40,140,0)');c.fillStyle=pg;c.beginPath();c.arc(0,0,PR*1.15,0,TAU);c.fill();
  c.strokeStyle='rgba(220,170,255,.18)';c.lineWidth=3;c.setLineDash([10,16]);c.lineDashOffset=-t*20;c.beginPath();c.arc(0,0,PR,0,TAU);c.stroke();c.setLineDash([]);
  // the gluon field swirling everywhere inside
  c.lineCap='round';for(const s of swirl){s.a+=s.sp*dt;c.strokeStyle=rgba(RGB[s.c],.10);c.lineWidth=s.w;c.beginPath();c.arc(0,0,s.r,s.a,s.a+s.len);c.stroke()}
  // quarks and the Y-shaped flux tubes joining them
  Q3.forEach((q,i)=>{[q.x,q.y]=qpos(q,i,t)});
  J=[(Q3[0].x+Q3[1].x+Q3[2].x)/3,(Q3[0].y+Q3[1].y+Q3[2].y)/3];
  for(const q of Q3)tube(c,[q.x,q.y],J,RGB[q.col],[255,255,255],t,14);
  c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(J[0],J[1],10,0,TAU);c.fill();
  // virtual quark-antiquark pairs: appear, drift apart, rejoin and vanish
  nextP-=dt;if(nextP<=0){nextP=.35+R()*.6;const a=R()*TAU,r=R()*PR*.85;pairs.push({x:Math.cos(a)*r,y:Math.sin(a)*r,a:R()*TAU,age:0,life:1.2+R()*.8,col:['r','g','b'][Math.floor(R()*3)]})}
  pairs=pairs.filter(p=>p.age<p.life);
  for(const p of pairs){p.age+=dt;const k=p.age/p.life,sep=Math.sin(k*Math.PI)*60,dx=Math.cos(p.a)*sep,dy=Math.sin(p.a)*sep,al=Math.sin(k*Math.PI);
    tube(c,[p.x-dx,p.y-dy],[p.x+dx,p.y+dy],RGB[p.col],RGB[p.col],t,4*al+1);
    c.fillStyle=rgba(RGB[p.col],al);c.beginPath();c.arc(p.x-dx,p.y-dy,9,0,TAU);c.fill();c.strokeStyle=rgba(RGB[p.col],al);c.lineWidth=3;c.beginPath();c.arc(p.x+dx,p.y+dy,9,0,TAU);c.stroke();
    if(k>.92){c.fillStyle=`rgba(255,255,255,${(1-k)*8})`;c.beginPath();c.arc(p.x,p.y,30,0,TAU);c.fill()}}
  // a gluon hops between two quarks; when it lands they swap colours
  nextG-=dt;if(!gl&&nextG<=0){const a=Math.floor(R()*3),b=(a+1+Math.floor(R()*2))%3;gl={a,b,p:0,ca:Q3[a].col,cb:Q3[b].col}}
  if(gl){gl.p+=dt/.7;const A=Q3[gl.a],B=Q3[gl.b],k=Math.min(1,gl.p),x=A.x+(B.x-A.x)*k,y=A.y+(B.y-A.y)*k;gl.x=x;gl.y=y;
    c.save();c.translate(x,y);c.rotate(t*10);for(let i=0;i<2;i++){c.strokeStyle=rgba(RGB[i?gl.cb:gl.ca],.95);c.lineWidth=5;c.beginPath();for(let j=0;j<=20;j++){const a=j/20*TAU*2+i*Math.PI,r=8+j*.9;j?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}c.restore();
    if(gl.p>=1){[A.col,B.col]=[B.col,A.col];gl=null;nextG=.9+R()*.8}}
  // the quarks themselves, with a halo of colour charge
  for(const q of Q3){const col=RGB[q.col],hg=c.createRadialGradient(q.x,q.y,10,q.x,q.y,95);hg.addColorStop(0,rgba(col,.55));hg.addColorStop(1,rgba(col,0));c.fillStyle=hg;c.beginPath();c.arc(q.x,q.y,95,0,TAU);c.fill();
    const g=c.createRadialGradient(q.x-12,q.y-12,3,q.x,q.y,38);g.addColorStop(0,'#fff');g.addColorStop(.5,rgba(col,1));g.addColorStop(1,rgba(col.map(v=>v*.6|0),1));c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,38,0,TAU);c.fill()}
  // letters in screen space so they stay crisp
  Q.screen();c.font='600 15px Sora,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(10,5,20,.85)';
  for(const q of Q3){const[sx,sy]=Q.toScreen(q.x,q.y);if(38*Q.S>12)c.fillText(q.t,sx,sy+1)}c.textBaseline='alphabetic';
}
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));return Math.hypot(px-ax-vx*k,py-ay-vy*k)}
function hit(x,y,Q){
  for(const p of pairs)if(Math.hypot(x-p.x,y-p.y)<Math.max(70,14/Q.S))return{k:'virtual',ring:()=>[p.x,p.y,80]};
  if(gl&&gl.x!=null&&Math.hypot(x-gl.x,y-gl.y)<40)return{k:'gluon',ring:()=>[gl?gl.x:x,gl?gl.y:y,40]};
  for(const[i,q]of Q3.entries()){const d=Math.hypot(x-q.x,y-q.y);if(d<44)return{k:q.t==='u'?'up':'down',ring:()=>[Q3[i].x,Q3[i].y,56]};if(d<95)return{k:'colour',ring:()=>[Q3[i].x,Q3[i].y,100]}}
  for(const q of Q3)if(segDist(x,y,q.x,q.y,J[0],J[1])<26)return{k:'gluon',name:'Gluon field (flux tube)',ring:()=>[x,y,40]};
  if(Math.hypot(x,y)<PR)return{k:'gluon',name:'Gluon field',ring:()=>[x,y,60]};
  return null}
Z.register('quarks',{start:{x:-180,y:20,z:.62},world:{rx:900,ry:800},zmin:.4,zmax:4,note:'Quarks have no real colour or size. The colours stand for colour charge.',draw,hit,
  extent:950,up:()=>[0,0,PR]});// the proton itself, which the atom level shows as one bead in its nucleus
})();
