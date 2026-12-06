// DNA level (10^-9 m): a double helix turning in water. One end winds onto a histone spool,
// a gene glows along part of it, and RNA polymerase travels along the gene unzipping it and spinning out mRNA.
(function(){
const TAU=Math.PI*2;
let sd=1953;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const AX=-.32,ca=Math.cos(AX),sa=Math.sin(AX);// helix axis direction
const RAD=290,TURN=1020,BP=TURN/10.5,GROOVE=.78*Math.PI;// radius, one turn, one base pair, minor-groove offset
const HIST=1600,S0=-3800,S1=1560;// histone centre and helix span along the axis
const GENE=[-1050,650];
const BASES='ATGCGTACCTAGGCTTAACGGATCCATGCAATTGGCCTAGCTAACGTTAGCCATGGCATCGATCGGATTACAGCATGCTAGCTAGG';
const COL={A:'#5fd38a',T:'#ff6b6b',G:'#ffd166',C:'#5aa8ff'};
const PAIR={A:'T',T:'A',G:'C',C:'G'};
const water=Array.from({length:110},()=>({x:(R()-.5)*5200,y:(R()-.5)*3600,a:R()*TAU,ph:R()*TAU,d:R()<.22?1.3:.65}));
const pos=(s,d)=>[s*ca-d*sa,s*sa+d*ca];// axis coordinate s and sideways offset d -> world
const toAxis=(x,y)=>[x*ca+y*sa,-x*sa+y*ca];
let spin=0,pol=GENE[0],last=0,mrna=[];
function strand(s,off){const th=s/TURN*TAU+spin+off;return{d:Math.sin(th)*RAD,z:Math.cos(th)}}
// polymerase opens a bubble: the two strands pull apart near it
function bubble(s){const k=Math.max(0,1-Math.abs(s-pol)/260);return k*k*(3-2*k)}
function draw(Q){const c=Q.ctx,t=Q.t,dt=Math.max(0,Math.min(.05,t-last));last=t;spin+=dt*.55;
  pol+=dt*70;if(pol>GENE[1]){pol=GENE[0];mrna=[]}
  // water molecules jostling, behind
  for(const dd of[.65]){Q.layer(dd);for(const w of water)if(w.d===dd)mol(c,w,t)}
  Q.layer(1);
  // the gene: a soft glow along part of the helix
  {const[a0,b0]=pos(GENE[0],0),[a1,b1]=pos(GENE[1],0);c.lineCap='round';c.strokeStyle='rgba(255,220,120,.07)';c.lineWidth=RAD*2+260;c.beginPath();c.moveTo(a0,b0);c.lineTo(a1,b1);c.stroke();
   c.strokeStyle='rgba(255,220,120,.06)';c.lineWidth=RAD*2+120;c.stroke()}
  // build both backbones
  const step=24,A=[],B=[];for(let s=S0;s<=S1;s+=step){const o=bubble(s),a=strand(s,0),b=strand(s,GROOVE);A.push({s,d:a.d*(1+o*.55),z:a.z});B.push({s,d:b.d*(1+o*.55),z:b.z})}
  const seg=(P,front,col)=>{for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i];if((p.z+q.z>0)!==front)continue;const z=(p.z+q.z)/2,[x0,y0]=pos(p.s,p.d),[x1,y1]=pos(q.s,q.d);
    c.strokeStyle=front?`rgba(${col},${.75+z*.25})`:`rgba(${col},${.35+(z+1)*.15})`;c.lineWidth=34+z*12;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}};
  c.lineCap='round';
  seg(A,false,'120,150,230');seg(B,false,'150,120,220');
  // base pairs: rungs between the strands, coloured by base (open inside the bubble)
  for(let s=Math.ceil(S0/BP)*BP,i=0;s<=S1;s+=BP,i++){const ch=BASES[((i%BASES.length)+BASES.length)%BASES.length],o=bubble(s),a=strand(s,0),b=strand(s,GROOVE);
    const da=a.d*(1+o*.55),db=b.d*(1+o*.55),z=(a.z+b.z)/2,mid=(da+db)/2,gap=o*60;
    const[xa,ya]=pos(s,da),[xm1,ym1]=pos(s,mid-(db>da?gap:-gap)),[xm2,ym2]=pos(s,mid+(db>da?gap:-gap)),[xb,yb]=pos(s,db);
    c.globalAlpha=.55+z*.3;c.lineWidth=16;c.strokeStyle=COL[ch];c.beginPath();c.moveTo(xa,ya);c.lineTo(xm1,ym1);c.stroke();c.strokeStyle=COL[PAIR[ch]];c.beginPath();c.moveTo(xm2,ym2);c.lineTo(xb,yb);c.stroke()}
  c.globalAlpha=1;
  seg(A,true,'150,185,255');seg(B,true,'185,150,255');
  // phosphate beads on the front strand
  c.fillStyle='rgba(255,255,255,.55)';for(const P of[A,B])for(let i=0;i<P.length;i+=4){const p=P[i];if(p.z<.2)continue;const[x,y]=pos(p.s,p.d);c.beginPath();c.arc(x,y,6+p.z*4,0,TAU);c.fill()}
  // histone spool with DNA wrapped around it
  {const[hx,hy]=pos(HIST,0);c.save();c.translate(hx,hy);c.rotate(AX);
   c.strokeStyle='rgba(140,170,240,.55)';c.lineWidth=30;for(let k=-1;k<=1;k++){c.beginPath();c.ellipse(k*90,0,120,420,0,-Math.PI*.5,Math.PI*.5);c.stroke()}
   const cols=['#e7a6c8','#c9a6e7','#a6c8e7','#a6e7c3'];for(let i=0;i<8;i++){const a=i/8*TAU+t*.1,r=180;c.fillStyle=cols[i%4];c.globalAlpha=.85;c.beginPath();c.arc(Math.cos(a)*r*.6,Math.sin(a)*r,150,0,TAU);c.fill()}
   c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(-60,-120,90,60,-.5,0,TAU);c.fill();
   c.strokeStyle='rgba(170,200,255,.85)';c.lineWidth=30;for(let k=-1;k<=1;k++){c.beginPath();c.ellipse(k*90,0,120,420,0,Math.PI*.5,Math.PI*1.5);c.stroke()}
   c.restore()}
  // mRNA: a single strand peeling off behind the polymerase
  {const[px,py]=pos(pol,0);if(!mrna.length||Math.hypot(mrna[mrna.length-1][0]-pol,0)>20)mrna.push([pol,0]);
   c.lineWidth=14;c.strokeStyle='rgba(255,150,90,.85)';c.beginPath();const n=mrna.length;
   for(let i=0;i<n;i++){const age=(n-1-i),s=mrna[i][0],d=-RAD-140-age*5+Math.sin(age*.35+t*2)*40,[x,y]=pos(s,d);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
   for(let i=0;i<n;i+=3){const age=n-1-i,s=mrna[i][0],d=-RAD-140-age*5+Math.sin(age*.35+t*2)*40,[x,y]=pos(s,d);c.fillStyle=COL['AUGC'[i%4]==='U'?'T':'AUGC'[i%4]];c.beginPath();c.arc(x,y,8,0,TAU);c.fill()}
   // the enzyme itself
   const wob=Math.sin(t*3)*12;c.save();c.translate(px,py);c.rotate(AX);
   const g=c.createRadialGradient(-80,-120,40,0,0,420);g.addColorStop(0,'rgba(190,150,255,.75)');g.addColorStop(1,'rgba(110,70,200,.55)');c.fillStyle=g;
   c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=360+Math.sin(a*5+t)*22+Math.sin(a*3-t*.7)*18+wob;i?c.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r):c.moveTo(Math.cos(a)*r*.9,Math.sin(a)*r)}c.closePath();c.fill();
   c.strokeStyle='rgba(230,210,255,.5)';c.lineWidth=5;c.stroke();
   c.fillStyle='rgba(255,255,255,.15)';for(let i=0;i<9;i++){const a=i*2.4,r=120+(i*53)%160;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,40+(i%3)*14,0,TAU);c.fill()}
   c.restore()}
  // nearer water
  Q.layer(1.3);for(const w of water)if(w.d===1.3)mol(c,w,t);
}
function mol(c,w,t){const x=w.x+Math.sin(t*.8+w.ph)*30,y=w.y+Math.cos(t*.7+w.ph)*30,a=w.a+Math.sin(t*1.5+w.ph)*.4;
  c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=w.d>1?.4:.22;c.fillStyle='#ff6b6b';c.beginPath();c.arc(0,0,34,0,TAU);c.fill();
  c.fillStyle='#e8f0ff';c.beginPath();c.arc(30,22,20,0,TAU);c.fill();c.beginPath();c.arc(-30,22,20,0,TAU);c.fill();c.restore();c.globalAlpha=1}
