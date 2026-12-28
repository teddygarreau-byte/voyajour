// Régler une activité dans un planning fait à la main : son moment de la journée, le temps qu'on y passe, et si on y tient vraiment.
Object.assign(IC,{moins:'M5 12h14'});
const QUANDS=[['','Peu importe'],['matin','Le matin'],['aprem','L’après-midi'],['soir','Le soir']],ditMoment=m=>QUANDS.find(x=>x[0]===m)[1];
const PAS_D=[1/12,1/6,.25,1/3,.5,.75,1,1.25,1.5,1.75,2,2.5,3,3.5,4,4.5,5,6,7,8];
// Un spectacle avec billet, le réveillon, une excursion : la durée est celle de la séance ou de la journée. Une parade dans la rue, on s'en va quand on veut.
const dureeFixe=p=>!!(p.exc||p.at&&p.book||REV.has(p.id));
// Après un changement de durée, le guide de ce voyage est refait
function rebatit(l){if(!l.pack){l.base??=l.city;l.plus??=[];l.city=cleVille(TR,l)}batit(l);use(l)}
// q : {m, d, o}, seulement ce qui change
// Seul un nouveau moment peut changer l'ordre de la journée. Une durée ne décale que les heures.
function regleAct(l,id,q){use(l);l.mien=1;const p=C.B[id],r={...(l.rg?.[id]||{}),...q},j=jourDe(l,id);if(j>=0&&'d'in q)figeMidi(l,j);
 if('d'in q&&p.moi){delete r.d;poseLieu(l,{...p,d:q.d})}else if(r.d===(p.d0||p.d)&&'d'in q)delete r.d;
 for(const k in r)if(!r[k])delete r[k];const g={...(l.rg||{})};if(Object.keys(r).length)g[id]=r;else delete g[id];if(Object.keys(g).length)l.rg=g;else delete l.rg;
 if('d'in q&&!p.moi)rebatit(l);
 if('m'in q&&p.moi&&!l.hb?.[id]){const{eat,mid,rep,soi,k,hh,...y}=C.B[id];poseLieu(l,{...y,...formeMoi(y.n,{rep:rep||eat||mid,soi,m:r.m})})}
 if(j>=0&&('m'in q&&!(q.m&&ordreTient(l,j))||'o'in q&&!deroule(l,j,l.days[j]).ok))ranger(l,j)}
const oublieRegl=(l,id)=>{const r=l.rg?.[id];if(!r)return;delete l.rg[id];if(!Object.keys(l.rg).length)delete l.rg;if(r.d)rebatit(l)};
// Avec les trajets et les bagages : cette activité, seule ce jour-là, à ce moment-là
function tientSeule(l,p,i,m){const Q={...l,mien:1,hb:undefined,tri:undefined,rg:{...(l.rg||{}),[p.id]:{...(l.rg?.[p.id]||{}),m}},days:l.days.map((d,k)=>k===i?{ids:[p.id],eve:null,rain:false,lock:[]}:d)},r=ranger(Q,i),w=veutA(Q,p,i),e=r.out.find(e=>e.p);use(l);return r.ok&&!!w&&e.t>=w.a-.09&&e.t<=w.b+.09}
// Ce moment est-il possible ce jour-là ? Rend '' si oui, sinon pourquoi.
function nonMoment(l,p,i,m){const{a,b}=bounds(l,i),[x,y]=PARTS()[m],h=p.moi?[0,30]:hours(l,p,date(l,i));if(!h)return'fermé';if(h[0]>y+.01)return`ouvre à ${fmt(h[0])}`;if(h[1]-p.d<x-.01)return`ferme à ${fmt(h[1])}`;if(a>Math.min(y,h[1]-p.d)+.01)return'tu arrives après';if(b-p.d<Math.max(x,h[0])-.01)return'tu es déjà parti';return Math.max(a,h[0],x)<=Math.min(h[1]-p.d,b-p.d,y)+.01&&tientSeule(l,p,i,m)?'':'pas le temps'}
const nonPartout=(l,p,m)=>{const J=l.days.map((_,i)=>i).filter(i=>ouvertJ(l,p,i)),n=J.map(i=>nonMoment(l,p,i,m));return n.some(x=>!x)?'':n[0]||'fermé'};
// Ce que donne le moment choisi, pour la ligne de l'activité : {t, ko}
function suiteMoment(l,i,p,e){const m=l.rg?.[p.id]?.m;if(!m)return null;if(i<0)return{t:ditMoment(m)};const w=veutA(l,p,i);if(!w)return{t:`Pas possible ${low(ditMoment(m))} : ${nonMoment(l,p,i,m)||'pas ce jour-là'}`,ko:1};return e&&(e.t<w.a-.09||e.t>w.b+.09)?{t:`Plus de place ${low(ditMoment(m))}`,ko:1}:{t:ditMoment(m)}}
const etqRegl=(l,i,p,e)=>{const s=suiteMoment(l,i,p,e),o=l.rg?.[p.id]?.o;return s||o?h`<p class="cat rgl">${s?h`<span class="${s.ko?'ko_':''}">${s.t}</span>`:''}${o?h`<span>${o>0?'Indispensable':'Si on a le temps'}</span>`:''}</p>`:''};

