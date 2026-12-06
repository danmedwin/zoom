// Neighbouring stars level (10^16 m): the Sun's nearest neighbours at their true distances,
// the Oort Cloud, and a flash of sunlight crossing the light-years one year per second.
(function(){
const TAU=Math.PI*2,LY=80;// world units per light-year
let sd=1616;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
// Two cards the content list does not have yet (the Sun itself, and the unnamed neighbours). Move to content.js when convenient.
const lvl=(window.LEVELS||[]).find(l=>l.id==='stars');
if(lvl){lvl.items.sun=lvl.items.sun||['The Sun','You are here','Our own star. At this scale all of its planets fit inside a dot far too small to draw.'];
  lvl.items.star=lvl.items.star||['Neighbouring star','A sun in its own right','One of the Sun’s nearest neighbours. Most of them are red dwarfs: small, cool stars too faint to see without a telescope.']}
const RED=[255,132,92],ORG=[255,178,104],YEL=[255,232,170],WHT=[214,228,255];
// name, distance (light-years), direction around the Sun (right ascension, hours; a few nudged apart for legibility; the whole sky is turned 1.1 h to clear the title), colour, radius, card key, kind, companion
const ST=[['Proxima Centauri',4.24,14.05,RED,5,'proxima','Red dwarf'],['Alpha Centauri',4.37,14.75,YEL,10,'alpha','Two Sun-like stars',{col:ORG,r:8,a:13,per:80}],
 ['Barnard’s Star',5.96,17.96,RED,6,'star','Red dwarf'],['Wolf 359',7.86,10.6,RED,5,'star','Red dwarf'],['Lalande 21185',8.31,11.6,RED,6.5,'star','Red dwarf'],
 ['Sirius',8.6,6.75,WHT,14,'sirius','White star with a white dwarf companion',{col:[235,240,255],r:3.5,a:22,per:50}],
 ['Luyten 726-8',8.73,1.65,RED,5,'star','Two red dwarfs',{col:RED,r:4.5,a:9,per:26.5}],['Ross 154',9.7,18.83,RED,5.5,'star','Red dwarf'],['Ross 248',10.3,23.75,RED,5,'star','Red dwarf'],
 ['Epsilon Eridani',10.47,3.55,ORG,8.5,'star','Orange star'],['Lacaille 9352',10.72,22.9,RED,6.5,'star','Red dwarf'],['Ross 128',11.0,12.5,RED,5.5,'star','Red dwarf'],
 ['Procyon',11.46,7.65,[255,244,214],12,'star','Yellow-white star with a white dwarf companion',{col:[235,240,255],r:3,a:18,per:41}],
 ['61 Cygni',11.4,21.1,ORG,7.5,'star','Two orange stars',{col:ORG,r:6.5,a:12,per:680}],['Tau Ceti',11.9,1.9,YEL,8.5,'star','Sun-like star']]
 .map(([n,d,ra,col,r,k,kind,co])=>{const a=(ra-1.1)/24*TAU;return{n,d,col,r,k,kind,co,x:Math.cos(a)*d*LY,y:-Math.sin(a)*d*LY,ph:R()*TAU,flare:0}});
const far=Array.from({length:420},()=>({u:R(),v:R(),r:.5+R()*R()*1.9,ph:R()*TAU,c:R()<.2?'#ffd9b8':R()<.5?'#cfe0ff':'#fff'}));
const near=Array.from({length:90},()=>({u:R(),v:R(),r:.8+R()*1.6,ph:R()*TAU}));
const oort=Array.from({length:620},()=>{const d=(.12+Math.pow(R(),.75)*1.2)*LY;return{d,a:R()*TAU,s:.5+R()*1.1,w:(R()<.5?-1:1)*(.004+R()*.01)}});
const RING_A=-4.05/24*TAU;// direction along which the distance rings are labelled (an empty stretch of sky)
let last=0,tm=0,pulse=0;
// tiled, slowly drifting far sky that fills the screen at any zoom
function sky(Q,pts,depth,fn){const T=Math.max(Q.W,Q.H)+200,s=Q.S/Q.k,ox=-Q.cam.x*s*depth,oy=-Q.cam.y*s*depth;Q.screen();
  for(const p of pts)fn(p,((p.u*T+ox)%T+T)%T-100,((p.v*T+oy)%T+T)%T-100)}
function star(c,x,y,r,col,tw,boost){
  const R1=r*(5.5+boost*4),g=c.createRadialGradient(x,y,0,x,y,R1);g.addColorStop(0,rgba(col,.9));g.addColorStop(.16,rgba(col,.34+boost*.3));g.addColorStop(.45,rgba(col,.08+boost*.1));g.addColorStop(1,rgba(col,0));
  c.fillStyle=g;c.beginPath();c.arc(x,y,R1,0,TAU);c.fill();
  const L=r*(3.4+tw*.9+boost*3);c.strokeStyle=rgba(col,.55);c.lineWidth=Math.max(.6,r*.14);c.lineCap='round';c.beginPath();c.moveTo(x-L,y);c.lineTo(x+L,y);c.moveTo(x,y-L);c.lineTo(x,y+L);c.stroke();
  const k=c.createRadialGradient(x-r*.25,y-r*.25,0,x,y,r);k.addColorStop(0,'#fff');k.addColorStop(.6,rgba(col,1));k.addColorStop(1,rgba(col,.85));c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;
  // the far galaxy: a soft band of unresolved starlight, then two layers of distant stars
  Q.screen();c.save();c.translate(Q.W/2,Q.H/2);c.rotate(-.48);const bw=Math.max(Q.W,Q.H),bh=Math.min(Q.W,Q.H)*.34;
  const bg=c.createLinearGradient(0,-bh,0,bh);bg.addColorStop(0,'rgba(90,96,190,0)');bg.addColorStop(.42,'rgba(104,104,196,.13)');bg.addColorStop(.5,'rgba(150,130,200,.17)');bg.addColorStop(.58,'rgba(104,104,196,.13)');bg.addColorStop(1,'rgba(90,96,190,0)');
  c.fillStyle=bg;c.fillRect(-bw,-bh,bw*2,bh*2);c.restore();
  sky(Q,far,.04,(s,x,y)=>{c.globalAlpha=.3+.3*Math.sin(t*1.3+s.ph);c.fillStyle=s.c;c.fillRect(x,y,s.r,s.r)});
  sky(Q,near,.1,(s,x,y)=>{c.globalAlpha=.45+.35*Math.sin(t*1.7+s.ph);c.fillStyle='#fff';c.beginPath();c.arc(x,y,s.r,0,TAU);c.fill()});c.globalAlpha=1;
  Q.layer(1);const px=1/Q.S;
  // distance rings, one every two light-years
  for(let i=1;i<=6;i++){c.beginPath();c.arc(0,0,i*2*LY,0,TAU);c.strokeStyle='rgba(170,200,255,.16)';c.lineWidth=1.2*px;c.setLineDash([2*px,7*px]);c.stroke()}c.setLineDash([]);
  // a flash of sunlight travelling outward at the speed of light: one light-year every second
  pulse=tm%15;const pr=pulse*LY,pa=pulse<12?Math.min(1,pulse*2):Math.max(0,1-(pulse-12)/1.2);
  if(pa>0){const g=c.createRadialGradient(0,0,Math.max(0,pr-46),0,0,pr+6);g.addColorStop(0,'rgba(255,207,92,0)');g.addColorStop(.88,`rgba(255,214,120,${.2*pa})`);g.addColorStop(.95,`rgba(255,236,180,${.5*pa})`);g.addColorStop(1,'rgba(255,207,92,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,0,pr+6,0,TAU);c.fill()}
  // Oort Cloud: a faint shell of icy bodies around the Sun
  const og=c.createRadialGradient(0,0,8,0,0,1.4*LY);og.addColorStop(0,'rgba(150,200,255,.2)');og.addColorStop(.6,'rgba(130,180,255,.09)');og.addColorStop(1,'rgba(130,180,255,0)');c.fillStyle=og;c.beginPath();c.arc(0,0,1.4*LY,0,TAU);c.fill();
  c.fillStyle='#cfe6ff';for(const o of oort){o.a+=dt*o.w;c.globalAlpha=.25+.5*(1-o.d/(1.35*LY));c.fillRect(Math.cos(o.a)*o.d,Math.sin(o.a)*o.d,o.s,o.s)}c.globalAlpha=1;
  // the Sun: a star like the others at rest; as the view closes in it resolves into the solar system level's own Sun
  {let m=Q.art.sun?Math.max(0,Math.min(1,Math.log(Q.k)/Math.log(2.4))):0;m=m*m*(3-2*m);
   if(m<1){c.globalAlpha=1-m;star(c,0,0,7,[255,226,150],Math.sin(t*2),pulse<.6?(1-pulse/.6)*.5:0)}
   if(m>0){c.save();c.globalAlpha=m;const k=7/Q.art.SUN_R;c.scale(k,k);Q.art.sun(c,t);c.restore()}c.globalAlpha=1}
  // the neighbours; each flares for a moment as the sunlight reaches it
  for(const s of ST){const gap=Math.abs(pr-s.d*LY);s.flare=pa>0&&gap<34?(1-gap/34)*pa:0;const tw=Math.sin(t*2.2+s.ph);
    if(s.co){const a=tm*TAU/s.co.per+s.ph,m=s.co.r/(s.r+s.co.r),ax=Math.cos(a)*s.co.a,ay=Math.sin(a)*s.co.a*.8;
      c.beginPath();c.ellipse(s.x,s.y,s.co.a*(1-m),s.co.a*(1-m)*.8,0,0,TAU);c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=px;c.stroke();
      star(c,s.x-ax*m,s.y-ay*m,s.r,s.col,tw,s.flare*.5);star(c,s.x+ax*(1-m),s.y+ay*(1-m),s.co.r,s.co.col,-tw,s.flare*.5)}
    else star(c,s.x,s.y,s.r,s.col,tw,s.flare*.5)}
  if(Q.k!==1)return;
  // small names in screen space
  Q.screen();c.textBaseline='alphabetic';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6;
  for(let i=1;i<=6;i++){const[x,y]=Q.toScreen(Math.cos(RING_A)*i*2*LY,Math.sin(RING_A)*i*2*LY);c.font='400 11px Sora,system-ui,sans-serif';c.textAlign='center';c.fillStyle='rgba(170,200,255,.6)';c.fillText(i*2+' light-years',x,y-5)}
  for(const s of ST){const[x,y]=Q.toScreen(s.x,s.y),o=(s.r+(s.co?s.co.a:0))*Q.S+9,left=s.x<-150;c.textAlign=left?'right':'left';
    c.font='400 13px Sora,system-ui,sans-serif';c.fillStyle='rgba(255,255,255,.78)';c.fillText(s.n,x+(left?-o:o),y+1);
    c.font='400 11px Sora,system-ui,sans-serif';c.fillStyle='rgba(190,205,230,.6)';c.fillText(s.d.toFixed(s.d<10?1:0).replace(/\.0$/,'')+' ly',x+(left?-o:o),y+15)}
  const[sx,sy]=Q.toScreen(0,0);c.textAlign='center';c.font='600 13px Sora,system-ui,sans-serif';c.fillStyle='#ffcf5c';c.fillText('The Sun',sx,sy+26+7*Q.S);
  if(pa>0&&pulse>.8){const a=.78,[lx,ly]=Q.toScreen(Math.cos(a)*pr,Math.sin(a)*pr),yr=Math.floor(pulse);c.textAlign='left';c.font='400 12px Sora,system-ui,sans-serif';c.fillStyle=`rgba(255,220,140,${.9*pa})`;
    c.fillText('sunlight, '+yr+(yr===1?' year':' years')+' out',lx+8,ly-6)}
  c.shadowBlur=0;
}
function hit(x,y,Q){const d=Math.hypot(x,y),tol=14/Q.S;
  if(d<Math.max(16,tol))return{k:'sun',ring:()=>[0,0,26]};
  for(const s of ST){const rr=s.r+(s.co?s.co.a:0);if(Math.hypot(x-s.x,y-s.y)<Math.max(rr+10,tol))return{k:s.k,name:s.k==='star'?s.n:undefined,size:s.k==='star'?s.d+' light-years away · '+s.kind:undefined,ring:()=>[s.x,s.y,rr+18]}}
  if(d<1.4*LY)return{k:'oort',ring:()=>[0,0,1.45*LY]};
  const n=Math.round(d/(2*LY));if(n>=1&&n<=6&&Math.abs(d-n*2*LY)<Math.max(8,tol*.5))return{k:'ly',ring:()=>[x,y,34]};
  if(pulse<12.6&&Math.abs(d-pulse*LY)<Math.max(14,tol))return{k:'ly',ring:()=>[x,y,34]};
  return null}
Z.register('stars',{start:{x:-200,y:0,z:.44},world:{rx:1000,ry:1000},zmin:.34,zmax:5,note:'Distances from the Sun are true. The stars are drawn far larger than life.',draw,hit,
  extent:1050,up:()=>[0,0,960],down:()=>[0,0,7]});// in: the Sun's disc, the same size as the star drawn here
})();
