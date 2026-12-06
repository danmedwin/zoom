// Person level (10^0 m): a standing figure drawn as a lit, see-through anatomical model,
// with no gender, skin tone or hair. Lungs breathe, the heart beats and sends pulses down the arteries,
// sparks run from the brain down the spine. The figure stands in a meadow at dusk with fireflies.
(function(){
const TAU=Math.PI*2;
let sd=77;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const HEAD={x:0,y:-325,rx:56,ry:72};
const TORSO=[[0,-215],[55,-212],[112,-200],[128,-172],[102,-135],[86,-60],[80,-10],[96,30],[88,72],[0,80],[-88,72],[-96,30],[-80,-10],[-86,-60],[-102,-135],[-128,-172],[-112,-200],[-55,-212]];
const LIMBS=[];for(const s of[-1,1]){
  LIMBS.push({k:'arm',pts:[[s*108,-185],[s*138,-30],[s*156,105]],r:[32,26,21]});
  LIMBS.push({k:'leg',pts:[[s*50,45],[s*55,235],[s*58,408]],r:[48,34,25]})}
const HANDS=[[-1],[1]].map(([s])=>({x:s*160,y:146,rx:21,ry:34,s}));
const FEET=[-1,1].map(s=>({x:s*66,y:426,rx:36,ry:15}));
const stars=Array.from({length:160},()=>({x:(R()-.5)*5200,y:-2200+R()*1500,r:.6+R()*1.4,ph:R()*TAU}));
const flies=Array.from({length:22},()=>({x:(R()-.5)*2600,y:-200+R()*600,ph:R()*TAU,sp:.2+R()*.3,d:R()<.4?1.25:.8}));
const grass=Array.from({length:150},()=>({x:(R()-.5)*3600,h:40+R()*90,ph:R()*TAU,c:R()}));
let spare=null;const off=c=>{if(!spare)spare=document.createElement('canvas');if(spare.width!==c.canvas.width||spare.height!==c.canvas.height){spare.width=c.canvas.width;spare.height=c.canvas.height}return spare};
function capsule(c,ax,ay,bx,by,ra,rb){const g=Math.atan2(by-ay,bx-ax);c.moveTo(ax+Math.cos(g-Math.PI/2)*ra,ay+Math.sin(g-Math.PI/2)*ra);c.arc(bx,by,rb,g-Math.PI/2,g+Math.PI/2);c.arc(ax,ay,ra,g+Math.PI/2,g+Math.PI*1.5)}
function bodyPath(c){c.beginPath();
  c.moveTo(HEAD.x+HEAD.rx,HEAD.y);c.ellipse(HEAD.x,HEAD.y,HEAD.rx,HEAD.ry,0,0,TAU);
  capsule(c,0,-262,0,-205,27,30);
  c.moveTo(...TORSO[0]);TORSO.forEach(p=>c.lineTo(...p));c.closePath();
  for(const L of LIMBS)for(let j=0;j<2;j++)capsule(c,...L.pts[j],...L.pts[j+1],L.r[j],L.r[j+1]);
  for(const h of[...HANDS,...FEET]){c.moveTo(h.x+h.rx,h.y);c.ellipse(h.x,h.y,h.rx,h.ry,0,0,TAU)}}
function heartBeat(t){const p=(t%0.9)/0.9;return Math.exp(-Math.pow(p/.07,2))+.6*Math.exp(-Math.pow((p-.22)/.06,2))}
function breath(t){return .5+.5*Math.sin(t*TAU/4.6)}
const SPINE=[[0,-245],[0,-150],[-4,-40],[0,30]];
const NERVES=[[[0,-300],...SPINE,[-50,55],[-55,235],[-58,405]],[[0,-300],[0,-245],[0,-200],[108,-185],[138,-30],[156,105]],[[0,-300],...SPINE,[50,55],[55,235],[58,405]],[[0,-300],[0,-245],[0,-200],[-108,-185],[-138,-30],[-156,105]]];
const ARTS=[[[12,-95],[10,-170],[0,-235],[0,-270]],[[12,-95],[0,-30],[0,40],[-50,60],[-55,235],[-58,400]],[[12,-95],[0,-30],[0,40],[50,60],[55,235],[58,400]],[[12,-95],[60,-180],[108,-185],[138,-30],[156,125]],[[12,-95],[-60,-180],[-108,-185],[-138,-30],[-156,125]]];
function ptOn(P,u){let tot=0;const L=[];for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);L.push(l);tot+=l}
  let d=u*tot;for(let i=0;i<L.length;i++){if(d<=L[i]){const k=d/L[i];return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}d-=L[i]}return P[P.length-1]}
function line(c,P){c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))}
function lung(c,s,b){c.save();c.translate(s*52,-118);c.scale(1+b*.08,1+b*.1);c.beginPath();
  c.moveTo(s*-8,-92);c.bezierCurveTo(s*40,-96,s*60,-20,s*56,60);c.bezierCurveTo(s*52,92,s*0,96,s*-26,78);c.bezierCurveTo(s*-34,40,s*-28,-20,s*-8,-92);c.restore()}
