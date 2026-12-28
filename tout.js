// Tout le séjour d'un seul coup d'œil : chaque jour avec ses étapes et ses heures.
// C'est l'onglet Planning, avec la case « Tout » choisie au bout des jours (adresse #sejour).
let TOUT=false,VISE='';
const ARR_={avion:['avion','Atterrissage'],train:['train','Arrivée en gare'],voiture:['auto','Arrivée en voiture']},DEP_={avion:['avion','Départ vers l’aéroport'],train:['train','Départ vers la gare'],voiture:['auto','Tu reprends la route']};
IC.tout='M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z';
const caseTout=()=>h`<a class="tt_" href="#sejour" aria-label="Voir tout le séjour" ${TOUT?h`aria-current="true"`:''}>${ic('tout')}<span>Tout</span></a>`;
// Une journée en lignes : [heure, photo ou icône, nom, étape]
function lignesJ(l,i,r){const f=l.f,R=[];
 if(!i&&ARR_[f.arrM])R.push([hm(f.arrT),ARR_[f.arrM][0],ARR_[f.arrM][1]]);
 for(const o of r.out)if(o.p)R.push([o.t,'',o.p.n,o.p.id]);
 if(i===f.n-1&&DEP_[f.depM])R.push([f.dep,DEP_[f.depM][0],DEP_[f.depM][1]]);return R}
function carteS(l,g,i,r,ici){const iso=date(l,i),f=l.f,R=lignesJ(l,i,r),nb=R.filter(x=>x[3]).length,fin=r.out.find(o=>o.home),b=r.out.filter(o=>o.p?.book&&!estPris(o.p)&&!complet(l,o.p,iso)).length,a=ici.iso&&ici.leg===g&&ici.day===i;
 const h_=r.out.length?`${fmt(i?r.dep:f.arr)} à ${fmt(i===f.n-1?f.dep:fin?fin.t+fin.home.m/60:r.end)}`:'';
 return h`<article class="sj_" data-g="${g}" data-i="${i}"><header><h3><button type="button">${cap(lab(iso))}</button></h3><p>${[a?h`<b>Aujourd’hui</b>`:'',h_,b?`${b} billet${b>1?'s':''} à prendre`:''].filter(Boolean).map(x=>h`<span>${x}</span>`)}</p></header>${R.length?h`<ol>${R.map(([t,p,n,id])=>h`<li ${id?h`data-sjk="${id}"`:''}><time>${fmt(t)}</time>${id&&ph(id)?h`<img src="${mini(id)}" alt="" width="66" height="66" loading="lazy">`:h`<i>${ic(p||(C.B[id]?.eat||C.B[id]?.mid?'repas':'lieu'))}</i>`}<span>${n}</span></li>`)}</ol>`:''}${nb?'':h`<p class="meta">${R.length?'Rien d’autre de prévu.':'Rien de prévu.'}</p>`}</article>`}
function semaine(){const l0=L(),ici=situe(TR);
 const T=TR.legs.map((l,g)=>{use(l);const rs=runs(l);return h`${TR.legs.length>1?h`<h2 class="sjv">${cityName(l)}</h2>`:''}<div class="sjs" style="--n:${Math.min(7,l.f.n)}">${l.days.map((d,i)=>carteS(l,g,i,rs[i],ici))}</div>`});
 use(l0);put('semaine',h`${TR.legs.length>1?'':h`<h2 class="vh">Tout ton séjour</h2>`}${T}`)}
// Si la barre des jours était déjà collée en haut, elle y reste quand on change de vue
function resteHaut(){const s=$('days'),z=TOUT?$('semaine'):$('scene'),y=z.getBoundingClientRect().top+scrollY-s.offsetHeight-(parseFloat(getComputedStyle(s).top)||0);if(scrollY>y)scrollTo({top:Math.max(0,y),behavior:'instant'})}
// On vient de choisir une étape dans la vue d'ensemble : on l'amène sous les yeux
function suiteTout(){if(VISE&&!TOUT){const v=VISE;VISE='';const e=$('tl').querySelector(`[data-id="${CSS.escape(v)}"]`);if(e)return e.scrollIntoView({block:'center',behavior:'instant'})}resteHaut()}
document.addEventListener('click',e=>{const a=e.target.closest('#semaine .sj_');if(!a||!TR)return;leg=+a.dataset.g;day=+a.dataset.i;openK=null;VISE=e.target.closest('[data-sjk]')?.dataset.sjk||'';location.hash='planning'});

// --- La barre du bas : ce qui sert le plus. « Logement » n'y est que s'il reste un endroit à trouver, ou s'il y en a plusieurs.
let BAS=['planning','explorer','budget','preparer'];
function barreBas(){const X=TR?TR.legs.flatMap(l=>l.log||[]):[],q=!!TR&&(TR.legs.some(l=>nbNuits(l)>0&&vides(l).length)||X.some(x=>!x.hot)||new Set(X.map(x=>x.n)).size>1),B=['planning','explorer','budget',q?'logement':'preparer'];
 if($('bnav').childElementCount&&B.join()===BAS.join())return;BAS=B;const V=k=>VIEWS.find(v=>v[0]===k);
 put('bnav',h`${B.map(V).map(([k,n,i])=>h`<a href="#${k}">${ic(i)}<span>${n}</span></a>`)}<button type="button" data-dlg="dplus">${ic('plus3')}<span>Plus</span></button>`);
 put('plusl',[...VIEWS.filter(v=>!B.includes(v[0])).map(([k,n,i])=>h`<li><a href="#${k}" data-ferme>${ic(i)}<b>${n}</b></a></li>`),h`<li><button type="button" data-dlg="dexp">${ic('down')}<b>Emporter le voyage</b></button></li>`,h`<li><button type="button" data-dlg="dregl">${ic('regl')}<b>Réglages</b></button></li>`])}

// --- Couleur du site : claire pour tout le monde, foncée seulement si on la choisit
const TONS=[['clair','Clair'],['fonce','Foncé'],['auto','Comme mon appareil']],nuitM=matchMedia('(prefers-color-scheme:dark)');
const tonLu=()=>{try{const t=localStorage.getItem('viree-ton');return TONS.some(x=>x[0]===t)?t:'clair'}catch{return'clair'}};
const poseTon=()=>{const t=tonLu();document.documentElement.dataset.theme=t==='fonce'||t==='auto'&&nuitM.matches?'dark':'light'};
const dessineTon=()=>document.querySelectorAll('.tonc').forEach((e,i)=>put(e,h`<fieldset><legend>Couleur du site</legend><div class="chips">${TONS.map(([k,n])=>h`<label><input type="radio" name="ton${i}" value="${k}" ${tonLu()===k?h`checked`:''}><span>${n}</span></label>`)}</div></fieldset>`));
document.addEventListener('change',e=>{const r=e.target.closest('.tonc input');if(!r)return;try{localStorage.setItem('viree-ton',r.value)}catch{}poseTon();document.querySelectorAll('.tonc input').forEach(x=>x.checked=x.value===r.value)});
nuitM.addEventListener('change',poseTon);poseTon();dessineTon();
