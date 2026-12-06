// Cell level (10^-5 m), ported from the 2D demo.
(function(){
const INFO={
nucleus:['Nucleus','About 6 micrometres across','The control room. It holds the DNA and copies genes into messages called mRNA, which leave through pores in its double wall.','Each nucleus packs about 2 metres of DNA into a space roughly a tenth the width of a human hair.'],
er:['Rough endoplasmic reticulum','Folded sheets wrapped around the nucleus','A maze of membrane studded with ribosomes. New proteins are threaded inside, folded and checked before they are shipped.','In a liver cell, the ER makes up about half of all the membrane in the cell. The rough part alone is about a third.'],
ribo:['Ribosomes','About 25 nanometres wide','Molecular machines that read an mRNA message and link amino acids, one by one, into a protein.','A single cell can hold around 10 million ribosomes, each adding a few amino acids to its protein every second.'],
golgi:['Golgi apparatus','A stack of flattened sacs','The post office. It takes proteins from the ER, adds sugar tags and address labels, and ships them out in small bubbles.','Camillo Golgi saw it in 1898, but many scientists thought it was a staining mistake until electron microscopes proved it real in the 1950s.'],
mito:['Mitochondrion','1 to 2 micrometres long','A power plant. It burns sugar with oxygen to make ATP, the small molecule that powers nearly everything the cell does.','Mitochondria carry their own DNA. They descend from free-living bacteria that moved into our ancestors’ cells well over a billion years ago.'],
lyso:['Lysosome','0.1 to 1 micrometre across','A recycling centre full of enzymes that break down worn-out parts, food and invading bacteria.','Inside, a lysosome is hundreds of times more acidic than the rest of the cell, which keeps its enzymes from harming anything outside.'],
micro:['Microtubule','25 nanometres wide','Hollow protein rails that give the cell its shape and act as tracks for moving cargo around.','The whole rail network is always growing and collapsing, so the cell rebuilds its tracks many times every hour.'],
cargo:['Vesicle on a kinesin motor','Vesicle about 100 nanometres across','A bubble of cargo carried along a microtubule by kinesin, a motor protein with two legs.','Kinesin really walks. It takes 8-nanometre steps, up to about 100 a second, burning one molecule of ATP for each step.'],
centro:['Centrosome','About 1 micrometre','The hub where microtubules begin. Its two centrioles sit at right angles and help pull chromosomes apart when the cell divides.','Each centriole is a ring of nine triplet microtubules, the same nine-fold pattern found at the base of a sperm cell’s tail.'],
membrane:['Cell membrane','About 5 nanometres thick','A double layer of fatty molecules wrapping the whole cell, with protein gates that decide what gets in and out.','If this cell were the size of a house, its membrane would be about as thick as a coin.'],
cyto:['Cytoplasm','Fills the whole cell','The crowded gel between everything else. Up to a third of it is packed with proteins and other large molecules.','Nothing here sits still. A protein can wander across the entire cell in seconds, pushed only by random collisions with water.']
};
LEVELS.find(l=>l.id==='cell').items=INFO;
let ctx,t=0,paused=false,S=1,DPR=1,W=1,H=1;
let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const TAU=Math.PI*2;
const M={rx:1150,ry:780};
const memR=(a,t)=>1+.018*Math.sin(5*a+t*.5)+.012*Math.sin(9*a-t*.7);
const memPt=(a,t,k)=>{const r=memR(a,t)*k;return[Math.cos(a)*M.rx*r,Math.sin(a)*M.ry*r]};
const inCell=(x,y,k)=>(x/M.rx)**2+(y/M.ry)**2<k*k;
const N={x:-300,y:-30,r:270};
const ER={a0:-1.75,a1:1.35,bands:[N.r+58,N.r+104,N.r+150]};
const GC={x:730,y:220},GR=[236,260,284,308,332],GA=.42;
const C={x:180,y:-430};
const mitos=[[-760,260,.6,150],[-640,-450,-.4,130],[150,430,.2,160],[700,-180,1.2,140],[380,-560,-.1,120],[-80,620,-.3,110],[880,320,.9,120]].map(([x,y,a,L])=>({x,y,a,L,w:54,ph:R()*TAU}));
const lysos=[[-40,-560,40],[620,540,34],[-880,-90,30],[300,40,28],[-420,500,26]].map(([x,y,r])=>({x,y,r,ph:R()*TAU}));
const chrom=[];for(let i=0;i<20;i++){let a=R()*TAU,d=R()*N.r*.7,x=Math.cos(a)*d,y=Math.sin(a)*d;const p=[[x,y]];for(let j=0;j<14;j++){a+=(R()-.5)*1.6;x+=Math.cos(a)*16;y+=Math.sin(a)*16;if(x*x+y*y>(N.r*.85)**2){a+=Math.PI;}p.push([x,y])}chrom.push(p)}
const pores=Array.from({length:32},(_,i)=>i/32*TAU+R()*.08);
const tubes=[];
for(let i=0;i<18;i++){const a=i/18*TAU+R()*.2,c=Math.cos(a),s=Math.sin(a),k=.94*.94;
const A=c*c/M.rx**2+s*s/M.ry**2,B=2*(C.x*c/M.rx**2+C.y*s/M.ry**2),Cc=C.x**2/M.rx**2+C.y**2/M.ry**2-k;
const L=(-B+Math.sqrt(B*B-4*A*Cc))/(2*A),ex=C.x+c*L,ey=C.y+s*L,bend=(R()-.5)*L*.25;
tubes.push([[C.x,C.y],[(C.x+ex)/2-s*bend,(C.y+ey)/2+c*bend],[ex,ey]])}
const qb=(P,t)=>{const u=1-t;return[u*u*P[0][0]+2*u*t*P[1][0]+t*t*P[2][0],u*u*P[0][1]+2*u*t*P[1][1]+t*t*P[2][1]]};
const cargos=[1,3,5,8,10,12,15].map((ti,i)=>({ti,p:R(),v:(.035+R()*.03)*(i%2?1:-1)}));
const poly=[];while(poly.length<16){const x=(R()-.5)*2000,y=(R()-.5)*1300;if(inCell(x,y,.86)&&Math.hypot(x-N.x,y-N.y)>N.r+190&&Math.hypot(x-GC.x+40,y-GC.y)>200)poly.push({x,y,n:5+Math.floor(R()*4),ph:R()*TAU})}
const mol=[];while(mol.length<460){const x=(R()-.5)*2300,y=(R()-.5)*1560;if(inCell(x,y,.95))mol.push([x,y])}
const back=Array.from({length:34},()=>({x:(R()-.5)*3400,y:(R()-.5)*2400,r:60+R()*140,h:R()}));
const front=Array.from({length:28},()=>({x:(R()-.5)*2600,y:(R()-.5)*1800,r:6+R()*16,ph:R()*TAU}));
const chans=Array.from({length:12},(_,i)=>({a:i/12*TAU+R()*.3,ph:R()*TAU}));
const parts=[];// {x,y,vx,vy,life,max,k}
const spawn=(x,y,vx,vy,max,k)=>{if(parts.length<500)parts.push({x,y,vx,vy,life:0,max,k})};
function membranePath(k){ctx.beginPath();for(let i=0;i<=180;i++){const[x,y]=memPt(i/180*TAU,t,k);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}
function capsule(L,w){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-L/2,-w/2,L,w,w/2);else ctx.rect(-L/2,-w/2,L,w)}
function draw(Q){ctx=Q.ctx;t=Q.t;paused=Q.paused;S=Q.S;DPR=Q.DPR;W=Q.W;H=Q.H;const layer=Q.layer;
ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#030d13';ctx.fillRect(0,0,W,H);
// distant layer
layer(.5);for(const b of back){const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);g.addColorStop(0,b.h>.5?'rgba(70,150,160,.10)':'rgba(120,90,180,.08)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill()}
layer(1);
// cytoplasm
membranePath(1);const cg=ctx.createRadialGradient(0,0,100,0,0,1200);cg.addColorStop(0,'#17505f');cg.addColorStop(1,'#0c3341');ctx.fillStyle=cg;ctx.fill();
ctx.fillStyle='rgba(170,240,228,.28)';for(const m of mol){if(!paused){m[0]+=(Math.random()-.5)*2.4;m[1]+=(Math.random()-.5)*2.4}ctx.fillRect(m[0],m[1],3,3)}
// microtubules
ctx.lineCap='round';
tubes.forEach((P,i)=>{ctx.beginPath();ctx.moveTo(...P[0]);ctx.quadraticCurveTo(...P[1],...P[2]);ctx.strokeStyle='rgba(130,225,235,.35)';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='rgba(200,250,255,.35)';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.lineDashOffset=-t*20*(i%2?1:-1);ctx.stroke();ctx.setLineDash([])});
// ER
ER.bands.forEach((rr,k)=>{const pts=[];for(let a=ER.a0;a<=ER.a1;a+=.02){const r=rr+9*Math.sin(a*9+k*2+t*.6);pts.push([N.x+Math.cos(a)*r,N.y+Math.sin(a)*r,a,r])}
ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle='#d9a63c';ctx.lineWidth=26;ctx.stroke();ctx.strokeStyle='#f6d68a';ctx.lineWidth=11;ctx.stroke();
for(let j=0;j<pts.length;j+=2){const p=pts[j];for(const sgn of[1,-1]){const r=p[3]+sgn*15,s=3.2+1.4*Math.sin(t*4+j+k*3+sgn);ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(N.x+Math.cos(p[2])*r,N.y+Math.sin(p[2])*r,s,0,TAU);ctx.fill()}}
});
// nucleus
ctx.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=N.r*(1+.012*Math.sin(6*a+t*.8));const x=N.x+Math.cos(a)*r,y=N.y+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();
const ng=ctx.createRadialGradient(N.x-60,N.y-70,20,N.x,N.y,N.r);ng.addColorStop(0,'#8a78e6');ng.addColorStop(1,'#43339a');ctx.fillStyle=ng;ctx.fill();ctx.strokeStyle='#c4b8ff';ctx.lineWidth=7;ctx.stroke();
ctx.beginPath();ctx.arc(N.x,N.y,N.r-13,0,TAU);ctx.strokeStyle='rgba(196,184,255,.55)';ctx.lineWidth=3;ctx.stroke();
ctx.strokeStyle='rgba(225,215,255,.4)';ctx.lineWidth=4;ctx.lineJoin='round';
chrom.forEach((p,i)=>{ctx.beginPath();p.forEach(([x,y],j)=>{const w=2.5*Math.sin(t*1.2+i+j*.7);j?ctx.lineTo(N.x+x+w,N.y+y-w):ctx.moveTo(N.x+x,N.y+y)});ctx.stroke()});
ctx.beginPath();ctx.arc(N.x+50,N.y+40,66,0,TAU);ctx.fillStyle='#2c206f';ctx.fill();
for(let i=0;i<14;i++){const a=i*2.4+t*.2,d=18+i*3;ctx.fillStyle='rgba(180,165,255,.6)';ctx.beginPath();ctx.arc(N.x+50+Math.cos(a)*d,N.y+40+Math.sin(a)*d,4,0,TAU);ctx.fill()}
pores.forEach(a=>{const x=N.x+Math.cos(a)*(N.r-6),y=N.y+Math.sin(a)*(N.r-6);ctx.beginPath();ctx.arc(x,y,7,0,TAU);ctx.fillStyle='#1d1550';ctx.fill();ctx.strokeStyle='#e6deff';ctx.lineWidth=2;ctx.stroke()});
// golgi
GR.forEach((r,i)=>{ctx.beginPath();ctx.arc(GC.x,GC.y,r,Math.PI-GA+i*.02,Math.PI+GA-i*.02);ctx.strokeStyle='#e46d9f';ctx.lineWidth=18;ctx.stroke();ctx.strokeStyle='#ffc2dc';ctx.lineWidth=7;ctx.stroke()});
// mitochondria
mitos.forEach(m=>{ctx.save();ctx.translate(m.x+6*Math.sin(t*.4+m.ph),m.y+5*Math.cos(t*.3+m.ph));ctx.rotate(m.a+.06*Math.sin(t*.3+m.ph));
capsule(m.L,m.w);const g=ctx.createLinearGradient(0,-m.w/2,0,m.w/2);g.addColorStop(0,'#ff9b74');g.addColorStop(1,'#d8493a');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ffd3c0';ctx.lineWidth=3;ctx.stroke();
capsule(m.L-12,m.w-12);ctx.strokeStyle='rgba(255,220,205,.55)';ctx.lineWidth=2;ctx.stroke();
const n=Math.round(m.L/22);ctx.strokeStyle='#ffe2d6';ctx.lineWidth=3.5;
for(let i=1;i<n;i++){const x=-m.L/2+i*m.L/n,top=i%2,len=(m.w/2-6)*(.55+.25*Math.sin(t*2+i+m.ph));ctx.beginPath();ctx.moveTo(x,top?-m.w/2+6:m.w/2-6);ctx.lineTo(x,top?-m.w/2+6+len:m.w/2-6-len);ctx.stroke()}
ctx.restore();
if(!paused&&Math.random()<.12){const a=R()*TAU;spawn(m.x+Math.cos(a)*m.L*.4,m.y+Math.sin(a)*m.w*.6,Math.cos(a)*20,Math.sin(a)*20,2.2,'atp')}});
// lysosomes
lysos.forEach(l=>{const g=ctx.createRadialGradient(l.x-l.r*.3,l.y-l.r*.3,2,l.x,l.y,l.r);g.addColorStop(0,'#ffc66b');g.addColorStop(1,'#b8650f');ctx.fillStyle=g;ctx.beginPath();ctx.arc(l.x,l.y,l.r,0,TAU);ctx.fill();ctx.strokeStyle='#ffe0a6';ctx.lineWidth=2.5;ctx.stroke();
for(let i=0;i<6;i++){const a=i/6*TAU+t*.9+l.ph;ctx.fillStyle='rgba(90,40,0,.6)';ctx.beginPath();ctx.arc(l.x+Math.cos(a)*l.r*.5,l.y+Math.sin(a)*l.r*.5,3,0,TAU);ctx.fill()}});
// polysomes
poly.forEach(p=>{for(let i=0;i<p.n;i++){const a=i*.9+p.ph+t*.3,d=10+i*4;ctx.fillStyle='#fff0cf';ctx.beginPath();ctx.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,4.5,0,TAU);ctx.fill()}});
// centrosome
{const g=ctx.createRadialGradient(C.x,C.y,0,C.x,C.y,60);g.addColorStop(0,'rgba(180,255,250,.35)');g.addColorStop(1,'rgba(180,255,250,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(C.x,C.y,60,0,TAU);ctx.fill();
ctx.fillStyle='#d8fffb';ctx.save();ctx.translate(C.x,C.y);ctx.rotate(t*.1);ctx.fillRect(-22,-7,44,14);ctx.fillRect(-7,4,14,40);ctx.restore()}
// cargo
cargos.forEach(c=>{if(!paused){c.p+=c.v*.016;if(c.p>1||c.p<0){c.v*=-1;c.p=Math.max(0,Math.min(1,c.p))}}
const P=tubes[c.ti],[x,y]=qb(P,c.p),[x2,y2]=qb(P,Math.min(1,c.p+.01)),a=Math.atan2(y2-y,x2-x),nx=-Math.sin(a),ny=Math.cos(a),step=Math.sin(t*14+c.ti)*5;
c.x=x+nx*26;c.y=y+ny*26;
ctx.strokeStyle='#bff5e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(x+nx*6,y+ny*6);ctx.lineTo(x+Math.cos(a)*step,y+Math.sin(a)*step);ctx.moveTo(x+nx*6,y+ny*6);ctx.lineTo(x-Math.cos(a)*step,y-Math.sin(a)*step);ctx.stroke();
ctx.beginPath();ctx.arc(c.x,c.y,15,0,TAU);ctx.fillStyle='#6fd6bd';ctx.fill();ctx.strokeStyle='#d7fff5';ctx.lineWidth=3;ctx.stroke()});
// spawn mRNA and golgi vesicles
if(!paused){if(Math.random()<.05){const a=pores[Math.floor(R()*pores.length)];spawn(N.x+Math.cos(a)*N.r,N.y+Math.sin(a)*N.r,Math.cos(a)*28,Math.sin(a)*28,6,'rna')}
if(Math.random()<.03){const i=Math.floor(R()*5),s=R()<.5?1:-1,a=Math.PI+s*(GA-i*.02);spawn(GC.x+Math.cos(a)*GR[i],GC.y+Math.sin(a)*GR[i],-14+R()*-10,s*18,7,'ves')}}
for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(!paused){p.life+=.016;p.x+=p.vx*.016;p.y+=p.vy*.016}if(p.life>p.max){parts.splice(i,1);continue}
const f=Math.min(1,p.life*3,(p.max-p.life)*2);ctx.globalAlpha=f;
if(p.k==='atp'){ctx.fillStyle='#ffe680';ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,TAU);ctx.fill()}
else if(p.k==='ves'){ctx.fillStyle='#ff9ec4';ctx.beginPath();ctx.arc(p.x,p.y,9,0,TAU);ctx.fill();ctx.strokeStyle='#ffd6e8';ctx.lineWidth=2;ctx.stroke()}
else{const a=Math.atan2(p.vy,p.vx);ctx.strokeStyle='#ffb4d4';ctx.lineWidth=3;ctx.beginPath();for(let j=0;j<8;j++){const d=j*4,w=Math.sin(j*1.3+t*6)*4;const x=p.x-Math.cos(a)*d-Math.sin(a)*w,y=p.y-Math.sin(a)*d+Math.cos(a)*w;j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
ctx.globalAlpha=1}
// membrane bilayer
membranePath(1);ctx.strokeStyle='rgba(95,196,201,.45)';ctx.lineWidth=30;ctx.stroke();
for(const k of[.992,1.008]){membranePath(k);ctx.strokeStyle='rgba(225,255,250,.6)';ctx.lineWidth=2;ctx.setLineDash([2,9]);ctx.lineWidth=7;ctx.stroke();ctx.setLineDash([])}
chans.forEach(c=>{const[x,y]=memPt(c.a,t,1),o=4+3*Math.sin(t*1.5+c.ph);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y/M.ry**2,x/M.rx**2));ctx.fillStyle='#ff8fb9';ctx.fillRect(-20,-o-12,40,12);ctx.fillRect(-20,o,40,12);ctx.restore()});
// near layer, out of focus
layer(1.5);front.forEach(f=>{if(!paused){f.x+=Math.sin(t*.3+f.ph)*.3;f.y+=Math.cos(t*.25+f.ph)*.3}const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,'rgba(200,255,245,.18)');g.addColorStop(1,'rgba(200,255,245,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,TAU);ctx.fill()});
}
function hit(x,y){
for(const c of cargos)if(Math.hypot(x-c.x,y-c.y)<24)return{k:'cargo',ring:()=>[c.x,c.y,34]};
if(Math.hypot(x-C.x,y-C.y)<50)return{k:'centro',ring:()=>[C.x,C.y,60]};
for(const l of lysos)if(Math.hypot(x-l.x,y-l.y)<l.r+6)return{k:'lyso',ring:()=>[l.x,l.y,l.r+16]};
for(const m of mitos){const dx=x-m.x,dy=y-m.y,c=Math.cos(-m.a),s=Math.sin(-m.a),lx=dx*c-dy*s,ly=dx*s+dy*c;if(Math.abs(lx)<m.L/2+6&&Math.abs(ly)<m.w/2+6)return{k:'mito',ring:()=>[m.x,m.y,m.L/2+22]}}
for(const p of poly)if(Math.hypot(x-p.x,y-p.y)<42)return{k:'ribo',ring:()=>[p.x,p.y,50]};
const gd=Math.hypot(x-GC.x,y-GC.y),ga=Math.abs(Math.atan2(y-GC.y,x-GC.x));if(gd>220&&gd<350&&ga>Math.PI-GA-.1)return{k:'golgi',ring:()=>[GC.x-284,GC.y,150]};
const nd=Math.hypot(x-N.x,y-N.y);if(nd<N.r+6)return{k:'nucleus',ring:()=>[N.x,N.y,N.r+24]};
const na=Math.atan2(y-N.y,x-N.x);if(nd<ER.bands[2]+22&&na>ER.a0&&na<ER.a1)return{k:'er',ring:()=>[x,y,70]};
for(const P of tubes)for(let i=0;i<=40;i++){const[a,b]=qb(P,i/40);if(Math.hypot(x-a,y-b)<12)return{k:'micro',ring:()=>[a,b,30]}}
const e=Math.hypot(x/M.rx,y/M.ry),me=memR(Math.atan2(y/M.ry,x/M.rx),t);if(Math.abs(e-me)*M.ry<40)return{k:'membrane',ring:()=>[x,y,60]};
if(e<me)return{k:'cyto',ring:()=>[x,y,40]};
return null}
Z.register('cell',{start:{x:-60,y:20,z:1},world:{rx:M.rx*.85,ry:M.ry*.85},zmin:.6,zmax:3.5,extent:1300,up:()=>[0,0,950],down:()=>[N.x,N.y,10],draw,hit:(x,y,Q)=>{t=Q.t;return hit(x,y)}});
})();
