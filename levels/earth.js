// Earth level (10^7 m): a turning planet with day and night, weather, city lights and the Moon.
(function(){
const TAU=Math.PI*2,RE=300,D=Math.PI/180;
let sd=21;const R=()=>(sd=sd*16807%2147483647)/2147483647;
// stylised continents: unions of circles in latitude/longitude (degrees, radius in degrees)
const blobs=[[5,20,20],[-18,25,15],[12,0,12],[50,15,12],[55,40,14],[50,90,26],[30,100,17],[62,120,18],[22,78,9],[12,104,7],[-25,134,13],[45,-100,20],[60,-112,17],[32,-92,11],[16,-90,6],[-8,-60,17],[-32,-66,10],[72,-40,9],[-3,115,6],[40,138,5]]
 .map(([la,lo,r])=>({la:la*D,lo:lo*D,r:r*D}));
const angd=(a1,o1,a2,o2)=>Math.acos(Math.max(-1,Math.min(1,Math.sin(a1)*Math.sin(a2)+Math.cos(a1)*Math.cos(a2)*Math.cos(o1-o2))));
const isLand=(la,lo)=>blobs.some(b=>angd(la,lo,b.la,b.lo)<b.r*.95);
function circlePts(la,lo,r,n,noise){const p=[];for(let i=0;i<n;i++){const b=i/n*TAU,rr=r*(1+noise*(Math.sin(i*1.7+la*9)*.5+Math.sin(i*3.1+lo*5)*.5)),
  la2=Math.asin(Math.sin(la)*Math.cos(rr)+Math.cos(la)*Math.sin(rr)*Math.cos(b)),lo2=lo+Math.atan2(Math.sin(b)*Math.sin(rr)*Math.cos(la),Math.cos(rr)-Math.sin(la)*Math.sin(la2));p.push([la2,lo2])}return p}
blobs.forEach(b=>b.pts=circlePts(b.la,b.lo,b.r,40,.12));
const capPts=(sg,r)=>Array.from({length:72},(_,i)=>{const lo=i/72*TAU;return[sg*(Math.PI/2-r*(1+.1*Math.sin(lo*5)+.06*Math.sin(lo*11))),lo]});
const caps=[capPts(1,18*D),capPts(-1,22*D)];
const lights=[];while(lights.length<520){const la=Math.asin(R()*2-1)*.85,lo=R()*TAU;if(isLand(la,lo))lights.push([la,lo,R()])}
const clouds=Array.from({length:70},()=>({la:Math.asin(R()*1.7-.85),lo:R()*TAU,s:10+R()*26,w:1.5+R()*1.5}));
const storms=[[15*D,-60*D],[-15*D,80*D],[20*D,140*D]].map(([la,lo])=>({la,lo,s:34}));
const stars=Array.from({length:320},()=>({x:(R()-.5)*4000,y:(R()-.5)*3000,r:.6+R()*1.6,ph:R()*TAU}));
let rot=0,crot=0,moonA=2.2,mx=0,my=0;
const TI=18*D,cT=Math.cos(TI),sT=Math.sin(TI);// tilt the north pole toward the viewer
const proj=(la,lo,r)=>{const l=lo+r,c=Math.cos(la),y0=Math.sin(la),z0=c*Math.cos(l);return[RE*c*Math.sin(l),-RE*(y0*cT-z0*sT),z0*cT+y0*sT]};
function poly(ctx,pts,r){ctx.beginPath();let any=false;pts.forEach(([la,lo],i)=>{let[x,y,z]=proj(la,lo,r);if(z>0)any=true;else{const m=Math.hypot(x,y)||1;x=x/m*RE;y=y/m*RE}i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();return any}
let last=0;
// The Earth and Moon as one drawing, centred on the origin with Earth radius RE. The solar system level draws this same
// picture, scaled down, as its Earth, so zooming between the two shows one planet. The night side points along
// art.sunDir (the direction away from the Sun), which the solar system level sets from where Earth is on its orbit.
function tick(t){const dt=Math.max(0,Math.min(.05,t-last));last=t;rot+=dt*.12;crot+=dt*.145;moonA+=dt*.03}
function system(c,t,px,A){tick(t);const lx=Math.cos(A.sunDir||0),ly=Math.sin(A.sunDir||0);
  // moon orbit and moon (behind or in front of Earth)
  const MO=820;mx=Math.cos(moonA)*MO;my=Math.sin(moonA)*MO*.28;const front=Math.sin(moonA)>0;
  c.beginPath();c.ellipse(0,0,MO,MO*.28,0,0,TAU);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1.5*px;c.setLineDash([6*px,8*px]);c.stroke();c.setLineDash([]);
  const moon=()=>{const g=c.createRadialGradient(mx-30,my-20,5,mx,my,80);g.addColorStop(0,'#f2f0ea');g.addColorStop(1,'#8d8a84');c.fillStyle=g;c.beginPath();c.arc(mx,my,78,0,TAU);c.fill();
    c.fillStyle='rgba(90,88,84,.45)';[[-20,-25,14],[25,10,18],[-30,25,10],[10,-40,8],[35,-20,7]].forEach(([a,b,r])=>{c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()});
    const sh=c.createLinearGradient(mx-78*lx,my-78*ly,mx+78*lx,my+78*ly);sh.addColorStop(.45,'rgba(0,0,10,0)');sh.addColorStop(.8,'rgba(0,0,10,.8)');c.fillStyle=sh;c.beginPath();c.arc(mx,my,79,0,TAU);c.fill()};
  if(!front)moon();
  // atmosphere glow
  const ag=c.createRadialGradient(0,0,RE*.96,0,0,RE*1.14);ag.addColorStop(0,'rgba(110,180,255,.55)');ag.addColorStop(1,'rgba(110,180,255,0)');c.fillStyle=ag;c.beginPath();c.arc(0,0,RE*1.14,0,TAU);c.fill();
  c.save();c.beginPath();c.arc(0,0,RE,0,TAU);c.clip();
  const og=c.createRadialGradient(-90,-100,20,0,0,RE);og.addColorStop(0,'#2f7fd0');og.addColorStop(1,'#0b2c63');c.fillStyle=og;c.fillRect(-RE,-RE,RE*2,RE*2);
  blobs.forEach(b=>{if(poly(c,b.pts,rot)){c.fillStyle=b.la<0&&b.lo>0?'#8a8048':'#4f8a45';c.fill()}});
  // deserts
  [[22,15,9],[25,45,7],[-25,130,7]].forEach(([la,lo,r])=>{if(poly(c,circlePts(la*D,lo*D,r*D,28,.15),rot)){c.fillStyle='rgba(214,180,110,.75)';c.fill()}});
  caps.forEach(p=>{poly(c,p,rot);c.fillStyle='#eef6ff';c.fill()});
  // clouds
  for(const k of clouds){const[x,y,z]=proj(k.la,k.lo,crot);if(z<=0)continue;c.globalAlpha=.55*Math.min(1,z*3);c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,k.s*k.w*Math.max(.25,z),k.s*.55,0,0,TAU);c.fill()}
  c.globalAlpha=1;
  for(const s of storms){const[x,y,z]=proj(s.la,s.lo,crot);if(z<=.1)continue;c.save();c.translate(x,y);c.scale(z,1);c.rotate(-t*.6*Math.sign(s.la));c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;
    for(let a=0;a<3;a++){c.beginPath();for(let i=0;i<30;i++){const ang=a*TAU/3+i*.22,rr=4+i*1.1;i?c.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr):c.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr)}c.stroke()}c.restore()}
  // the city: a small knot of warm light on the land, where the city level lives
  {const[x,y,z]=citySpot();if(z>0){const g=c.createRadialGradient(x,y,0,x,y,16);g.addColorStop(0,'rgba(255,214,130,.85)');g.addColorStop(.4,'rgba(255,190,100,.3)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,16,0,TAU);c.fill();
    c.fillStyle='#fff1c4';for(let i=0;i<7;i++){const a=i*2.4,r=i*.9;c.fillRect(x+Math.cos(a)*r-.8,y+Math.sin(a)*r-.8,1.6,1.6)}}}
  // night side, facing away from the Sun
  const ng=c.createLinearGradient(-RE*lx,-RE*ly,RE*lx,RE*ly);ng.addColorStop(.52,'rgba(2,4,16,0)');ng.addColorStop(.68,'rgba(2,4,16,.82)');ng.addColorStop(1,'rgba(2,4,16,.92)');c.fillStyle=ng;c.fillRect(-RE,-RE,RE*2,RE*2);
  for(const[la,lo,ph]of lights){const[x,y,z]=proj(la,lo,rot),xn=x*lx+y*ly;if(z<=0||xn<RE*.12)continue;c.globalAlpha=Math.min(1,(xn/RE-.12)*4)*(.6+.4*Math.sin(t*3+ph*20));c.fillStyle='#ffd27a';c.fillRect(x-1.5,y-1.5,3,3)}
  c.globalAlpha=1;c.restore();
  c.beginPath();c.arc(0,0,RE,0,TAU);c.strokeStyle='rgba(160,210,255,.5)';c.lineWidth=2;c.stroke();
  if(front)moon();
}
Z.art.earth=system;Z.art.EARTH_R=RE;
// The city is a real place on the land: a spot that turns with the globe. When it has turned too near the edge
// (and no zoom is under way to notice), the spot moves to whichever stretch of land faces the viewer most squarely.
let spot=null;
function citySpot(){if(spot){const p=proj(spot.la,spot.lo,rot);if(p[2]>.45)return p}
  let best=null,bz=-2;for(const b of blobs){if(Math.abs(b.la)>60*D||!isLand(b.la,b.lo))continue;const z=proj(b.la,b.lo,rot)[2];if(z>bz){bz=z;best=b}}
  spot={la:best.la,lo:best.lo};return proj(spot.la,spot.lo,rot)}

function draw(Q){const c=Q.ctx,t=Q.t;
  // stars
  Q.layer(.25);for(const s of stars){c.globalAlpha=.4+.4*Math.sin(t*1.5+s.ph);c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r*3,s.r*3)}c.globalAlpha=1;
  Q.layer(1);system(c,t,1/Q.S,Q.art);
}
function hit(x,y,Q){
  if(Math.hypot(x-mx,y-my)<90)return{k:'moon',ring:()=>[mx,my,100]};
  const d=Math.hypot(x,y);if(d>RE&&d<RE*1.12)return{k:'air',ring:()=>[x,y,40]};
  if(d>RE)return null;
  const xp=x/RE,yp=-y/RE,zp=Math.sqrt(Math.max(0,1-xp*xp-yp*yp)),y0=yp*cT+zp*sT,z0=zp*cT-yp*sT,la=Math.asin(Math.max(-1,Math.min(1,y0))),lo=Math.atan2(xp,z0);
  for(const k of clouds){const[cx,cy,z]=proj(k.la,k.lo,crot);if(z>0&&Math.hypot(x-cx,y-cy)<k.s*1.2)return{k:'cloud',ring:()=>[x,y,46]}}
  if(Math.abs(la)>70*D)return{k:'ice',ring:()=>[x,y,50]};
  if(isLand(la,lo-rot))return{k:'land',ring:()=>[x,y,50]};
  return{k:'ocean',ring:()=>[x,y,50]}}
Z.register('earth',{start:{x:120,y:0,z:.85},world:{rx:700,ry:450},zmin:.45,zmax:3,note:'The Moon is shown much closer than it really is.',draw,hit,
  extent:1050,up:()=>[0,0,RE],down:()=>{const p=citySpot();return[p[0],p[1],7]}});// out: the planet itself. in: the city, a speck on the day side
})();
