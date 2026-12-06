// Universe level (10^27 m): the cosmic web of the observable universe, wrapped in the oldest light,
// with matter streaming along its filaments and the same web carrying on, unseen, past the edge.
(function(){
const TAU=Math.PI*2;
let sd=2727;const R=()=>(sd=sd*16807%2147483647)/2147483647,G=()=>(R()+R()+R()+R()-2)*1.732;
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const RW=432,EDGE=474,OUT=720;// radius of the web we can see, of the edge, and of the faint beyond
function blob(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.5,rgba(col,a*.4));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
// knots of the web (superclusters), kept apart so that voids open between them
const nodes=[{x:0,y:0,n:0}];
for(let i=0;i<9000&&nodes.length<230;i++){const r=Math.sqrt(R())*OUT,a=R()*TAU,x=Math.cos(a)*r,y=Math.sin(a)*r;if(nodes.every(n=>Math.hypot(n.x-x,n.y-y)>54))nodes.push({x,y,n:0})}
// filaments join each knot to its nearest neighbours
const edges=[],seen={};
nodes.forEach((a,i)=>{nodes.map((b,j)=>[Math.hypot(a.x-b.x,a.y-b.y),j]).filter(e=>e[1]!==i&&e[0]<150).sort((p,q)=>p[0]-q[0]).slice(0,3).forEach(([len,j])=>{const key=Math.min(i,j)+'_'+Math.max(i,j);if(seen[key])return;seen[key]=1;
  const b=nodes[j],bend=G()*len*.14,mx=(a.x+b.x)/2-(b.y-a.y)/len*bend,my=(a.y+b.y)/2+(b.x-a.x)/len*bend;a.n++;b.n++;edges.push({a,b,mx,my,len})})});
const pt=(e,u)=>{const v=1-u;return[v*v*e.a.x+2*v*u*e.mx+u*u*e.b.x,v*v*e.a.y+2*v*u*e.my+u*u*e.b.y]};
const inner=edges.filter(e=>Math.hypot(e.mx,e.my)<RW-10);
const samples=[];inner.forEach(e=>{for(let i=1;i<10;i++)samples.push(pt(e,i/10))});
const motes=Array.from({length:230},()=>{const e=inner[R()*inner.length|0];return{e,dir:e.b.n>=e.a.n?1:-1,sp:.05+R()*.09,ph:R(),r:.9+R()*1.2}});
const seenNodes=nodes.filter(n=>Math.hypot(n.x,n.y)<RW-14).sort((p,q)=>Math.hypot(p.x,p.y)-Math.hypot(q.x,q.y));
seenNodes.forEach(n=>n.ph=R()*TAU);
// a few real names, placed loosely
[[-150,-70,'Perseus–Pisces Supercluster'],[170,110,'Shapley Supercluster'],[70,-190,'Coma Supercluster'],[-80,200,'Hercules Supercluster'],[-270,70,'Horologium Supercluster']].forEach(([x,y,nm])=>{let b=null,m=1e9;for(const n of seenNodes){const d=Math.hypot(n.x-x,n.y-y);if(d<m&&!n.name&&n!==nodes[0]){m=d;b=n}}if(b)b.name=nm});
let tex=null,cmb=null,last=0,tm=0;
setTimeout(()=>{if(!tex){tex=build();cmb=buildCmb()}},2200);// paint ahead of time so arriving here does not stutter
function build(){const T=1800,s=T/(OUT*2),cv=document.createElement('canvas');cv.width=cv.height=T;const c=cv.getContext('2d');c.setTransform(s,0,0,s,T/2,T/2);c.globalCompositeOperation='lighter';
  for(let i=0;i<7000;i++){c.fillStyle=`rgba(170,170,255,${.05+R()*.1})`;c.fillRect((R()-.5)*OUT*2,(R()-.5)*OUT*2,1,1)}// thin scatter, so the voids are not quite empty
  for(const e of edges){const n=e.len*2.6|0;for(let i=0;i<n;i++){const u=R(),[x,y]=pt(e,u),w=4.2-2*Math.sin(u*Math.PI),z=.7+R()*.9;c.fillStyle=rgba(R()<.5?[150,132,255]:[112,170,255],.2+R()*.5);c.fillRect(x+G()*w,y+G()*w,z,z)}
    for(let i=0;i<e.len/9;i++){const[x,y]=pt(e,R());blob(c,x,y,8+R()*7,[96,84,230],.07)}}
  for(const n of nodes){const k=Math.min(1.5,.55+n.n*.2);blob(c,n.x,n.y,26*k,[255,170,120],.2);blob(c,n.x,n.y,9*k,[255,236,214],.5);
    for(let i=0;i<110*k;i++){const z=.7+R()*1.1;c.fillStyle=rgba(R()<.6?[255,228,190]:[255,255,255],.3+R()*.6);c.fillRect(n.x+G()*8*k,n.y+G()*8*k,z,z)}}
  // beyond the edge the universe carries on, but its light has not reached us: fade it almost to black
  c.globalCompositeOperation='source-over';const sh=c.createRadialGradient(0,0,RW,0,0,OUT);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.05,'rgba(0,0,0,.55)');sh.addColorStop(.15,'rgba(0,0,0,.84)');sh.addColorStop(.7,'rgba(0,0,0,.95)');sh.addColorStop(1,'#000');
  c.fillStyle=sh;c.beginPath();c.rect(-OUT,-OUT,OUT*2,OUT*2);c.arc(0,0,RW,0,TAU,true);c.fill();
  return cv}
// the cosmic microwave background: a mottled shell of hot and cold spots
function buildCmb(){const T=1100,s=T/1000,cv=document.createElement('canvas');cv.width=cv.height=T;const c=cv.getContext('2d');c.setTransform(s,0,0,s,T/2,T/2);
  const cols=[[255,150,60],[236,84,50],[255,206,110],[70,140,255],[40,84,200]];
  for(let i=0;i<3400;i++){const r=RW+2+R()*(EDGE-RW-2),a=R()*TAU;blob(c,Math.cos(a)*r,Math.sin(a)*r,2.5+R()*5.5,cols[R()*cols.length|0],.5)}
  c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(0,0,RW,0,0,EDGE);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,'#000');g.addColorStop(.8,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-500,-500,1000,1000);
  return cv}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;tm+=dt;if(!tex){tex=build();cmb=buildCmb()}
  Q.layer(1);const px=1/Q.S;
  c.drawImage(tex,-OUT,-OUT,OUT*2,OUT*2);
  c.globalCompositeOperation='lighter';
  // superclusters breathe; matter streams along the filaments toward the richest knots
  for(const n of seenNodes){const p=.5+.5*Math.sin(t*.7+n.ph);blob(c,n.x,n.y,14+6*p,[255,214,170],.12+.16*p)}
  for(const m of motes){let u=(tm*m.sp+m.ph)%1;const al=Math.sin(u*Math.PI);if(m.dir<0)u=1-u;const[x,y]=pt(m.e,u);c.fillStyle=`rgba(220,230,255,${al})`;c.beginPath();c.arc(x,y,m.r,0,TAU);c.fill();blob(c,x,y,m.r*4,[150,170,255],.3*al)}
  c.globalCompositeOperation='source-over';
  // the oldest light, two shells drifting against each other so the mottling shimmers
  c.save();c.rotate(t*.012);c.globalAlpha=.9;c.drawImage(cmb,-500,-500,1000,1000);c.rotate(-t*.03+2);c.globalCompositeOperation='lighter';c.globalAlpha=.4+.15*Math.sin(t*.8);c.drawImage(cmb,-500,-500,1000,1000);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.beginPath();c.arc(0,0,EDGE+2,0,TAU);c.strokeStyle='rgba(255,207,92,.55)';c.lineWidth=1.3*px;c.setLineDash([1.5*px,6*px]);c.lineDashOffset=-t*3*px;c.stroke();c.setLineDash([]);
  // home
  const pu=(t*.6)%1;c.strokeStyle=`rgba(255,207,92,${1-pu})`;c.lineWidth=1.6*px;c.beginPath();c.arc(0,0,4+pu*14,0,TAU);c.stroke();c.fillStyle='#ffcf5c';c.beginPath();c.arc(0,0,Math.max(2,3*px),0,TAU);c.fill();
  if(Q.k!==1)return;
  Q.screen();c.textBaseline='alphabetic';c.textAlign='left';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6;const[sx,sy]=Q.toScreen(0,0);
  c.font='600 13px Sora,system-ui,sans-serif';c.fillStyle='#ffcf5c';c.fillText('You are here',sx+12,sy-8);
  c.font='400 11px Sora,system-ui,sans-serif';c.fillStyle='rgba(215,222,255,.62)';
  for(const n of seenNodes)if(n.name){const[x,y]=Q.toScreen(n.x,n.y);c.fillText(n.name.replace(' Supercluster',''),x+9,y+4)}
  const[ex,ey]=Q.toScreen(EDGE+2,0);c.fillStyle='rgba(255,220,150,.8)';c.fillText('the edge of what we can see',ex+12,ey+4);c.shadowBlur=0;
}
function hit(x,y,Q){const d=Math.hypot(x,y),tol=14/Q.S;
  if(d<Math.max(12,tol))return{k:'super',name:'Laniakea Supercluster',size:'You are here',ring:()=>[0,0,24]};
  if(d>EDGE-8&&d<EDGE+30)return{k:'edge',ring:()=>[0,0,EDGE+2]};
  if(d>=RW)return d<EDGE?{k:'cmb',ring:()=>[x,y,34]}:null;
  for(const n of seenNodes)if(Math.hypot(x-n.x,y-n.y)<Math.max(15,tol))return{k:'super',name:n.name||'Supercluster',size:n.name?'One of our neighbours':'One knot in the web',ring:()=>[n.x,n.y,24]};
  let m=1e9;for(const s of samples){const q=Math.hypot(x-s[0],y-s[1]);if(q<m)m=q}
  if(m<Math.max(13,tol))return{k:'web',ring:()=>[x,y,38]};
  return{k:'void',ring:()=>[x,y,Math.max(26,Math.min(80,m-6))]}}
Z.register('universe',{start:{x:-110,y:0,z:.82},world:{rx:560,ry:560},zmin:.55,zmax:6,note:'We sit at the centre only of what we can see. The universe carries on past the edge.',draw,hit,down:()=>[0,0,5]});
})();
