// Hand level (10^-1 m): an open palm drawn as a lit, see-through anatomical model (no skin tone),
// showing bones, tendons, arteries, touch receptors and fingerprints. Fingers curl in a slow wave;
// a ladybird walks across the palm and the touch receptors under it light up.
(function(){
const TAU=Math.PI*2;
let sd=57;const R=()=>(sd=sd*16807%2147483647)/2147483647;
// fingers: knuckle (MCP) position, direction (radians from straight up), segment lengths, width
const F=[
 {n:'thumb',b:[-160,250],m:[-250,125],a:-.78,L:[115,88],w:74},
 {n:'index',b:[-125,-38],a:-.13,L:[150,95,76],w:63},
 {n:'middle',b:[-35,-58],a:-.02,L:[166,110,80],w:66},
 {n:'ring',b:[55,-48],a:.1,L:[156,100,76],w:61},
 {n:'pinky',b:[140,-18],a:.24,L:[120,76,64],w:54}];
const PALM=[[-165,-18],[-60,-74],[40,-68],[130,-44],[188,-8],[204,120],[180,300],[150,460],[-140,460],[-178,330],[-206,190],[-198,40]];
const CARP=Array.from({length:8},(_,i)=>[-75+(i%4)*48+(i>3?10:0),350+(i>3?40:0),17+R()*5]);
const RECEPT=[];
let lady={x:0,y:150,h:0,u:0};
let fingers=[];// computed joints each frame
let last=0,spare=null;
function off(c){if(!spare)spare=document.createElement('canvas');if(spare.width!==c.canvas.width||spare.height!==c.canvas.height){spare.width=c.canvas.width;spare.height=c.canvas.height}return spare}
const dirv=a=>[Math.sin(a),-Math.cos(a)];
function compute(t){
  fingers=F.map((f,i)=>{const curl=.22+.24*Math.sin(t*.45-i*.7),flex=f.L.length===2?[curl*.5,curl*.9]:[curl*.55,curl*.95,curl*.7];
    const[dx,dy]=dirv(f.a),pts=[f.m||f.b];let cum=0,[x,y]=pts[0];
    f.L.forEach((L,j)=>{cum+=flex[j];const l=L*Math.cos(Math.min(1.35,cum));x+=dx*l;y+=dy*l;pts.push([x,y])});
    return{...f,pts,curl}})}
compute(0);
// touch receptors: dense in fingertips, sparse in the palm
for(let i=0;i<5;i++)for(let k=0;k<16;k++)RECEPT.push({f:i,s:.55+R()*.45,o:(R()-.5)*.7,ph:R()*TAU});
for(let k=0;k<45;k++){let x,y;do{x=(R()-.5)*360;y=-40+R()*460}while(!inPoly(x,y,PALM));RECEPT.push({x,y,ph:R()*TAU})}
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function along(f,s){// point at fraction s along a finger's joints, and the finger direction there
  const P=f.pts,n=P.length-1,u=Math.min(n-1e-6,s*n),i=Math.floor(u),k=u-i;
  return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}
function recPos(r){if(r.f==null)return[r.x,r.y];const f=fingers[r.f],[x,y]=along(f,r.s),[dx,dy]=dirv(f.a);return[x-dy*r.o*f.w*.5,y+dx*r.o*f.w*.5]}

function capsule(c,ax,ay,bx,by,ra,rb){const g=Math.atan2(by-ay,bx-ax);c.moveTo(ax+Math.cos(g-Math.PI/2)*ra,ay+Math.sin(g-Math.PI/2)*ra);c.arc(bx,by,rb,g-Math.PI/2,g+Math.PI/2);c.arc(ax,ay,ra,g+Math.PI/2,g+Math.PI*1.5)}
function handPath(c){c.beginPath();PALM.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  capsule(c,0,440,0,1100,150,175);
  for(const f of fingers){const P=f.pts;if(f.n==='thumb')capsule(c,f.b[0],f.b[1],P[0][0],P[0][1],f.w*.75,f.w*.6);
    for(let j=0;j<P.length-1;j++){const w0=f.w/2*(1-j*.06),w1=f.w/2*(1-(j+1)*.06)*(j===P.length-2?.92:1);capsule(c,P[j][0],P[j][1],P[j+1][0],P[j+1][1],w0,w1)}}}

function ladyPos(t){lady.u=t*.11;const u=lady.u;
  const x=Math.sin(u)*120+Math.sin(u*2.3)*30,y=150+Math.sin(u*2)*120,
    x2=Math.sin(u+.01)*120+Math.sin((u+.01)*2.3)*30,y2=150+Math.sin((u+.01)*2)*120;lady.x=x;lady.y=y;lady.h=Math.atan2(y2-y,x2-x)}

function draw(Q){const c=Q.ctx,t=Q.t;last=t;compute(t);ladyPos(t);
  // soft light on the surface behind
  Q.layer(.6);const bg=c.createRadialGradient(0,100,50,0,100,1300);bg.addColorStop(0,'rgba(255,190,140,.10)');bg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=bg;c.fillRect(-2000,-1600,4000,3600);
  c.strokeStyle='rgba(255,220,190,.05)';c.lineWidth=2;for(let i=0;i<14;i++){c.beginPath();c.ellipse(0,150,300+i*110,220+i*80,0,0,TAU);c.stroke()}
  Q.layer(1);
  // shadow
  c.save();c.translate(40,60);c.fillStyle='rgba(0,0,0,.35)';handPath(c);c.fill();c.restore();
  // glass body
  // body: drawn whole on a spare canvas so overlapping parts and inner seams do not show, then laid on see-through
  const oc=off(c),o=oc.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,oc.width,oc.height);o.setTransform(c.getTransform());
  o.strokeStyle='rgba(170,235,255,1)';o.lineWidth=6/Math.min(1.5,Q.S);o.lineJoin='round';handPath(o);o.stroke();
  const g=o.createRadialGradient(-60,60,40,0,150,700);g.addColorStop(0,'#4f7f93');g.addColorStop(1,'#243e4c');o.fillStyle=g;handPath(o);o.fill();
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.62;c.drawImage(oc,0,0);c.restore();
  c.save();handPath(c);c.clip();
  // bones
  c.fillStyle='rgba(250,240,220,.42)';c.strokeStyle='rgba(250,240,220,.5)';c.lineCap='round';
  for(const[x,y,r]of CARP){c.beginPath();c.ellipse(x,y,r*1.1,r*.85,.3,0,TAU);c.fill()}
  c.beginPath();c.lineWidth=60;c.moveTo(-70,700);c.lineTo(-70,440);c.moveTo(70,700);c.lineTo(70,440);c.stroke();
  for(const f of fingers){const P=f.pts,base=f.n==='thumb'?[f.b[0]+20,f.b[1]+60]:[f.b[0]*.55,325];
    c.lineWidth=f.w*.32;c.beginPath();c.moveTo(base[0],base[1]);c.lineTo((f.m||f.b)[0]*.98,(f.m||f.b)[1]+(f.m?0:12));c.stroke();
    for(let j=0;j<P.length-1;j++){const[ax,ay]=P[j],[bx,by]=P[j+1],k=.13;c.lineWidth=f.w*(.3-j*.03);c.beginPath();c.moveTo(ax+(bx-ax)*k,ay+(by-ay)*k);c.lineTo(bx-(bx-ax)*k,by-(by-ay)*k);c.stroke()}}
  // tendons: silver cords from the wrist to each fingertip, sliding as the fingers curl
  for(const f of fingers){const P=f.pts,st=[f.b[0]*.3,520];c.strokeStyle='rgba(225,235,245,.55)';c.lineWidth=7;c.beginPath();c.moveTo(st[0],st[1]);
    c.quadraticCurveTo(f.b[0]*.8,f.b[1]+160,P[0][0],P[0][1]);for(let j=1;j<P.length;j++)c.lineTo(P[j][0],P[j][1]);c.stroke();
    c.setLineDash([6,22]);c.lineDashOffset=f.curl*160;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.stroke();c.setLineDash([])}
  // arteries: an arch in the palm feeding a vessel down each side of every finger; dashes pulse outward
  const art=[];
  art.push([[-120,700],[-120,460],[-150,330],[-175,260]]);
  art.push([[120,700],[125,460],[110,250],[20,190],[-90,170],[-150,190]]);
  for(const f of fingers){if(f.n==='thumb'){art.push([[-150,250],...f.pts.map(([x,y])=>[x-8,y])]);continue}
    for(const s of[-1,1]){const[dx,dy]=dirv(f.a),o=f.w*.3*s;art.push([[f.b[0]*.6,195],...f.pts.map(([x,y])=>[x-dy*o,y+dx*o])])}}
  for(const p of art){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='rgba(220,50,60,.55)';c.lineWidth=5;c.stroke();
    c.setLineDash([16,70]);c.lineDashOffset=-((t*1.2)%1)*86*3;c.strokeStyle='rgba(255,140,140,.9)';c.lineWidth=5;c.stroke();c.setLineDash([])}
  // fingerprints on each fingertip
  c.strokeStyle='rgba(200,240,255,.35)';c.lineWidth=2;
  for(const f of fingers){const P=f.pts,tp=P[P.length-1],pp=P[P.length-2],cx=pp[0]+(tp[0]-pp[0])*.62,cy=pp[1]+(tp[1]-pp[1])*.62,g=Math.atan2(tp[1]-pp[1],tp[0]-pp[0]);
    for(let r=4;r<f.w*.42;r+=4.2){c.beginPath();c.ellipse(cx,cy,r*1.25,r,g,0,TAU);c.stroke()}}
  // palm creases
  c.strokeStyle='rgba(20,40,50,.45)';c.lineWidth=4;c.beginPath();c.moveTo(-190,60);c.quadraticCurveTo(-20,40,190,20);c.moveTo(-195,110);c.quadraticCurveTo(-40,90,110,140);c.moveTo(-165,150);c.quadraticCurveTo(-60,260,-40,430);c.stroke();
  // touch receptors: twinkle, and flare where the ladybird walks
  for(const r of RECEPT){const[x,y]=recPos(r),d=Math.hypot(x-lady.x,y-lady.y),k=Math.exp(-d/55),a=.25+.2*Math.sin(t*2+r.ph)+k*1.2;
    c.fillStyle=`rgba(140,230,255,${Math.min(1,a)})`;c.beginPath();c.arc(x,y,2.6+k*4,0,TAU);c.fill();
    if(k>.2){c.fillStyle=`rgba(140,230,255,${k*.25})`;c.beginPath();c.arc(x,y,14*k+6,0,TAU);c.fill()}}
  c.restore();
  // ladybird
  c.save();c.translate(lady.x,lady.y);c.rotate(lady.h);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(4,6,19,16,0,0,TAU);c.fill();
  c.strokeStyle='#111';c.lineWidth=2.5;for(const s of[-1,1])for(let i=0;i<3;i++){const w=Math.sin(t*12+i*2+s)*3;c.beginPath();c.moveTo(6-i*7,s*10);c.lineTo(8-i*9+w,s*21);c.stroke()}
  c.fillStyle='#141414';c.beginPath();c.ellipse(15,0,7,8,0,0,TAU);c.fill();
  const lg=c.createRadialGradient(-4,-6,1,0,0,18);lg.addColorStop(0,'#ff8a70');lg.addColorStop(1,'#c8140c');c.fillStyle=lg;c.beginPath();c.ellipse(-2,0,15,14,0,0,TAU);c.fill();
  c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.moveTo(12,0);c.lineTo(-17,0);c.stroke();
  c.fillStyle='#111';[[2,-6,3],[2,6,3],[-8,-8,2.5],[-8,8,2.5],[-12,0,2]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r,0,TAU);c.fill()});
  c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-3,-8,4,2,-.4,0,TAU);c.fill();
  c.restore();
}

