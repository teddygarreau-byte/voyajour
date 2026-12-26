// Carte dessinée dans un canvas à partir des tracés OpenStreetMap du dossier cartes/.
const FONDS={};
const fond=id=>FONDS[id]??=fetch(`cartes/${id}.json`).then(r=>r.ok?r.json():null).then(j=>{if(j)for(const k of['eau','vert','r1','r2','r3','riv'])j[k]=new Path2D(j[k]);return j}).catch(()=>null);
const merc=(p,z)=>{const n=2**z,r=p[0]*Math.PI/180;return[(p[1]+180)/360*n,(1-Math.asinh(Math.tan(r))/Math.PI)/2*n]};
const unmerc=(x,y,z)=>{const n=2**z;return[Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,x/n*360-180]};
const LIT=new Path2D('M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20');
class Carte{
 constructor(cv,o={}){this.cv=cv;this.o=o;this.pts=[];this.g=null;this.k=1;this.x=0;this.y=0;this.hos=[];this.prog=1;this.ptr=new Map();this.probe=cv.parentElement.appendChild(Object.assign(document.createElement('i'),{hidden:true}));
  const ro=new ResizeObserver(()=>{this.size();this.fit()});ro.observe(cv);
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!o.full)return;cv.setPointerCapture(e.pointerId);this.ptr.set(e.pointerId,[e.offsetX,e.offsetY]);this.mv=0});
  cv.addEventListener('pointermove',e=>{const a=this.ptr.get(e.pointerId);if(!a)return;const b=[e.offsetX,e.offsetY];if(this.ptr.size===2){const q=[...this.ptr.entries()].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(a[0]-q[0],a[1]-q[1])||1,d1=Math.hypot(b[0]-q[0],b[1]-q[1])||1;this.zoom(d1/d0,(b[0]+q[0])/2,(b[1]+q[1])/2);this.mv=9}else{this.x+=b[0]-a[0];this.y+=b[1]-a[1];this.mv+=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);this.draw()}this.ptr.set(e.pointerId,b)});
  const end=e=>this.ptr.delete(e.pointerId);cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('click',e=>{if(this.mv>6)return;const x=e.offsetX,y=e.offsetY;if(this.pick){const s=this.s(),[u,v]=[(x-this.x)/this.k/s.s+s.ox,(y-this.y)/this.k/s.s+s.oy];const f=this.pick;this.pick=null;return f(unmerc(u,v,s.z))}const h=this.hit(x,y);if(h)o.onPoint?.(h.id)});
  cv.addEventListener('mousemove',e=>{if(this.ptr.size)return;const h=this.hit(e.offsetX,e.offsetY);cv.style.cursor=this.pick?'crosshair':h?'pointer':'';if(h?.id!==this.hl){this.hl=h?.id;this.draw();o.onHover?.(h?.id)}});cv.addEventListener('mouseleave',()=>{if(this.hl){this.hl=null;this.draw();o.onHover?.(null)}});
  cv.addEventListener('wheel',e=>{if(!o.full&&!e.ctrlKey&&!e.metaKey)return;e.preventDefault();this.zoom(Math.exp(-e.deltaY*.003),e.offsetX,e.offsetY)},{passive:false});
  cv.addEventListener('keydown',e=>{const d={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(d&&o.full){this.x+=d[0];this.y+=d[1];this.draw();e.preventDefault()}else if(e.key==='+'||e.key==='=')this.zoom(1.4);else if(e.key==='-')this.zoom(1/1.4)});
  const th=()=>{this.c=null;this.bk='';this.draw()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',th);new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
 hit(x,y){return this.scr?.filter(c=>c.id).find(c=>Math.hypot(c.x-x,c.y-y)<20)}
 s(){return this.g||this.base}
 size(){const d=Math.min(devicePixelRatio||1,2);this.w=this.cv.clientWidth;this.h=this.cv.clientHeight;this.cv.width=this.w*d;this.cv.height=this.h*d;this.d=d;this.bk=''}
 // hos : où on dort, au départ puis au retour. o.star : relie le logement à chaque point. o.anim : trace le parcours.
 async set(id,centre,pts,hos,o={}){const meme=this.id===id&&this.vu;this.id=id;const m=merc(centre,13);this.base={z:13,ox:Math.floor(m[0]),oy:Math.floor(m[1]),s:1024};this.centre=centre;this.pts=pts;this.hos=(hos||[]).filter(Boolean);this.star=o.star;this.libre=o.libre;
  const g=id?await fond(id):null;if(this.id!==id||this.pts!==pts)return;this.g=g;if(this.w!==this.cv.clientWidth||this.h!==this.cv.clientHeight)this.size();this.bk='';this.fit(meme&&o.anim);this.vu=1;
  if(o.anim&&!calm()){this.prog=0;this.t0=performance.now()+(meme?380:120);this.dur=Math.min(1700,500+pts.length*170)}else this.prog=1;this.draw()}
 pr(p){const s=this.s(),m=merc(p,s.z);return[(m[0]-s.ox)*s.s,(m[1]-s.oy)*s.s]}
 fit(anim){if(!this.w||!this.base)return;const A={k:this.k,x:this.x,y:this.y},l=[...this.pts.map(p=>p.p),...this.hos].map(p=>this.pr(p));if(!l.length)l.push(this.pr(this.centre));const X=l.map(p=>p[0]),Y=l.map(p=>p[1]),mn=this.g?.z===8?160:420,pw=Math.max(mn,Math.max(...X)-Math.min(...X)),ph=Math.max(mn,Math.max(...Y)-Math.min(...Y));
  this.k=Math.min((this.w-130)/pw,(this.h-120)/ph);this.x=this.w/2-18-(Math.max(...X)+Math.min(...X))/2*this.k;this.y=this.h/2-8-(Math.max(...Y)+Math.min(...Y))/2*this.k;this.tw=null;
  if(anim&&!calm()){const B={k:this.k,x:this.x,y:this.y},ce=v=>[(this.w/2-v.x)/v.k,(this.h/2-v.y)/v.k],a=ce(A),b=ce(B),t0=performance.now();this.k=A.k;this.x=A.x;this.y=A.y;this.tw=t=>{const u=Math.min(1,Math.max(0,(t-t0)/620)),e=u<.5?4*u**3:1-(-2*u+2)**3/2;this.k=A.k*(B.k/A.k)**e;this.x=this.w/2-(a[0]+(b[0]-a[0])*e)*this.k;this.y=this.h/2-(a[1]+(b[1]-a[1])*e)*this.k;if(u===1)this.tw=null}}this.draw()}
 zoom(f,cx=this.w/2,cy=this.h/2){this.tw=null;const k=Math.min(6,Math.max(.04,this.k*f));f=k/this.k;this.x=cx-(cx-this.x)*f;this.y=cy-(cy-this.y)*f;this.k=k;this.draw()}
 draw(){if(this.raf)return;this.raf=requestAnimationFrame(t=>{this.raf=0;this.tw?.(t);if(this.prog<1){const u=Math.min(1,Math.max(0,(t-this.t0)/this.dur));this.prog=u}this.paint();if(this.tw||this.prog<1)this.draw()})}
 moi(p){this.moiP=p;this.draw()}
 survol(id){if(this.hl!==id){this.hl=id;this.draw()}}
 col(v){this.probe.hidden=false;this.probe.style.cssText='position:absolute;width:0;height:0;color:var('+v+')';const c=getComputedStyle(this.probe).color;return c}
 // Le fond est gardé en image tant que la vue ne bouge pas : seuls le tracé et les points sont redessinés.
 fondVu(){const c=this.c,K=this.k,d=this.d,key=[K,this.x,this.y,!!this.tw].join();if(this.bk===key)return;this.bk=key;const b=this.bc??=document.createElement('canvas');if(b.width!==this.cv.width||b.height!==this.cv.height){b.width=this.cv.width;b.height=this.cv.height}
  const x=b.getContext('2d'),g=this.g;x.setTransform(d,0,0,d,0,0);x.fillStyle=c.land;x.fillRect(0,0,this.w,this.h);if(!g)return;
  x.setTransform(d*K,0,0,d*K,d*this.x,d*this.y);x.fillStyle=c.park;x.fill(g.vert);x.fillStyle=c.water;x.fill(g.eau);x.lineJoin=x.lineCap='round';x.strokeStyle=c.water;x.lineWidth=2.2/K;x.stroke(g.riv);
  const px=K*(g.z===12?1:g.z===8?3:.62);x.strokeStyle=c.road;if(px>.16&&!this.tw){x.lineWidth=Math.min(3.4,Math.max(.7,px*3.6))/K;x.stroke(g.r3)}x.lineWidth=Math.min(6,Math.max(1.1,px*6))/K;x.stroke(g.r2);x.strokeStyle=c.road1;x.lineWidth=Math.min(8,Math.max(1.4,px*8))/K;x.stroke(g.r1)}
 paint(){if(!this.w)return;const c=this.cv.getContext('2d'),d=this.d,K=this.k,L=this.c??=Object.fromEntries(['land','ink','red','bg','soft','park','water','road','road1'].map(v=>[v,this.col('--'+v)])),bg=L.land,ink=L.ink,red=L.red,paper=L.bg,soft=L.soft,g=this.g;
  this.fondVu();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bc,0,0);c.setTransform(d,0,0,d,0,0);
  const at=p=>{const q=this.pr(p);return{x:q[0]*K+this.x,y:q[1]*K+this.y}},P=this.pts.map(p=>({...p,...at(p.p)})),H=this.hos.map(at);
  for(let n=0;n<30;n++)for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){let a=P[i],b=P[j];if(a.lit||b.lit)continue;let dx=a.x-b.x,dy=a.y-b.y,l=Math.hypot(dx,dy);const m=a.n&&b.n?30:22;if(l<m){if(l<.1){dx=1;dy=.4;l=1.08}const s=(m-l)/2/l;a.x+=dx*s;a.y+=dy*s;b.x-=dx*s;b.y-=dy*s}}
  this.scr=P;const F='600 13px "Schibsted Grotesk",system-ui,sans-serif',used=[...P,...H].map(p=>[p.x-18,p.y-18,36,36]);
  if(g&&!this.tw){c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';let n=0;for(const[t,x,y,r]of g.lab){const X=x*K+this.x,Y=y*K+this.y;if(X<0||Y<0||X>this.w||Y>this.h||n>14)continue;if(r===3&&K*(g.z===13?1:1.6)<.5)continue;c.font=(r===0?'600 15px':'500 13px')+' "Schibsted Grotesk",system-ui,sans-serif';const w=c.measureText(t).width+12,b=[X-w/2,Y-10,w,20];if(X-w/2<4||X+w/2>this.w-4||used.some(u=>b[0]<u[0]+u[2]&&u[0]<b[0]+b[2]&&b[1]<u[1]+u[3]&&u[1]<b[1]+b[3]))continue;used.push(b);n++;c.strokeStyle=bg;c.lineWidth=4;c.strokeText(t,X,Y);c.fillStyle=soft;c.fillText(t,X,Y)}}
  const e=1-(1-this.prog)**2;c.lineJoin=c.lineCap='round';
  const ligne=(a,w,col,dash)=>{c.beginPath();a.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.setLineDash(dash||[]);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.setLineDash([])};
  if(this.star&&H[0])P.forEach((p,i)=>{const u=Math.min(1,Math.max(0,e*(1+P.length*.12)-i*.12)),b={x:H[0].x+(p.x-H[0].x)*u,y:H[0].y+(p.y-H[0].y)*u};if(u){ligne([H[0],b],6,paper);ligne([H[0],b],2.5,red)}p.v=u>=1||this.prog===1?1:Math.max(0,u*5-4)});
  else if(this.libre)P.forEach((p,i)=>p.v=1);
  else{const cum=[0];for(let i=1;i<P.length;i++)cum[i]=cum[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);const len=cum.at(-1)||1,fait=e*len*1.12,a=[];P.forEach((p,i)=>{p.v=this.prog===1?1:P.length<2?Math.min(1,e*2):Math.min(1,Math.max(0,(fait-cum[i])/(len*.12)));if(!i||cum[i]<=fait)a.push(p);else if(cum[i-1]<fait){const u=(fait-cum[i-1])/(cum[i]-cum[i-1]);a.push({x:P[i-1].x+(p.x-P[i-1].x)*u,y:P[i-1].y+(p.y-P[i-1].y)*u})}});
   if(P.length&&H.length&&this.prog>.98){ligne([H[0],P[0]],2,ink,[2,6]);ligne([P.at(-1),H.at(-1)],2,ink,[2,6])}
   if(a.length>1){ligne(a,8,paper);ligne(a,4,red)}}
  c.textAlign='center';c.textBaseline='middle';for(const p of P.toSorted((a,b)=>(a.id===this.hl)-(b.id===this.hl))){if(!p.v||p.lit)continue;const on=p.id&&p.id===this.hl,s=(p.v<1?p.v*(1+.35*Math.sin(p.v*Math.PI)):1)*(on?1.28:1);c.save();c.translate(p.x,p.y);c.scale(s,s);c.beginPath();c.arc(0,0,p.n?14:7,0,7);c.fillStyle=p.n?(on?ink:red):paper;c.fill();c.strokeStyle=p.n?paper:ink;c.lineWidth=3;c.stroke();if(p.n){c.fillStyle=paper;c.font=F;c.fillText(p.n,0,1)}c.restore()}
  for(const p of H){c.save();c.translate(p.x,p.y);c.beginPath();c.roundRect(-15,-15,30,30,9);c.fillStyle=ink;c.fill();c.strokeStyle=paper;c.lineWidth=3;c.stroke();c.translate(-9,-9);c.scale(.75,.75);c.lineWidth=2.4;c.strokeStyle=paper;c.lineCap='round';c.lineJoin='round';c.stroke(LIT);c.restore()}
  if(this.moiP){const p=at(this.moiP);c.beginPath();c.arc(p.x,p.y,9,0,7);c.fillStyle='#1f6feb';c.fill();c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke()}}}
