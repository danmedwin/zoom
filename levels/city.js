// City level (10^4 m): an invented city at dusk seen from a few kilometres up.
// A river winds through; districts of blocks glow along their streets; traffic runs the ring road and highways;
// power flows from a plant through substations; tall towers stand up off the map when you move around.
(function(){
const TAU=Math.PI*2;
let sd=4242;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const riverY=x=>x*.3+160*Math.sin(x/500)-100+40*Math.sin(x/190+1);
const RIV=[];for(let x=-2800;x<=2800;x+=40)RIV.push([x,riverY(x)]);
const RW=46;
const nearRiver=(x,y,pad)=>Math.abs(y-riverY(x))<(RW+pad)*1.05;
const PARKS=[{x:60,y:-80,w:170,h:100,r:.12},{x:-620,y:260,w:110,h:110,r:.55},{x:700,y:520,w:90,h:140,r:.25}];
function inRect(x,y,p){const c=Math.cos(-p.r),s=Math.sin(-p.r),dx=x-p.x,dy=y-p.y,lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<p.w/2&&Math.abs(ly)<p.h/2}
const DIST=[{x:-120,y:-120,r:400,rot:.12,bs:34,tall:true},{x:560,y:-420,r:340,rot:-.4,bs:40},{x:-620,y:260,r:370,rot:.55,bs:42},
  {x:520,y:400,r:330,rot:.25,bs:44},{x:-760,y:-540,r:300,rot:-.15,bs:50},{x:1050,y:20,r:280,rot:.8,bs:52},{x:-80,y:620,r:260,rot:-.3,bs:50}];
for(const d of DIST)d.r*=1.18;
// highways: a ring road around downtown and roads out to the countryside
const RING=Array.from({length:73},(_,i)=>{const a=i/72*TAU;return[-120+Math.cos(a)*560,-120+Math.sin(a)*470]});
const HW=[RING];
for(const a of[.3,1.25,2.2,3.0,3.9,4.9,5.7]){const p=[];for(let r=560;r<=2600;r+=80){const w=Math.sin(r/300+a*3)*60;p.push([-120+Math.cos(a)*r-Math.sin(a)*w,-120+Math.sin(a)*r*.84+Math.cos(a)*w])}HW.push(p)}
const segD=(px,py,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/l));return Math.hypot(px-a[0]-vx*k,py-a[1]-vy*k)};
const nearRoad=(x,y,pad)=>HW.some(P=>{for(let i=1;i<P.length;i++)if(segD(x,y,P[i-1],P[i])<pad)return true;return false});
// ways to divide one block into building lots that never overlap: [x,y,w,h] as fractions of the block
const LOTS=[[[0,0,1,1]],[[0,0,.5,1],[.5,0,.5,1]],[[0,0,1,.5],[0,.5,1,.5]],[[0,0,.5,1],[.5,0,.5,.5],[.5,.5,.5,.5]],[[0,0,1,.45],[0,.45,.5,.55],[.5,.45,.5,.55]],[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],[[0,0,.62,.62],[.62,0,.38,.62],[0,.62,1,.38]]];
const blocks=[];const towers=[];
for(const[di,d]of DIST.entries()){const c=Math.cos(d.rot),s=Math.sin(d.rot),n=Math.ceil(d.r/d.bs);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const lx=i*d.bs,ly=j*d.bs,x=d.x+lx*c-ly*s,y=d.y+lx*s+ly*c;
    const dd=Math.hypot(lx,ly)/d.r;if(dd>1||R()<dd*dd*.5)continue;
    // each spot of ground belongs to one district only, and no block may touch a block of another district's grid
    if(DIST.some(o=>o!==d&&Math.hypot(x-o.x,y-o.y)/o.r<dd))continue;
    if(blocks.some(o=>o.di!==di&&Math.hypot(x-o.x,y-o.y)<(d.bs+o.bs)*.74))continue;
    if(nearRoad(x,y,d.bs*.62))continue;
    if(nearRiver(x,y,d.bs*.6))continue;if(PARKS.some(p=>inRect(x,y,{...p,w:p.w+d.bs*.4,h:p.h+d.bs*.4})))continue;
    // one to four buildings per block
    const bw=d.bs*.74,parts=[],lots=LOTS[Math.floor(R()*LOTS.length)],gap=bw*.07,turn=R()<.5;
    for(const[fx,fy,fw,fh]of lots){const lw=fw*bw-gap,lh=fh*bw-gap,w=lw*(.72+R()*.28),h=lh*(.72+R()*.28);let ox=(fx+fw/2-.5)*bw+(R()-.5)*(lw-w),oy=(fy+fh/2-.5)*bw+(R()-.5)*(lh-h);
      parts.push(turn?[-oy,ox,h,w,R()]:[ox,oy,w,h,R()])}
    const b={x,y,rot:d.rot,bw,bs:d.bs,parts,ph:R()*TAU,di,lit:.4+R()*.6,win:[]};
    for(let q=0;q<5;q++)b.win.push([(R()-.5)*bw*.8,(R()-.5)*bw*.8,R()*TAU]);
    blocks.push(b);
    if(d.tall&&dd<.45&&R()<.28)towers.push({x,y,rot:d.rot,w:d.bs*(.35+R()*.3),h:d.bs*(.35+R()*.3),ht:.03+R()*.07*(1-dd),ph:R()*TAU})}}