function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));return Math.hypot(px-ax-vx*k,py-ay-vy*k)}
function hit(x,y,Q){
  const c=Q.ctx;c.save();c.setTransform(1,0,0,1,0,0);handPath(c);const inside=c.isPointInPath(x,y);c.restore();
  if(!inside)return null;
  for(const r of RECEPT){const[rx,ry]=recPos(r);if(Math.hypot(x-rx,y-ry)<Math.max(7,6/Q.S))return{k:'touch',ring:()=>{const p=recPos(r);return[p[0],p[1],22]}}}
  for(const[i,f]of fingers.entries()){const P=f.pts,n=P.length-1;if(segDist(x,y,...P[n-1],...P[n])<f.w*.55){const s=i;return{k:'ridges',ring:()=>{const Pp=fingers[s].pts,a=Pp[Pp.length-2],b=Pp[Pp.length-1];return[(a[0]+b[0])/2,(a[1]+b[1])/2,fingers[s].w*.9]}}}}
  for(const f of fingers){const P=f.pts;for(let j=0;j<P.length-1;j++)if(segDist(x,y,...P[j],...P[j+1])<f.w*.17)return{k:'bones',ring:()=>[x,y,40]}}
  for(const f of fingers){const[dx,dy]=dirv(f.a);for(const s of[-1,1]){const o=f.w*.3*s,P=f.pts.map(([a,b])=>[a-dy*o,b+dx*o]);for(let j=0;j<P.length-1;j++)if(segDist(x,y,...P[j],...P[j+1])<6)return{k:'vessels',ring:()=>[x,y,30]}}}
  for(const f of fingers){const P=f.pts;for(let j=0;j<P.length-1;j++)if(segDist(x,y,...P[j],...P[j+1])<f.w*.3)return{k:'tendons',ring:()=>[x,y,34]}}
  for(const[cx,cy,r]of CARP)if(Math.hypot(x-cx,y-cy)<r*1.2)return{k:'bones',ring:()=>[cx,cy,r*1.8]};
  if(y>380)return{k:'tendons',ring:()=>[x,y,40]};
  return{k:'touch',ring:()=>[x,y,40]}}

Z.register('hand',{start:{x:-200,y:110,z:.85},world:{rx:600,ry:700},zmin:.5,zmax:4,draw,hit,
  extent:620,up:()=>[0,20,440],// the whole hand, the size of the figure's hand in the person level
  down:()=>{const f=fingers[1];if(!f)return null;const P=f.pts,a=P[P.length-2],b=P[P.length-1];return[(a[0]+b[0]*1.5)/2.5,(a[1]+b[1]*1.5)/2.5,12]}});
})();
