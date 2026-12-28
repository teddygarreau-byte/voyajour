// Changer l'ordre en glissant une carte, à la souris, au doigt ou au clavier.
// Rien ne se replie : la carte suit le doigt à sa taille, les autres s'écartent pour lui faire une place.
let drag=null,ANCRE=null;
// Où chaque ligne se pose si la carte tenue prend la place n. Les trajets et temps libres gardent leur rang.
function placesGl(D,n){const q=[...D.S],[x]=q.splice(D.k,1);q.splice(n,0,x);const ordre=D.li_.map((_,i)=>i);D.S.forEach((s,i)=>ordre[s]=q[i]);const T=[];let y=D.T[0];ordre.forEach((e,i)=>{y+=D.G[i];T[e]=y;y+=D.H[e]});return T}
function debutGl(D){const li_=[...$('tl').children],T=li_.map(e=>e.offsetTop),H=li_.map(e=>e.offsetHeight);
 Object.assign(D,{on:1,li_,T,H,G:T.map((t,i)=>i?t-T[i-1]-H[i-1]:0),S:li_.map((e,i)=>i).filter(i=>li_[i].dataset.k!==undefined&&li_[i].dataset.k!=='e'),s0:scrollY});
 D.moi=D.S[D.k];D.P=D.S.map((_,n)=>placesGl(D,n));D.to=D.k;D.nd=li_.filter(e=>e.dataset.k!==undefined).map(e=>e.querySelector('.nd'));
 document.body.classList.add('drag');D.li.classList.add('dragged');D.gh=document.body.appendChild(Object.assign(document.createElement('div'),{className:'ghost',hidden:true,innerHTML:out(h`${D.li.querySelector('img')?h`<img src="${D.li.querySelector('img').getAttribute('src')}" alt="">`:''}<b>${D.li.querySelector('h4').textContent}</b>`)}));D.raf=requestAnimationFrame(x=>defileGl(D,x))}
function poseGl(D){const Y=D.P.map(t=>t[D.moi]),y=Math.min(Math.max(...Y)+16,Math.max(Math.min(...Y)-16,D.T[D.moi]+D.y-D.y0+scrollY-D.s0));
 // Au-dessus d'un autre jour, la carte change de journée ; sinon elle prend la place la plus proche
 const b=document.elementsFromPoint(D.x,D.y).find(x=>x.dataset?.day!==undefined),j=b&&+b.dataset.day!==day?+b.dataset.day:null;
 if(j!==D.d){document.querySelectorAll('#days .over').forEach(x=>x.classList.remove('over'));b?.classList.toggle('over',j!==null);D.d=j;D.gh.hidden=j===null}
 if(j!==null)D.gh.style.transform=`translate(${Math.max(8,Math.min(D.x-40,innerWidth-D.gh.offsetWidth-8))}px,${D.y+26}px)`;
 const n=j!==null?D.k:Y.reduce((m,t,i)=>Math.abs(t-y)<Math.abs(Y[m]-y)-.5?i:m,D.to);D.li.style.transform=`translateY(${y-D.T[D.moi]}px)`;
 if(n===D.to&&D.vu)return;D.vu=1;D.to=n;D.li_.forEach((e,i)=>{if(i===D.moi)return;const v=D.P[n][i]-D.T[i];e.style.transform=v?`translateY(${v}px)`:''});
 const q=D.nd.slice(),[x]=q.splice(D.k,1);q.splice(n,0,x);q.forEach((e,i)=>{if(e)e.textContent=i+1})}
// Près du haut ou du bas de l'écran, la page défile toute seule, de plus en plus vite
function defileGl(D,t=performance.now()){if(drag!==D)return;const dt=Math.min(.05,(t-(D.t0??t))/1000);D.t0=t;const r=$('tl').getBoundingClientRect(),jr=$('days').getBoundingClientRect(),h0=Math.max(0,jr.bottom),bn=document.querySelector('.bn'),h1=innerHeight-(bn?.offsetHeight||0),Z=84,v=D.y<h0||D.y>innerHeight?0:D.y<h0+Z&&r.top<h0+24?-(h0+Z-D.y)/Z:D.y>h1-Z&&r.bottom>h1-24?Math.min(1,(D.y-h1+Z)/Z):0;
 if(v&&dt>0){D.px=(D.px||0)+(v*950+Math.sign(v)*120)*dt;const n=Math.trunc(D.px);if(n){D.px-=n;scrollBy({top:n,behavior:'instant'});poseGl(D)}}D.raf=requestAnimationFrame(x=>defileGl(D,x))}
$('tl').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grip]');if(!g||drag||e.button)return;e.preventDefault();g.setPointerCapture(e.pointerId);drag={k:+g.dataset.grip,li:g.closest('li'),g,id:e.pointerId,y0:e.clientY,x0:e.clientX,on:0,to:null,d:null}});
$('tl').addEventListener('pointermove',e=>{const D=drag;if(!D||e.pointerId!==D.id)return;D.x=e.clientX;D.y=e.clientY;if(!D.on){if(Math.hypot(D.x-D.x0,D.y-D.y0)<6)return;debutGl(D)}poseGl(D)});
function lacheGl(e){const D=drag;if(!D||e.pointerId!==D.id)return;drag=null;if(!D.on)return;cancelAnimationFrame(D.raf);D.gh.remove();document.querySelectorAll('#days .over').forEach(x=>x.classList.remove('over'));const net=()=>{document.body.classList.remove('drag');D.li.classList.remove('dragged')},non=e.type==='pointercancel';
 if(!non&&D.d!==null){net();return toDay(D.k,D.d)}
 if(!non&&D.to!==D.k){/* La carte reste sous les yeux, là où on vient de la lâcher */ANCRE={id:D.li.dataset.id,y:$('tl').getBoundingClientRect().top+D.P[D.to][D.moi]};const n=D.to;change('Ordre changé',()=>{const a=L().days[day].ids,[x]=a.splice(D.k,1);a.splice(n,0,x)});ANCRE=null;return net()}
 // Rien n'a changé : chacun revient à sa place
 D.li.classList.add('pose');D.li_.forEach(x=>x.style.transform='');D.nd.forEach((x,i)=>{if(x)x.textContent=i+1});setTimeout(()=>{D.li.classList.remove('pose');if(!drag)net()},calm()?0:230)}
for(const t of['pointerup','pointercancel'])$('tl').addEventListener(t,lacheGl);
// Appelé par planning() dès que la journée est redessinée
const caleAncre=()=>{const e=ANCRE&&$('tl').querySelector(`[data-id="${CSS.escape(ANCRE.id)}"]`);if(e){scrollBy({top:e.getBoundingClientRect().top-ANCRE.y,behavior:'instant'})}};
$('tl').addEventListener('keydown',e=>{const g=e.target.closest('[data-grip]');if(!g||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const k=+g.dataset.grip,m=e.key==='ArrowUp'?-1:1,a=L().days[day].ids;if(k+m<0||k+m>=a.length)return;change('Ordre changé',()=>{[a[k],a[k+m]]=[a[k+m],a[k]]});document.querySelector(`[data-grip="${k+m}"]`)?.focus()});