const HWL=HW.map(p=>{let L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L});
const cars=Array.from({length:150},()=>{const h=R()<.4?0:1+Math.floor(R()*(HW.length-1));return{h,s:R()*HWL[h][HWL[h].length-1],v:(18+R()*16)*(R()<.5?1:-1)}});
function onPath(h,s){const P=HW[h],L=HWL[h],tot=L[L.length-1];s=((s%tot)+tot)%tot;let i=1;while(i<L.length-1&&L[i]<s)i++;const k=(s-L[i-1])/(L[i]-L[i-1]||1);
  const x=P[i-1][0]+(P[i][0]-P[i-1][0])*k,y=P[i-1][1]+(P[i][1]-P[i-1][1])*k,dx=P[i][0]-P[i-1][0],dy=P[i][1]-P[i-1][1],l=Math.hypot(dx,dy)||1;return[x,y,dx/l,dy/l]}
// power: a plant at the edge, substations around the city, lines between them
const PLANT=[1650,-820];
const SUBS=[[-120,-120],[560,-420],[-620,260],[520,400],[-760,-540],[1050,20],[-80,620],[200,-650],[-1150,-60]];
const LINES=[[PLANT,SUBS[1]],[PLANT,SUBS[5]],[SUBS[1],SUBS[0]],[SUBS[1],SUBS[7]],[SUBS[7],SUBS[4]],[SUBS[0],SUBS[2]],[SUBS[0],SUBS[3]],[SUBS[5],SUBS[3]],[SUBS[3],SUBS[6]],[SUBS[2],SUBS[6]],[SUBS[4],SUBS[8]],[SUBS[8],SUBS[2]],[SUBS[0],SUBS[7]]];
// countryside fields beyond the city
const fields=[];for(let i=0;i<220;i++){const a=R()*TAU,r=1250+R()*1700,x=Math.cos(a)*r,y=Math.sin(a)*r*.8;if(nearRiver(x,y,30))continue;fields.push({x,y,w:80+R()*160,h:60+R()*120,rot:R()*.6-.3,c:['#18241a','#1d2a1a','#232a19','#162019','#20251c'][Math.floor(R()*5)]})}
const trees=[];for(const p of PARKS)for(let i=0;i<40;i++){const lx=(R()-.5)*p.w*.9,ly=(R()-.5)*p.h*.9,c=Math.cos(p.r),s=Math.sin(p.r);trees.push([p.x+lx*c-ly*s,p.y+lx*s+ly*c,3+R()*5])}
const clouds=Array.from({length:14},()=>({x:(R()-.5)*5000,y:(R()-.5)*3200,w:300+R()*500,h:90+R()*140,sp:6+R()*8}));
let plane={x:-3000,y:-900};
function pathL(c,P){c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))}