function hit(x,y,Q){
  const[px,py]=pos(pol,0);if(Math.hypot(x-px,y-py)<380)return{k:'pol',ring:()=>{const p=pos(pol,0);return[p[0],p[1],420]}};
  const[hx,hy]=pos(HIST,0);if(Math.hypot(x-hx,y-hy)<440)return{k:'histone',ring:()=>[hx,hy,480]};
  const[s,d]=toAxis(x,y);if(s<S0||s>S1)return null;
  if(Math.abs(d)<RAD*.8){const k=Math.round(s/BP)*BP;return{k:'pair',ring:()=>{const a=strand(k,0),b=strand(k,GROOVE),[mx,my]=pos(k,(a.d+b.d)/2);return[mx,my,Math.abs(a.d-b.d)/2+40]}}}
  if(Math.abs(d)<RAD+40)return{k:'helix',ring:()=>[x,y,120]};
  if(s>GENE[0]&&s<GENE[1]&&Math.abs(d)<RAD+150)return{k:'gene',ring:()=>{const[gx,gy]=pos((GENE[0]+GENE[1])/2,0);return[gx,gy,(GENE[1]-GENE[0])/2+60]}};
  return null}
Z.register('dna',{start:{x:-80,y:40,z:.42},world:{rx:2200,ry:1400},zmin:.25,zmax:3,draw,hit,
  extent:1700,up:()=>[-80,40,1200],// this stretch of helix is a speck of chromatin in the nucleus
  down:()=>{const a=strand(-900,0),p=pos(-900,a.d);return[p[0],p[1],14]}});// one atom-sized spot on the backbone
})();
