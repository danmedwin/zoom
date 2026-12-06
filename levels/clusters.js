// Galaxy clusters level (10^23 m): a rich cluster of galaxies swarming in a well of dark matter,
// hot X-ray gas glowing at its heart, and arcs of light from far galaxies bent by its gravity.
(function(){
const TAU=Math.PI*2;
let sd=2323;const R=()=>(sd=sd*16807%2147483647)/2147483647,G=()=>(R()+R()+R()+R()-2)*1.732;
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const CX=30,CY=-10,LG=[575,290];// cluster centre; our own small group of galaxies
function blob(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.5,rgba(col,a*.4));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
// galaxy portraits, painted once
function sprite(kind){const T=96,cv=document.createElement('canvas');cv.width=cv.height=T;const c=cv.getContext('2d');c.translate(T/2,T/2);c.scale(.75,.75);c.globalCompositeOperation='lighter';
  if(kind==='e'){blob(c,0,0,62,[255,196,126],.36);blob(c,0,0,32,[255,216,160],.55);blob(c,0,0,11,[255,244,222],.85)}
  else{const arms=kind==='s3'?3:2,b=kind==='s3'?.32:.26;blob(c,0,0,62,[80,120,255],.26);
    for(let a=0;a<arms;a++)for(let i=0;i<170;i++){const f=.3+R()*4.6,r=8*Math.exp(b*f)+G()*(.6+f*.35),an=a*TAU/arms-f+G()*.05;if(r>58)continue;
      blob(c,Math.cos(an)*r,Math.sin(an)*r,2.5+R()*3.5,R()<.1?[255,110,170]:R()<.6?[110,160,255]:[190,212,255],.13)}
    blob(c,0,0,15,[255,214,160],.7);blob(c,0,0,5,[255,248,232],.9)}
  return cv}
let SP=null;
const gal=[];
for(let i=0;i<165;i++){const r=46+590*Math.pow(R(),1.45),a=R()*TAU,e=R()<Math.max(.12,1.05-r/400);
  gal.push({bx:CX+Math.cos(a)*r,by:CY+Math.sin(a)*r*.82,k:e?'e':R()<.5?'s2':'s3',sz:e?9+R()*15*(1.2-r/700):10+R()*12,q:e?.55+R()*.45:.3+R()*.7,tilt:R()*Math.PI,spin:(R()<.5?-1:1)*(.08+R()*.14),
    amp:8+R()*24,w:.04+R()*.1,p1:R()*TAU,p2:R()*TAU,x:0,y:0})}
const giants=[{bx:CX-18,by:CY+6,k:'e',sz:66,q:.78,tilt:.4,spin:0,amp:3,w:.05,p1:0,p2:1,x:0,y:0,big:1},{bx:CX+118,by:CY-52,k:'e',sz:44,q:.7,tilt:-.5,spin:0,amp:5,w:.06,p1:2,p2:3,x:0,y:0,big:1}];
const local=[{bx:LG[0],by:LG[1],k:'s2',sz:18,q:1,tilt:0,spin:-TAU/110,name:'The Milky Way',size:'You are here'},{bx:LG[0]+38,by:LG[1]-30,k:'s3',sz:23,q:.42,tilt:-.6,spin:.12,name:'Andromeda',size:'Our nearest large neighbour'}]
  .map(g=>Object.assign(g,{amp:0,w:0,p1:0,p2:0,x:g.bx,y:g.by}));
const dwarfs=[[-18,16],[14,22],[52,-6],[-26,-18],[26,-46]].map(([a,b])=>[LG[0]+a,LG[1]+b,2+R()*2]);
const arcs=[{r:252,a:-.95,len:.52,col:[130,200,255]},{r:286,a:1.15,len:.34,col:[160,220,255]},{r:262,a:2.55,len:.42,col:[255,170,210]},{r:322,a:3.95,len:.3,col:[140,205,255]},{r:228,a:.3,len:.24,col:[190,230,255]},{r:304,a:5.15,len:.28,col:[255,190,170]}];
const smudges=Array.from({length:150},()=>({u:R(),v:R(),r:1.5+R()*4,q:.3+R()*.7,a:R()*Math.PI,al:.07+R()*.15,c:R()<.5?[190,200,255]:[255,214,180]}));
let last=0,tm=0;
function drawGal(c,g,t){c.save();c.translate(g.x,g.y);c.rotate(g.tilt);c.scale(g.sz/58,g.sz/58*g.q);if(g.spin)c.rotate(t*g.spin);c.drawImage(SP[g.k],-64,-64,128,128);c.restore()}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;if(!SP)SP={e:sprite('e'),s2:sprite('s2'),s3:sprite('s3')};
  // the deep field: countless farther galaxies
  const T=Math.max(Q.W,Q.H)+200,s0=Q.S/Q.k;Q.screen();
  for(const p of smudges){const x=((p.u*T-Q.cam.x*s0*.06)%T+T)%T-100,y=((p.v*T-Q.cam.y*s0*.06)%T+T)%T-100;c.save();c.translate(x,y);c.rotate(p.a);c.scale(1,p.q);blob(c,0,0,p.r*2.2,p.c,p.al);c.restore()}
  Q.layer(1);const px=1/Q.S;
  c.globalCompositeOperation='lighter';
  // dark matter: unseen, drawn as the blue haze of a mass map with slow contour lines
  blob(c,CX,CY,640,[40,84,255],.2+.02*Math.sin(t*.4));
  c.globalCompositeOperation='source-over';
  [200,292,384,476,568].forEach((r,i)=>{c.beginPath();for(let j=0;j<=90;j++){const a=j/90*TAU,rr=r*(1+.05*Math.sin(3*a+i*1.3+t*.11)+.035*Math.sin(5*a-i-t*.08)),x=CX+Math.cos(a)*rr,y=CY+Math.sin(a)*rr*.84;j?c.lineTo(x,y):c.moveTo(x,y)}
    c.strokeStyle=`rgba(120,160,255,${.3-i*.04})`;c.lineWidth=1.1*px;c.setLineDash([2*px,6*px]);c.lineDashOffset=t*4*px*(i%2?1:-1);c.stroke()});c.setLineDash([]);
  // hot gas between the galaxies, as an X-ray telescope would show it
  c.globalCompositeOperation='lighter';const br=.5+.5*Math.sin(t*.5);
  blob(c,CX+Math.sin(t*.13)*10,CY+Math.cos(t*.11)*8,300+14*br,[214,56,230],.3+.05*br);blob(c,CX+96+Math.cos(t*.09)*12,CY-44,200,[255,84,190],.2+.05*(1-br));blob(c,CX-70,CY+50+Math.sin(t*.1)*10,170,[170,70,255],.17);
  // lensed arcs: far galaxies smeared into curves around the cluster's mass
  c.lineCap='round';
  for(let i=0;i<arcs.length;i++){const a=arcs[i],sh=.5+.5*Math.sin(t*1.1+i*1.9);c.beginPath();c.ellipse(CX,CY,a.r,a.r*.9,0,a.a,a.a+a.len);c.strokeStyle=rgba(a.col,.22+.2*sh);c.lineWidth=6.5;c.stroke();
    c.beginPath();c.ellipse(CX,CY,a.r,a.r*.9,0,a.a,a.a+a.len);c.strokeStyle=rgba([240,248,255],.5+.4*sh);c.lineWidth=1.6;c.stroke();
    const ga=a.a+a.len*((t*.25+i*.37)%1);blob(c,CX+Math.cos(ga)*a.r,CY+Math.sin(ga)*a.r*.9,7,[255,255,255],.55)}
  // the swarm
  for(const g of gal){g.x=g.bx+Math.cos(tm*g.w+g.p1)*g.amp;g.y=g.by+Math.sin(tm*g.w*.8+g.p2)*g.amp;drawGal(c,g,t)}
  for(const g of giants){g.x=g.bx+Math.cos(tm*g.w+g.p1)*g.amp;g.y=g.by+Math.sin(tm*g.w+g.p2)*g.amp;blob(c,g.x,g.y,g.sz*2.4,[255,206,150],.2);drawGal(c,g,t)}
  // home
  for(const[x,y,r]of dwarfs)blob(c,x,y,r*2,[200,214,255],.6);
  for(const g of local)drawGal(c,g,t);
  c.globalCompositeOperation='source-over';
  const pu=(t*.6)%1;c.strokeStyle=`rgba(255,207,92,${1-pu})`;c.lineWidth=1.6*px;c.beginPath();c.arc(LG[0],LG[1],12+pu*18,0,TAU);c.stroke();
  if(Q.k!==1)return;
  Q.screen();const[sx,sy]=Q.toScreen(LG[0],LG[1]);c.textAlign='center';c.textBaseline='alphabetic';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6;
  c.font='600 13px Sora,system-ui,sans-serif';c.fillStyle='#ffcf5c';c.fillText('You are here',sx,sy+34*Q.S+16);
  c.font='400 11px Sora,system-ui,sans-serif';c.fillStyle='rgba(255,225,160,.7)';c.fillText('the Milky Way and its small group',sx,sy+34*Q.S+31);c.shadowBlur=0;
}
function hit(x,y,Q){const tol=14/Q.S;
  for(const g of local)if(Math.hypot(x-g.x,y-g.y)<Math.max(g.sz+3,tol))return{k:'spiral',name:g.name,size:g.size,ring:()=>[g.x,g.y,g.sz+10]};
  for(const g of giants)if(Math.hypot(x-g.x,y-g.y)<g.sz*.6)return{k:'elliptical',name:'Giant elliptical galaxy',size:'Grown by swallowing its neighbours',ring:()=>[g.x,g.y,g.sz*.9]};
  let best=null,bd=1e9;for(const g of gal){const d=Math.hypot(x-g.x,y-g.y);if(d<Math.max(g.sz+3,tol)&&d<bd){bd=d;best=g}}
  if(best)return{k:best.k==='e'?'elliptical':'spiral',ring:()=>[best.x,best.y,best.sz+9]};
  const dx=x-CX,dy=(y-CY)/.9,d=Math.hypot(dx,dy),an=((Math.atan2(dy,dx)%TAU)+TAU)%TAU;
  for(const a of arcs){const rel=((an-a.a)%TAU+TAU)%TAU;if(rel<a.len&&Math.abs(d-a.r)<Math.max(10,tol*.8)){const m=a.a+a.len/2;return{k:'lens',ring:()=>[CX+Math.cos(m)*a.r,CY+Math.sin(m)*a.r*.9,a.r*a.len*.5+16]}}}
  if(d<210)return{k:'gas',ring:()=>[x,y,56]};
  if(d<600)return{k:'dark',ring:()=>[x,y,56]};
  return null}
Z.register('clusters',{start:{x:-70,y:20,z:.74},world:{rx:760,ry:620},zmin:.48,zmax:5,note:'Not to scale. Our own small group really sits far outside a cluster like this.',draw,hit,
  extent:760,up:()=>[CX,CY,650],down:()=>[local[0].x,local[0].y,local[0].sz]});
})();
