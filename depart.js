// L'heure de départ du matin, jour par jour : grosse nuit ou réveil matinal. L.deb = {date: heure}. Sans choix, le rythme du voyage décide.
let DP=null;
const HEURES_DEP=[8,9,10,11,12,13];
const lienDep=()=>day?h`<button type="button" class="lnk dep_" data-dep aria-label="Changer l’heure de départ de cette journée">Changer l’heure</button>`:'';
// Pose l'heure sur une journée et recale la suite. Dans un planning fait à la main, rien n'est retiré.
function poseDep(l,i,t){use(l);const iso=date(l,i),a0=bounds(l,i).a,X=()=>[...l.days[i].ids,l.days[i].eve].filter(Boolean),av=new Set(X()),{[iso]:_,...reste}=l.deb||{},deb=t?{...reste,[iso]:t}:reste;
 if(Object.keys(deb).length)l.deb=deb;else delete l.deb;const q=caleJour(l,i,a0-bounds(l,i).a),ap=X();return{q,plus:ap.filter(x=>!av.has(x)),ordre:[...av].filter(x=>ap.includes(x)).join()!==ap.filter(x=>av.has(x)).join(),r:deroule(l,i,l.days[i])}}
// Ce que ça change, en une ou deux phrases
function ditDep(l,i,t,{q,plus,ordre,r}){const N=k=>C.B[k].n,ko=l.mien?deTrop(l,i,r):[],b=l.days[i].ids[0]||l.days[i].eve,non=q.filter(([,j])=>j<0).map(([x])=>N(x));
 return[t&&r.out.length&&r.dep<t-.04?`Départ à ${fmt(r.dep)} quand même, pour ton billet : ${N(b)}.`:t&&r.out.length&&r.dep>t+.2?`Ta première étape commence plus tard : départ à ${fmt(r.dep)}.`:'',ordre?q.length?'L’ordre de la journée change.':'L’ordre change pour que tout rentre.':'',...q.filter(([,j])=>j>=0).map(([x,j])=>`${N(x)} passe au ${lab(date(l,j))}.`),non.length?`${enumere(non)} ne ${non.length>1?'rentrent':'rentre'} plus, à retrouver dans Explorer.`:'',ko.length?`${enumere(ko.map(N))} ne ${ko.length>1?'rentrent':'rentre'} plus ce jour-là.`:'',plus.length?`On ajoute ${enumere(plus.map(N))}.`:''].filter(Boolean).join(' ')||'Tout rentre encore.'}
const lisHD=()=>{const v=$('dpt').value;return/^\d\d:\d\d/.test(v)?hm(v):null};
const refusDep=(l,i,t)=>t===null?'Choisis une heure.':t<5||t>20?'Choisis une heure entre 5h00 et 20h00.':t>bounds(l,i).b-1?`Tu repars à ${fmt(l.f.dep)} ce jour-là, choisis plus tôt.`:'';
// L'effet s'affiche avant d'enregistrer, calculé sur une copie du voyage
function essaiDep(){if(!DP)return;const l=L(),t=lisHD(),non=refusDep(l,DP.i,t);$('dpf').querySelectorAll('[name=dph]').forEach(e=>e.checked=+e.value===t);if(non)return $('dpo').textContent=non;const Q=plain(l);try{$('dpo').textContent=ditDep(Q,DP.i,t,poseDep(Q,DP.i,t))}finally{use(l)}}
function ouvreHD(){const l=L(),i=day,iso=date(l,i),mis=l.deb?.[iso],r=runs(l)[i],t=mis||r.dep;DP={i};
 put('ddeb',h`<div class="vt"><h2 id="dpn">À quelle heure tu pars ?</h2><button type="button" class="b" data-ferme>Fermer</button></div><form id="dpf" novalidate><p class="hbl"><b>${cap(lab(iso))}</b>Grosse nuit ou réveil matinal : la journée se recale derrière.</p>
 <fieldset><legend class="vh">Heure de départ</legend><div class="chips">${HEURES_DEP.map(x=>h`<label><input type="radio" name="dph" value="${x}" ${Math.abs(x-t)<.01?h`checked`:''}><span>${fmt(x)}</span></label>`)}</div></fieldset>
 <div class="dpa"><label for="dpt">Une autre heure</label><input id="dpt" type="time" step="300" value="${hhmm(t)}" aria-describedby="dpo"></div><p class="meta" id="dpo" role="status">${mis?'':`Pour l’instant, départ à ${fmt(r.dep)}.`}</p>
 <div class="acts"><button class="go">Enregistrer</button>${mis?h`<button type="button" class="q" data-depx>Revenir à l’heure conseillée</button>`:''}</div></form>`);
 $('ddeb').showModal();($('dpf').querySelector('[name=dph]:checked')||$('dpf').querySelector('[name=dph]')).focus({preventScroll:true})}
function gardeDep(t){const l=L(),i=DP.i;let x,m;$('ddeb').close();change('',()=>{BILAN=null;x=poseDep(l,i,t);m=ditDep(l,i,t,x)});use(L());toast(/^(Départ|Ta première)/.test(m)?m:`${t?`Départ à ${fmt(x.r.out.length?x.r.dep:t)}`:'Heure conseillée remise'}. ${m}`,true);document.querySelector('[data-dep]')?.focus({preventScroll:true})}
let tDP;
$('ddeb').addEventListener('input',e=>{if(e.target.name==='dph')$('dpt').value=hhmm(+e.target.value);clearTimeout(tDP);tDP=setTimeout(essaiDep,e.target.name==='dph'?0:250)});
$('ddeb').addEventListener('close',()=>{clearTimeout(tDP);DP=null});
$('ddeb').addEventListener('submit',e=>{e.preventDefault();const l=L(),t=lisHD(),non=refusDep(l,DP.i,t);if(non){$('dpo').textContent=non;return $('dpt').focus()}gardeDep(t)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-dep],[data-depx]');if(!b||!TR)return;if('dep'in b.dataset)ouvreHD();else gardeDep(0)});