let RG=null;
function ouvreRegle(id){RG=id;dessineRegle();$('daff').showModal();$('daff').scrollTop=0;$('dft').focus({preventScroll:true})}
function dessineRegle(){const l=L(),p=C.B[RG];if(!p)return $('daff').close();const g=l.rg?.[RG]||{},j=jourDe(l,RG),fx=j>=0&&fixeA(l,RG),r=j>=0&&runs(l)[j],e=r&&r.out.find(x=>x.p?.id===RG),ko=r&&deTrop(l,j,r).includes(RG),s=suiteMoment(l,j,p,e),k=PAS_D.findLastIndex(x=>x<=p.d+.01),cons=p.d0||0,foc=document.activeElement?.closest?.('#daff')&&document.activeElement.dataset.rg;
 put('daff',h`<div class="vt"><h2 id="dft" tabindex="-1">${p.n}</h2><button type="button" class="b" data-ferme>Terminé</button></div>
 <p class="rgs" role="status">${j<0?'On lui trouvera la meilleure journée.':ko?h`<b>${cap(lab(date(l,j)))}</b> : la journée est trop pleine pour elle.`:h`<b>${cap(lab(date(l,j)))}, vers ${fmt(e.t)}</b>${s?.ko?`. ${s.t}.`:''}`}</p>
 ${fx||p.exc||p.at?'':h`<fieldset><legend>À quel moment ?</legend><div class="rgm">${QUANDS.map(([m,t])=>{const non=m?j>=0?nonMoment(l,p,j,m):nonPartout(l,p,m):'';return h`<button type="button" class="b" data-rg="m:${m}" aria-pressed="${(g.m||'')===m}" ${non&&g.m!==m?h`disabled`:''}><span>${t}${non?h`<small>${cap(non)}</small>`:''}</span></button>`})}</div></fieldset>`}
 ${dureeFixe(p)?'':h`<fieldset><legend>Combien de temps sur place ?</legend><div class="rgd"><button type="button" class="b" data-rg="d:-1" aria-label="Moins longtemps" ${k<=0?h`disabled`:''}>${ic('moins')}</button><output aria-live="polite">${dur(p.d)}</output><button type="button" class="b" data-rg="d:1" aria-label="Plus longtemps" ${k>=PAS_D.length-1?h`disabled`:''}>${ic('plus')}</button></div>${cons?h`<p class="meta">On conseille ${dur(cons)}. <button type="button" class="lnk" data-rg="d:0">Remettre</button></p>`:''}</fieldset>`}
 ${fx?'':h`<fieldset><legend>Tu y tiens ?</legend><div class="rgo">${[[1,'Indispensable','On la garde quoi qu’il arrive.'],[0,'Normal','Comme les autres.'],[-1,'Si on a le temps','La première à sauter si la journée déborde.']].map(([o,t,x])=>h`<button type="button" class="b" data-rg="o:${o}" aria-pressed="${(g.o||0)===o}"><span>${t}<small>${x}</small></span></button>`)}</div></fieldset>`}`);
 if(foc)$('daff').querySelector(`[data-rg="${foc}"]:not(:disabled)`)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-raf],[data-rg]');if(!a||a.disabled||!TR)return;if(a.dataset.raf)return ouvreRegle(a.dataset.raf);
 if(!RG)return;const l=L(),p=C.B[RG],[k,v]=a.dataset.rg.split(':');if(!p)return;let q;if(k==='m')q={m:v};else if(k==='o')q={o:+v};else if(v==='0')q={d:p.d0||p.d};else{const i=PAS_D.findLastIndex(x=>x<=p.d+.01);q={d:+v>0?PAS_D[Math.min(PAS_D.length-1,i+1)]:PAS_D[i]<p.d-.01?PAS_D[i]:PAS_D[Math.max(0,i-1)]}}
 muet(()=>regleAct(l,RG,q));dessineRegle()});
