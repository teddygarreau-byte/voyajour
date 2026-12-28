// Ce qu'on ajuste d'un geste dans la journée : enlever un temps libre, dire combien de temps on reste à un endroit.
// L.sl = {date: [ce qu'on a enlevé]} : midi, soir, fin (la soirée libre), dep (avant de repartir), ou le lieu devant lequel on attendait.
const cleLibre=o=>o.fin?'fin':o.lib||o.av||'creux';
const boutonSansL=(i,n)=>h`<button type="button" class="lnk dep_" data-sansl="${i}" aria-label="Enlever ${n}">Enlever</button>`;
const poseSansL=(l,iso,k)=>{l.sl={...(l.sl||{}),[iso]:[...new Set([...(l.sl?.[iso]||[]),k])]}};
// Pourquoi l'étape suivante n'avance pas, une fois le temps libre enlevé
function pourquoiFixe(l,i,e){const p=e.p,iso=date(l,i),H=hours(l,p,iso);return rdv(l,p.id,iso)?p.moi?'c’est l’heure que tu as notée':'c’est l’heure de ton billet':p.at&&e.t<=p.at+.1?'ça commence à cette heure-là':H&&H[0]>=e.t-.09?'ça n’ouvre pas avant':veutA(l,p,i)?'c’est le moment que tu as choisi':'c’est le meilleur moment pour y aller'}
function enleveLibre(ix){const l=L(),i=day,iso=date(l,i),R=runs(l)[i].out,o=R[ix],n=o&&R.slice(+ix+1).find(x=>x.p);let e;
 change('',()=>{poseSansL(l,iso,ix==='dep'?'dep':cleLibre(o));if(!n)return;const suite=()=>runs(l)[i].out,at=suite().find(x=>x.free!==undefined&&!x.lib&&x.av===n.p.id);/* Il reste une attente au même endroit : elle s'efface aussi */if(at)poseSansL(l,iso,n.p.id);e=suite().find(x=>x.p?.id===n.p.id)});use(L());
 toast(!e?'Temps libre enlevé':e.t<n.t-.04?`Temps libre enlevé : ${e.p.n} passe à ${fmt(e.t)}`:`Temps libre enlevé. ${e.p.n} reste à ${fmt(e.t)}, ${pourquoiFixe(l,i,e)}.`,true);$('tl').querySelector(n?`[data-id="${CSS.escape(n.p.id)}"] h4 .lnk`:'h4 .lnk')?.focus({preventScroll:true})}
const remetLibre=()=>{const l=L(),iso=date(l,day);change('Temps libre remis',()=>{const{[iso]:_,...r}=l.sl||{};if(Object.keys(r).length)l.sl=r;else delete l.sl})};

// --- Combien de temps on reste. Vaut pour ce voyage seulement, le guide ne change pas.
const RESTE=[10,15,20,30,45,60,75,90,120,150,180,240];let DU=null;
function poseDuree(l,id,d){use(l);const p=C.B[id],i=l.days.findIndex(x=>x.ids.includes(id)||x.eve===id);
 if(p.moi)poseLieu(l,{...p,d});else{const{d:_,...r}=l.rg?.[id]||{},g={...(l.rg||{})};if(Math.abs(d-(p.d0||p.d))>.01)r.d=d;if(Object.keys(r).length)g[id]=r;else delete g[id];if(Object.keys(g).length)l.rg=g;else delete l.rg;rebatit(l)}
 if(i>=0&&l.mien&&!ordreTient(l,i)){const av=l.days[i];ranger(l,i);if(!run(l,i,l.days[i]).ok)l.days[i]=av}}
function ouvreDuree(id){const l=L(),p=C.B[id];DU=id;const m=Math.round(p.d*60),T=[...new Set([...RESTE,m])].sort((a,b)=>a-b),cons=p.d0?Math.round(p.d0*60):0;
 put('ddeb',h`<div class="vt"><h2 id="dpn">Tu restes combien de temps ?</h2><button type="button" class="b" data-ferme>Fermer</button></div><p class="hbl"><b>${p.n}</b>La suite de la journée se recale derrière.</p>
 <div class="chips dur_">${T.map(x=>h`<button type="button" class="b" data-duree="${x}" aria-pressed="${x===m}">${dur(x/60)}</button>`)}</div>${cons&&cons!==m?h`<p class="meta">On conseille ${dur(p.d0)}.</p>`:''}`);
 $('ddeb').showModal();$('ddeb').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
function gardeDuree(m){const l=L(),id=DU,p=C.B[id],i=day,d=m/60;$('ddeb').close();if(Math.abs(p.d-d)<.01)return;const suiv=()=>{const o=runs(l)[i].out;return o.slice(o.findIndex(x=>x.p?.id===id)+1).find(x=>x.p)},a=suiv();let b,ok;
 change('',()=>{BILAN=null;poseDuree(l,id,d);b=suiv();ok=runs(l)[i].ok});use(L());
 toast(`${p.n} : ${dur(d)} sur place.${a&&b&&a.p.id===b.p.id&&Math.abs(a.t-b.t)>.04?` ${b.p.n} passe à ${fmt(b.t)}.`:''}${ok?'':' La journée devient trop longue.'}`,true);$('tl').querySelector(`[data-duro="${CSS.escape(id)}"]`)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sansl],[data-remetl],[data-duro],[data-duree]');if(!b||!TR)return;const x=b.dataset;
 if('sansl'in x)enleveLibre(x.sansl);else if('remetl'in x)remetLibre();else if(x.duro)ouvreDuree(x.duro);else if(DU)gardeDuree(+x.duree)});