function heart(c,k){c.save();c.translate(16,-92);c.rotate(-.35);c.scale(1+k*.13,1+k*.13);c.beginPath();
  c.moveTo(0,26);c.bezierCurveTo(-34,4,-30,-26,-12,-26);c.bezierCurveTo(-4,-26,0,-18,0,-12);c.bezierCurveTo(0,-18,4,-26,12,-26);c.bezierCurveTo(30,-26,34,4,0,26);c.restore()}

function draw(Q){const c=Q.ctx,t=Q.t,b=breath(t),hb=heartBeat(t);
  // sky, stars, hills
  Q.layer(.25);const sk=c.createLinearGradient(0,-2600,0,600);sk.addColorStop(0,'#070b16');sk.addColorStop(.7,'#1a2a3a');sk.addColorStop(1,'#3a4a3a');c.fillStyle='#070b16';c.fillRect(-9000,-12000,18000,9400);c.fillStyle=sk;c.fillRect(-9000,-2600,18000,3400);
  for(const s of stars){c.globalAlpha=.3+.4*Math.sin(t*1.3+s.ph);c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r*2.4,s.r*2.4)}c.globalAlpha=1;
  Q.layer(.5);c.fillStyle='#16241a';c.beginPath();c.moveTo(-3600,900);for(let x=-3600;x<=3600;x+=200)c.lineTo(x,380+Math.sin(x/700)*90+Math.sin(x/260)*30);c.lineTo(3600,900);c.fill();
  Q.layer(.8);for(const f of flies)if(f.d<1){const x=f.x+Math.sin(t*f.sp+f.ph)*120,y=f.y+Math.cos(t*f.sp*1.3+f.ph)*60,a=Math.max(0,Math.sin(t*1.7+f.ph));c.fillStyle=`rgba(220,255,140,${a*.35})`;c.beginPath();c.arc(x,y,10,0,TAU);c.fill();c.fillStyle=`rgba(240,255,190,${a})`;c.beginPath();c.arc(x,y,3,0,TAU);c.fill()}
  Q.layer(1);
  const gg=c.createLinearGradient(0,400,0,1100);gg.addColorStop(0,'#24361f');gg.addColorStop(1,'#0e160c');c.fillStyle=gg;c.fillRect(-4000,420,8000,1600);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(26,436,170,24,0,0,TAU);c.fill();
  // body, drawn whole on a spare canvas so the seams between parts do not show
  const oc=off(c),o=oc.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,oc.width,oc.height);o.setTransform(c.getTransform());
  o.strokeStyle='rgba(170,235,255,1)';o.lineWidth=5/Math.min(1.5,Q.S);o.lineJoin='round';bodyPath(o);o.stroke();
  const g=o.createRadialGradient(-40,-180,40,0,0,620);g.addColorStop(0,'#4f7f93');g.addColorStop(1,'#243e4c');o.fillStyle=g;bodyPath(o);o.fill();
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.6;c.drawImage(oc,0,0);c.restore();
  c.save();bodyPath(c);c.clip();
  // skeleton
  c.strokeStyle='rgba(245,240,225,.42)';c.fillStyle='rgba(245,240,225,.3)';c.lineCap='round';
  c.lineWidth=5;c.beginPath();c.ellipse(0,-327,47,59,0,0,TAU);c.stroke();c.beginPath();c.moveTo(-30,-298);c.quadraticCurveTo(0,-262,30,-298);c.stroke();
  for(let y=-250;y<30;y+=16){c.beginPath();c.roundRect?c.roundRect(-9,y,18,11,3):c.rect(-9,y,18,11);c.fill()}
  c.lineWidth=5;for(let i=0;i<8;i++){const y=-190+i*19,w=72-Math.abs(i-3)*5;for(const s of[-1,1]){c.beginPath();c.moveTo(0,y);c.bezierCurveTo(s*w*.8,y-14,s*w*1.1,y+8,s*w*.85,y+28+i*2);c.stroke()}}
  c.lineWidth=7;c.beginPath();c.moveTo(-105,-196);c.lineTo(-12,-206);c.moveTo(105,-196);c.lineTo(12,-206);c.stroke();
  c.beginPath();c.moveTo(-88,5);c.bezierCurveTo(-84,62,-30,72,0,58);c.bezierCurveTo(30,72,84,62,88,5);c.bezierCurveTo(56,34,-56,34,-88,5);c.fill();
  for(const L of LIMBS){c.lineWidth=L.k==='leg'?14:10;const[a,m,e]=L.pts,k=.06;c.beginPath();c.moveTo(a[0]+(m[0]-a[0])*k,a[1]+(m[1]-a[1])*k);c.lineTo(m[0]-(m[0]-a[0])*k,m[1]-(m[1]-a[1])*k);c.stroke();
    c.lineWidth=L.k==='leg'?11:6;for(const o2 of[-6,6]){c.beginPath();c.moveTo(m[0]+o2+(e[0]-m[0])*k,m[1]+(e[1]-m[1])*k);c.lineTo(e[0]+o2-(e[0]-m[0])*k,e[1]-(e[1]-m[1])*k);c.stroke()}}
  // lungs breathing
  for(const s of[-1,1]){lung(c,s,b);c.fillStyle=`rgba(255,150,165,${.28+b*.12})`;c.fill();c.strokeStyle='rgba(255,190,200,.5)';c.lineWidth=2;c.stroke()}
  c.strokeStyle='rgba(255,190,200,.45)';c.lineWidth=6;line(c,[[0,-245],[0,-190],[-22,-170]]);c.stroke();line(c,[[0,-190],[22,-170]]);c.stroke();
  // arteries with pulses timed to the heartbeat
  c.lineWidth=4;for(const P of ARTS){line(c,P);c.strokeStyle='rgba(230,60,70,.55)';c.stroke()}
  const pu=(t%0.9)/0.9;for(const P of ARTS){for(const ofs of[0,.5]){const u=(pu+ofs)%1,[x,y]=ptOn(P,u);c.fillStyle=`rgba(255,120,120,${1-u*.6})`;c.beginPath();c.arc(x,y,6,0,TAU);c.fill()}}
  heart(c,hb);const hg=c.createRadialGradient(10,-100,2,16,-92,40);hg.addColorStop(0,'#ff8a8a');hg.addColorStop(1,'#c0202c');c.fillStyle=hg;c.fill();
  c.fillStyle=`rgba(255,80,90,${hb*.25})`;c.beginPath();c.arc(16,-92,60,0,TAU);c.fill();
  // brain with flickering activity
  c.fillStyle='rgba(225,170,235,.42)';c.beginPath();c.ellipse(0,-342,41,36,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,220,255,.35)';c.lineWidth=2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-40+i*14,-368+(i%2)*6);c.bezierCurveTo(-30+i*14,-350,-46+i*14,-330,-34+i*14,-306);c.stroke()}
  for(let i=0;i<14;i++){const ph=Math.floor(t*6+i*3.7),x=Math.sin(ph*12.9898+i)*36,y=-338+Math.cos(ph*78.233+i)*30,a=Math.max(0,Math.sin(t*9+i*2.1));c.fillStyle=`rgba(200,240,255,${a})`;c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill()}
  // nerve signals from the brain down the spine and out to the limbs
  for(const[i,P]of NERVES.entries()){const u=((t*.55+i*.27)%1);line(c,P);c.strokeStyle='rgba(150,230,255,.16)';c.lineWidth=3;c.stroke();const[x,y]=ptOn(P,u);c.fillStyle='rgba(170,240,255,.95)';c.beginPath();c.arc(x,y,5,0,TAU);c.fill();c.fillStyle='rgba(170,240,255,.25)';c.beginPath();c.arc(x,y,13,0,TAU);c.fill()}
  c.restore();
  // foreground grass and fireflies
  Q.layer(1.25);c.lineCap='round';for(const gr of grass){const sw=Math.sin(t*.9+gr.ph+gr.x/400)*14;c.strokeStyle=`rgba(${40+gr.c*30},${70+gr.c*40},${36},.9)`;c.lineWidth=5;c.beginPath();c.moveTo(gr.x,560);c.quadraticCurveTo(gr.x+sw*.5,560-gr.h*.5,gr.x+sw,560-gr.h);c.stroke()}
  for(const f of flies)if(f.d>1){const x=f.x+Math.sin(t*f.sp+f.ph)*140,y=f.y+Math.cos(t*f.sp*1.3+f.ph)*70,a=Math.max(0,Math.sin(t*1.5+f.ph));c.fillStyle=`rgba(220,255,140,${a*.35})`;c.beginPath();c.arc(x,y,14,0,TAU);c.fill();c.fillStyle=`rgba(240,255,190,${a})`;c.beginPath();c.arc(x,y,4,0,TAU);c.fill()}
}
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,k=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));return Math.hypot(px-ax-vx*k,py-ay-vy*k)}
function hit(x,y,Q){
  const c=Q.ctx;c.save();c.setTransform(1,0,0,1,0,0);bodyPath(c);const inside=c.isPointInPath(x,y);c.restore();
  if(!inside)return null;
  if(Math.hypot((x-0)/50,(y+338)/44)<1)return{k:'brain',ring:()=>[0,-338,70]};
  if(Math.hypot(x-16,y+92)<38)return{k:'heart',ring:()=>[16,-92,50]};
  if(Math.abs(Math.abs(x)-52)<44&&y>-215&&y<-30)return{k:'lungs',ring:()=>[Math.sign(x)*52,-118,100]};
  if(Math.abs(x)<14&&y>-250&&y<30)return{k:'skeleton',ring:()=>[x,y,40]};
  for(const L of LIMBS)for(let j=0;j<2;j++)if(segDist(x,y,...L.pts[j],...L.pts[j+1])<9)return{k:'skeleton',ring:()=>[x,y,40]};
  return{k:'skin',ring:()=>[x,y,46]}}

Z.register('person',{start:{x:-160,y:20,z:.95},world:{rx:900,ry:600},zmin:.5,zmax:4,draw,hit,
  extent:700,up:()=>[0,0,560],down:()=>[-160,146,34]});// in: the figure's hand, at the size it is drawn here
})();