function draw(Q){const c=Q.ctx,t=Q.t,S=Q.S;
  Q.layer(1);
  for(const f of fields){c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.fillStyle=f.c;c.fillRect(-f.w/2,-f.h/2,f.w,f.h);c.restore()}
  // district glow: street lights show through the gaps between blocks
  for(const d of DIST){const g=c.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r*1.05);g.addColorStop(0,d.tall?'rgba(255,190,110,.16)':'rgba(255,190,110,.1)');g.addColorStop(.85,'rgba(255,180,100,.05)');g.addColorStop(1,'rgba(255,180,100,0)');c.fillStyle=g;c.beginPath();c.arc(d.x,d.y,d.r*1.05,0,TAU);c.fill()}
  // river with moving glints
  pathL(c,RIV);c.lineCap='round';c.lineJoin='round';c.strokeStyle='#0d1a2e';c.lineWidth=RW*2+16;c.stroke();c.strokeStyle='#17345a';c.lineWidth=RW*2;c.stroke();
  c.setLineDash([30,140]);c.lineDashOffset=-t*40;c.strokeStyle='rgba(150,200,255,.35)';c.lineWidth=4;
  for(const o of[-22,0,22]){c.save();c.translate(0,o);pathL(c,RIV);c.stroke();c.restore()}c.setLineDash([]);
  // parks
  for(const p of PARKS){c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle='#1f3a24';c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.restore()}
  c.fillStyle='#2e5a33';for(const[x,y,r]of trees){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  // blocks and buildings
  const showWin=S>.9;
  for(const b of blocks){const cs=Math.cos(b.rot),sn=Math.sin(b.rot);c.setTransform(Q.DPR*S*cs,Q.DPR*S*sn,-Q.DPR*S*sn,Q.DPR*S*cs,Q.DPR*((b.x-Q.cx)*S+Q.W/2),Q.DPR*((b.y-Q.cy)*S+Q.H/2));
    const gs=b.bw/.74;c.fillStyle='rgba(255,186,105,.30)';c.fillRect(-gs/2,-gs/2,gs,gs);
    c.fillStyle='#121725';c.fillRect(-b.bw/2,-b.bw/2,b.bw,b.bw);
    const lit=b.lit*(.75+.25*Math.sin(t*.4+b.ph));
    for(const[ox,oy,w,h,v]of b.parts){c.fillStyle=`rgb(${30+v*20|0},${36+v*20|0},${54+v*24|0})`;c.fillRect(ox-w/2,oy-h/2,w,h)}
    c.fillStyle=`rgba(255,214,140,${.55*lit})`;
    if(showWin){for(const[wx,wy,ph]of b.win){if(Math.sin(t*.25+ph)>-.4)c.fillRect(wx-1.2,wy-1.2,2.4,2.4)}}
    else{c.fillRect(-2,-2,4,4)}}
  Q.layer(1);
  // highways and traffic
  for(const P of HW){pathL(c,P);c.strokeStyle='rgba(255,200,120,.5)';c.lineWidth=9;c.stroke();c.strokeStyle='rgba(26,28,38,.95)';c.lineWidth=5;c.stroke()}
  for(const k of cars){k.s+=k.v*(Q.paused?0:1/60);const[x,y,dx,dy]=onPath(k.h,k.s),o=k.v>0?1.4:-1.4;c.fillStyle=k.v>0?'rgba(255,250,220,.95)':'rgba(255,70,60,.95)';c.fillRect(x-dy*o-1.4,y+dx*o-1.4,2.8,2.8)}
  // power grid with pulses
  for(const[a,b]of LINES){c.strokeStyle='rgba(255,220,90,.22)';c.lineWidth=1.6;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
    const u=((t*.25+a[0]*.001+b[1]*.001)%1+1)%1;c.fillStyle='rgba(255,235,120,.95)';c.beginPath();c.arc(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,4,0,TAU);c.fill()}
  for(const[x,y]of SUBS){c.fillStyle='rgba(255,225,100,.25)';c.beginPath();c.arc(x,y,16,0,TAU);c.fill();c.fillStyle='#ffd96a';c.fillRect(x-5,y-5,10,10)}
  {const[x,y]=PLANT;c.fillStyle='#2a2f3d';c.fillRect(x-50,y-35,100,70);c.fillStyle='#ffd96a';c.fillRect(x-36,y-20,22,22);c.fillRect(x+6,y-20,22,22);
   for(let i=0;i<6;i++){const p=((t*.12+i/6)%1);c.fillStyle=`rgba(200,205,220,${.25*(1-p)})`;c.beginPath();c.arc(x+30+p*120,y-40-p*90,14+p*40,0,TAU);c.fill()}}
  // towers: roofs drawn on a nearer layer so they lift off the map as you move
  for(const tw of towers){Q.layer(1);c.fillStyle='rgba(0,0,0,.4)';c.save();c.translate(tw.x+10,tw.y+14);c.rotate(tw.rot);c.fillRect(-tw.w/2,-tw.h/2,tw.w,tw.h);c.restore();
    Q.layer(1+tw.ht);c.save();c.translate(tw.x,tw.y);c.rotate(tw.rot);c.fillStyle='#3b4664';c.fillRect(-tw.w/2,-tw.h/2,tw.w,tw.h);c.strokeStyle='rgba(255,214,140,.5)';c.lineWidth=1;c.strokeRect(-tw.w/2+2,-tw.h/2+2,tw.w-4,tw.h-4);
    const bl=Math.sin(t*3+tw.ph)>.6;if(bl){c.fillStyle='#ff4040';c.beginPath();c.arc(0,0,2.5,0,TAU);c.fill()}c.restore()}
  // clouds and a passing plane, high above
  Q.layer(1.5);for(const k of clouds){const x=((k.x+t*k.sp+3000)%6000)-3000;const g=c.createRadialGradient(x,k.y,0,x,k.y,k.w);g.addColorStop(0,'rgba(170,180,210,.13)');g.addColorStop(1,'rgba(170,180,210,0)');c.fillStyle=g;c.save();c.translate(x,k.y);c.scale(1,k.h/k.w);c.translate(-x,-k.y);c.beginPath();c.arc(x,k.y,k.w,0,TAU);c.fill();c.restore()}
  Q.layer(1.8);const px=((t*70)%7000)-3500,py=-900+px*.3;c.fillStyle=Math.sin(t*6)>0?'#ff5050':'rgba(255,80,80,.2)';c.beginPath();c.arc(px,py,4,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px+8,py+2,2,0,TAU);c.fill();
}
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));return Math.hypot(px-ax-vx*k,py-ay-vy*k)}
function hit(x,y,Q){const tol=8/Q.S;
  for(const[a,b]of LINES)if(segDist(x,y,...a,...b)<tol)return{k:'grid',ring:()=>[x,y,40]};
  for(const s of[...SUBS,PLANT])if(Math.hypot(x-s[0],y-s[1])<Math.max(22,tol))return{k:'grid',ring:()=>[s[0],s[1],34]};
  for(const P of HW)for(let i=1;i<P.length;i++)if(segDist(x,y,...P[i-1],...P[i])<Math.max(7,tol))return{k:'streets',ring:()=>[x,y,40]};
  if(Math.abs(y-riverY(x))<RW+6)return{k:'river',ring:()=>[x,riverY(x),70]};
  for(const p of PARKS)if(inRect(x,y,p))return{k:'park',ring:()=>[p.x,p.y,Math.max(p.w,p.h)*.65]};
  for(const d of DIST)if(Math.hypot(x-d.x,y-d.y)<d.r)return{k:'hood',ring:()=>[x,y,70]};
  return null}

Z.register('city',{start:{x:-40,y:-20,z:.5},world:{rx:1800,ry:1400},zmin:.3,zmax:4,draw,hit,
  // the whole city is one speck on the globe; the meadow where the person stands is a spot in the central park
  extent:1700,up:()=>[0,0,1500],down:()=>[PARKS[0].x,PARKS[0].y,6]});
})();
