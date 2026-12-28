// Ma sélection : on coche dans Explorer tout ce qu'on veut faire, puis les journées se composent autour.

// --- Le calcul
const jumeaux=ids=>{const P=[...new Set(ids)].map(x=>C.B[x]).filter(p=>p&&!p.exc&&p.k!=='e'),o={};for(const p of P){let m=null;for(const z of P)if(z!==p){const d=km(p.p,z.p);if(d<.75&&(!m||d<m.d))m={d,id:z.id}}if(m)o[p.id]=m.id}return o};
// Répartit les lieux choisis : les proches le même jour, chacun à une heure où il est ouvert, en partant du logement.
// fixe : ids qui gardent leur jour et leur heure (déjà réservés). Rend les lieux restés sans place : [{id, q}], q : complet, ferme, soir ou place.
function organiser(L,ids,fixe=new Set(),ms=900){use(L);const n=L.days.length,P=+L.f.pace,J=[...Array(n).keys()],veut=new Set(ids),H0={},cle=o=>o.ids.join()+'|'+(o.eve||'');
 runs(L).forEach(r=>r.out.forEach(e=>{if(e.p&&fixe.has(e.p.id))H0[e.p.id]=e.t}));
 L.days=L.days.map(d=>{const K=new Set([...(d.lock||[]),...[...d.ids,d.eve].filter(x=>fixe.has(x))]);return{...d,late:null,no:(d.no||[]).filter(x=>!veut.has(x)),ids:d.ids.filter(x=>K.has(x)),eve:K.has(d.eve)?d.eve:null}});
 const mur=new Set(L.days.flatMap(d=>[...d.ids,d.eve]).filter(Boolean)),B=J.map(i=>bounds(L,i)),So=J.map(i=>sun(C,date(L,i))),memo=J.map(()=>new Map());
 // Le voisin le plus proche de chaque lieu choisi, s'il est à moins de dix minutes à pied : on préfère les voir le même jour
 const jumeau=jumeaux([...veut,...mur]);
 // Ce que vaut une journée : le calcul habituel, une journée vide compte comme un long creux, un frein au-delà du rythme voulu, entre deux coins éloignés et à contre-moment, et l'interdiction de bouger une heure déjà réservée
 const creux=i=>{const{a,b}=B[i];return b>=21?Math.max(0,18-a)*2.2:Math.max(0,b-2-a)*1.2},V=(i,o)=>{if(!o.ids.length&&!o.eve)return-creux(i);const k=cle(o);if(memo[i].has(k))return memo[i].get(k);let v=rate(L,i,o,coeur(o));if(v>-1e8){v+=(o.ids.length?[0,4,6,7][Math.min(3,o.ids.length)]:-creux(i))-Math.max(0,o.ids.length-P)*3-i*.15;if(o.rain)v-=8*o.ids.filter(x=>C.B[x].out).length;const q=o.ids.map(x=>C.B[x]);if(q[0]?.exc&&n>2&&(!i||i===n-1))v-=12;if(!C.car)for(let k=1;k<q.length;k++)v-=Math.max(0,km(q[k-1].p,q[k].p)-2.5)*1.2;for(const p of q)if(jumeau[p.id]&&q.some(z=>z.id===jumeau[p.id]))v+=2;if([...q,C.B[o.eve]].some(p=>p&&(p.mo||H0[p.id]!==undefined||L.mien&&L.rg?.[p.id]?.m)))run(L,i,o).out.forEach(e=>{if(!e.p)return;const m=L.mien&&L.rg?.[e.p.id]?.m,w=m&&veutA(L,e.p,i);if(m&&!rdv(L,e.p.id,date(L,i))){if(!w||e.t<w.a-.09||e.t>w.b+.09)v-=40;return}if(H0[e.p.id]!==undefined&&Math.abs(e.t-H0[e.p.id])>.3)v-=60;if(e.p.mo&&auBon(e.p,e.t,hours(L,e.p,date(L,i)),So[i])===false)v-=40})}memo[i].set(k,v);return v};
 const poses=(i,o,p)=>{if(!hours(L,p,date(L,i)))return[];const ex=o.ids.some(x=>C.B[x]?.exc);if(p.exc)return o.ids.length?[]:[{...o,ids:[p.id]}];const q=[];if(p.k!=='e'&&!ex&&o.ids.length<8)for(let k=0;k<=o.ids.length;k++)q.push({...o,ids:o.ids.toSpliced(k,0,p.id)});if(!o.eve&&B[i].b>=21&&(p.k!=='d'||soirable(p,So[i])))q.push({...o,eve:p.id});return q};
 const mieux=(i,o,p)=>{let m=null;for(const q of poses(i,o,p)){const v=V(i,q);if(v>-1e8&&(!m||v>m.v))m={o:q,v}}return m};
 const sans=(o,x)=>({...o,ids:o.ids.filter(y=>y!==x),eve:o.eve===x?null:o.eve});
 const tous=[...veut].filter(x=>C.B[x]&&!mur.has(x)),peut=x=>J.filter(i=>hours(L,C.B[x],date(L,i))).length,depart=L.days,reste0=tous.filter(peut);
 // Un essai : on place d'abord ce qui a le moins de possibilités, puis on déplace et on échange tant que l'ensemble y gagne
 const essai=([biais,tard])=>{const D=[...depart];let R=[...reste0];const G={},voit=(x,i)=>{const m=mieux(i,D[i],C.B[x]);return m?{...m,g:m.v-V(i,D[i])}:null};for(const x of R)G[x]=J.map(i=>voit(x,i));
  const remplit=()=>{while(R.length){let c=null;for(const x of R){const a=G[x].map((m,i)=>m&&{...m,i,x}).filter(Boolean).sort((p,q)=>q.g-p.g);if(!a.length)continue;const u=(C.B[x].exc?tard?-40:40:0)+(a.length<2?25:Math.min(20,a[0].g-a[1].g))+biais(x);if(!c||u>c.u)c={u,m:a[0]}}if(!c)return;const{x,i,o}=c.m;D[i]=o;R=R.filter(y=>y!==x);for(const y of R)G[y][i]=voit(y,i)}};
  const refait=i=>{for(const y of R)G[y][i]=voit(y,i)},libres=i=>[...D[i].ids,D[i].eve].filter(x=>x&&!mur.has(x));
  remplit();
  for(let t=0,b=true;b&&t<6;t++){b=false;
   // Déplacer un lieu vers une autre journée, ou l'échanger avec un autre
   for(const i of J)for(const x of libres(i)){if(!libres(i).includes(x))continue;let g=null;const oi=sans(D[i],x),vi=V(i,oi);for(const j of J){if(j===i)continue;const m=vi>-1e8&&mieux(j,D[j],C.B[x]);if(m){const d=vi+m.v-V(i,D[i])-V(j,D[j]);if(d>.3&&(!g||d>g.d))g={d,j,a:oi,b:m.o}}if(j>i)for(const y of libres(j)){const a=mieux(i,oi,C.B[y]),z=a&&mieux(j,sans(D[j],y),C.B[x]);if(z){const d=a.v+z.v-V(i,D[i])-V(j,D[j]);if(d>.3&&(!g||d>g.d))g={d,j,a:a.o,b:z.o}}}}if(g){D[i]=g.a;D[g.j]=g.b;b=true;refait(i);refait(g.j)}}
   // Un lieu sans place ? On en pousse un autre vers une journée plus libre
   for(const y of[...R]){let g=null;for(const i of J)for(const x of libres(i)){const a=mieux(i,sans(D[i],x),C.B[y]);if(!a)continue;for(const j of J){if(j===i)continue;const z=mieux(j,D[j],C.B[x]);if(z){const d=a.v+z.v-V(i,D[i])-V(j,D[j]);if(!g||d>g.d)g={d,i,j,a:a.o,b:z.o}}}}if(g){D[g.i]=g.a;D[g.j]=g.b;R=R.filter(x=>x!==y);b=true;refait(g.i);refait(g.j)}}
   remplit()}
  return{D,R,v:J.reduce((a,i)=>a+V(i,D[i]),0)-R.reduce((a,x)=>a+(1+C.B[x].d/2)*({1:4,'-1':.25}[L.rg?.[x]?.o]||1),0)*1e4}};
 const t0=performance.now(),z={},B_=[[()=>0],[()=>0,1],[x=>C.B[x].d*4],[x=>(z[C.B[x].z]??=Object.keys(z).length)*-6],[x=>-C.B[x].w],[x=>km(C.B[x].p,dodo(L,1)||C.c)*2],[x=>C.B[x].k==='e'?15:0],[x=>-C.B[x].d*4,1]];let top=null;
 for(const b of B_){const e=essai(b);if(!top||e.v>top.v)top=e;if(performance.now()-t0>ms)break}
 // Dernier réglage : le meilleur ordre de chaque journée
 L.days=top.D.map((o,i)=>{if(o.ids.length<2||o.ids.length>6)return o;const K=(o.lock||[]).filter(x=>o.ids.includes(x)&&!rdv(L,x,date(L,i)));let m={o,v:V(i,o)};for(const q of perms(o.ids)){if(!K.every(x=>q.indexOf(x)===o.ids.indexOf(x)))continue;const c={...o,ids:q},v=V(i,c);if(v>m.v+.01)m={o:c,v}}return m.o});
 return[...tous.filter(x=>!peut(x)),...top.R].map(id=>({id,q:J.every(i=>complet(L,C.B[id],date(L,i)))?'complet':!peut(id)?'ferme':C.B[id].k==='e'?'soir':'place'}))}
// Mêmes lieux, mieux répartis. On ne garde la nouvelle version que si rien ne se perd et qu'elle est meilleure.
// plus : lieux à faire entrer en même temps. Rend {min, vois, mis} (minutes de trajet gagnées, voisins réunis, lieux ajoutés), ou null si on ne touche à rien.
function grouper(L,fixe=new Set(),plus=[],ms=900){use(L);if(L.days.length<2)return null;const ids=[...placesOf(L),...plus],J=jumeaux(ids),note=l=>{const r=runs(l),v=l.days.reduce((a,d)=>a+d.ids.filter(x=>d.ids.includes(J[x])).length,0);return{mv:r.reduce((a,x)=>a+x.mv,0),v,s:r.reduce((a,x,i)=>a+(x.ok?rate(l,i,l.days[i],coeur(l.days[i])):-60),0)+v*2}},
 Q={...L,days:structuredClone(L.days)},a=note(L),non=organiser(Q,ids,fixe,ms).map(x=>x.id),b=note(Q),mis=plus.filter(x=>!non.includes(x));if(non.some(x=>!plus.includes(x))||(plus.length?!mis.length:b.s<a.s+2))return null;L.days=Q.days;return{min:Math.round((a.mv-b.mv)/5)*5,vois:b.v-a.v,mis}}
// Un voyage tout neuf n'a encore aucun billet, et ceux du voyage déjà ouvert ne le concernent pas
const reserves=l=>new Set(TR?.legs.includes(l)?placesOf(l).filter(x=>TR.done.includes('b-'+x)):[]);
// À la création, sans faire attendre : on regroupe, puis on rebouche les creux que ça a ouverts
const bienGrouper=l=>{if(l.mien)return l;if(grouper(l,reserves(l),[],450)&&!l.days.some(d=>d.rain))boucher(l);return l};
function regroupe(plus=[]){const l=L(),av=structuredClone(l.days),Q={...l,days:l.days},r=grouper(Q,reserves(l),plus);use(l);
 if(!r)return toast(plus.length?`Pas trouvé de place pour ${enumere(plus.map(x=>C.B[x].n))}, même en changeant les autres jours.`:'Tes journées sont déjà bien regroupées.');
 change('Tes journées sont regroupées',()=>{l.days=Q.days;BILAN={t:TR.id,g:leg,r:{...r,av}}});$('alerte').scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'})}
function bilanGroupe(l,r){const n=Math.round(r.vois/2);return h`<div class="note bil"><div><p><b>Tes journées sont regroupées.</b> ${r.mis.length?`${enumere(r.mis.map(x=>C.B[x].n))} ${r.mis.length>1?'ont':'a'} trouvé une place le ${enumere(r.mis.map(x=>lab(date(l,l.days.findIndex(d=>d.ids.includes(x)||d.eve===x)))))}. `:''}${r.min>=10?`${dur(r.min/60)} de trajets en moins sur le voyage. `:''}${n>0?`${n>1?`${n} duos de lieux voisins se font`:'Deux lieux voisins se font'} maintenant le même jour. `:''}Tes étapes bloquées et tes billets n’ont pas bougé.</p></div><div class="acts"><button type="button" class="b" data-commeavant>Remettre comme avant</button><button type="button" class="q" data-bilan>Fermer</button></div></div>`}
// Combien d'étapes de journée une date peut recevoir, selon ses horaires et le rythme
const placeJour=(L,i)=>{const{a,b}=bounds(L,i);return Math.max(1,Math.min(+L.f.pace,Math.round((Math.min(b,18)-a)/8*L.f.pace)))};
const joursLibres=L=>{use(L);return L.days.map((d,i)=>i).filter(i=>!L.days[i].ids.some(x=>C.B[x]?.exc)&&L.days[i].ids.length<placeJour(L,i))};
// Garde les choix en place et remplit ce qui reste avec nos idées
function completer(L){use(L);const K=L.days.map(d=>d.lock||[]);L.days=L.days.map(d=>({...d,lock:[...d.ids,d.eve].filter(Boolean)}));for(const i of L.days.map((_,i)=>i).sort((a,b)=>L.days[b].ids.length-L.days[a].ids.length)){const av=L.days[i];if(L.mien&&(!deroule(L,i,av).ok||courtJ(L,i)))continue;fill(L,i);const r=run(L,i,L.days[i]);if(!r.ok&&run(L,i,av).ok)L.days[i]=av}boucher(L);L.days=L.days.map((d,i)=>({...d,lock:K[i]}));if(L.mien)rangerTout(L)}

// --- La sélection
// Coché = dans le voyage. On part du planning actuel ; L.tri garde ce qui a été coché ou décoché depuis.
const Tri={
 prevus:l=>new Set(l.days.flatMap(d=>[...d.ids,d.eve]).filter(Boolean)),
 fixes:l=>new Set(l.days.flatMap(d=>[...d.ids,d.eve].filter(x=>x&&(d.lock?.includes(x)||TR.done.includes('b-'+x))))),
 lit(l){const s=this.prevus(l);for(const x of l.tri?.moins||[])s.delete(x);for(const x of l.tri?.plus||[])if(C.B[x])s.add(x);return s},
 change(l){const p=this.prevus(l),t=l.tri;if(!t)return 0;t.plus=t.plus.filter(x=>C.B[x]&&!p.has(x));t.moins=t.moins.filter(x=>p.has(x));if(!t.plus.length&&!t.moins.length)delete l.tri;return l.tri?l.tri.plus.length+l.tri.moins.length:0},
 bascule(l,id){const p=this.prevus(l),t=l.tri??={plus:[],moins:[]},k=p.has(id)?'moins':'plus';t[k]=t[k].includes(id)?t[k].filter(x=>x!==id):[...t[k],id];this.change(l)},
 vide(l){const f=this.fixes(l);l.tri={plus:[],moins:[...this.prevus(l)].filter(x=>!f.has(x))};this.change(l)}};
let BILAN=null;
const nChoix=n=>`${n} activité${n>1?'s':''}`;
// La barre du bas d'Explorer : combien de choix, est-ce que ça tient, et le bouton pour tout organiser
function barreTri(l){const s=Tri.lit(l),n=s.size,mod=Tri.change(l);$('tri').hidden=!mod;if(!mod)return;
 const jours=l.days.map((_,i)=>{const{a,b}=bounds(l,i);return Math.max(0,Math.min(b,18.5)-a-1.25)}),tot=jours.reduce((a,b)=>a+b,0),ps=[...s].map(x=>C.B[x]),pris=ps.filter(p=>p.k!=='e').reduce((a,p)=>a+(p.exc?8:p.d+.45),0),soirs=l.days.filter((_,i)=>bounds(l,i).b>=21).length,e=ps.filter(p=>p.k==='e').length,x=pris/Math.max(1,tot);
 put('tri',h`<div class="w"><p role="status"><b>${n?nChoix(n)+' choisie'+(n>1?'s':''):'Rien de choisi'}</b><span>${!n?'Choisis ce qui te fait envie.':e>soirs?`${e} soirées pour ${soirs} soir${soirs>1?'s':''} : il faudra trier.`:x>1.05?l.mien?'Ça fait beaucoup : on te dira ce qui ne rentre pas.':`C’est plus que tes ${l.f.n} jours : on gardera ce qui tient.`:x>.7?`De quoi bien remplir tes ${l.f.n} jours.`:'Il te reste de la place.'}</span></p><button type="button" class="go" data-orga ${n||l.mien?'':h`disabled`}>${l.mien?'Mettre à jour':h`Organiser<span> mes journées</span>`}</button></div>`)}
// Le bas d'une vignette d'Explorer : ce qui est prévu, et la case à cocher
function choixDe(l,p,s,ou){const on=s.has(p.id),j=ou[p.id];return h`<small class="pv">${j===undefined?on?'À placer':p.ep?'Billets épuisés, revente':'':on?`Prévu ${short(date(l,j)).toLowerCase()}`:'Sera retiré du planning'}</small><button type="button" class="b ch" data-choix="${p.id}" aria-pressed="${on}" aria-label="${p.n}">${on?h`${ic('ok')}Choisi`:h`${ic('plus')}Choisir`}</button>`}
const ouPrevu=l=>{const o={};l.days.forEach((d,i)=>[...d.ids,d.eve].forEach(x=>x&&(o[x]=i)));return o};
function majTri(l,id){const a=document.querySelector(`#grid [data-key="${CSS.escape(id)}"]`),s=Tri.lit(l);if(a){const f=a.contains(document.activeElement);a.classList.toggle('pris',s.has(id));const c=a.querySelector('.cx');if(c)c.innerHTML=out(choixDe(l,C.B[id],s,ouPrevu(l)));if(f)c?.querySelector('button').focus({preventScroll:true})}const f=document.querySelector('[data-f=sel]');if(f)f.textContent=`Mes choix (${s.size})`;outilsTri(l);barreTri(l)}
function outilsTri(l){const s=Tri.lit(l),fx=Tri.fixes(l),t=Tri.change(l);put('trib',h`${[...s].some(x=>!fx.has(x))?h`<button type="button" class="b" data-tri0>Tout décocher</button>`:''}${t?h`<button type="button" class="b" data-triplus>Revenir à mon planning</button>`:''}`)}
function organise(){const l=L();if(l.mien){const{plus=[],moins=[]}=l.tri||{};let r;BILAN=null;change('Ton planning est à jour',()=>{for(const x of moins)enleveAct(l,x);r=metLibres(l,plus.filter(x=>C.B[x]))});if(plus.length)BILAN={t:TR.id,g:leg,m:r};const j=r.mis[0]?.[1]??l.days.findIndex(d=>d.ids.length||d.eve);day=Math.max(0,j);filt='';return location.hash='planning'}
 const ids=[...Tri.lit(l)],fixe=new Set([...Tri.prevus(l)].filter(x=>TR.done.includes('b-'+x)));let non=[];BILAN=null;
 change('Tes journées sont organisées',()=>{non=organiser(l,ids,fixe);delete l.tri});
 BILAN={t:TR.id,g:leg,n:ids.length-non.length,non,vide:joursLibres(l)};const j=l.days.findIndex(d=>d.ids.length||d.eve);if(j>=0)day=j;filt='';location.hash='planning'}
// Le compte rendu, en haut du planning, jusqu'à ce qu'on le ferme
function bilanTri(l){const b=BILAN;if(!b||b.t!==TR.id||b.g!==leg)return'';if(b.b)return bilanBillet(l,b.b);if(b.r)return bilanGroupe(l,b.r);if(b.m)return bilanMien(l,b.m);const M={complet:'complet à tes dates',ferme:'fermé à tes dates',soir:'plus de soirée libre',place:'plus de place'},j=joursLibres(l);
 return h`<div class="note bil"><div><p><b>${b.n>1?`Tes ${b.n} activités sont réparties`:'Ton activité est placée'}${l.f.n>1&&b.n>1?', les plus proches le même jour':''}.</b></p>${b.non.length?h`<p>Sans place : ${b.non.map((x,i)=>h`${i?', ':''}${C.B[x.id].n} (${M[x.q]})`)}.</p>`:''}${j.length?h`<p>Il reste de la place ${j.length===l.f.n?'chaque jour':enumere(j.map(i=>'le '+lab(date(l,i)).split(' ').slice(0,2).join(' ')))}.</p>`:''}</div><div class="acts">${j.length?h`<button type="button" class="go" data-complete>Compléter avec des idées</button>`:''}<a class="b" href="#explorer">Modifier mes choix</a><button type="button" class="q" data-bilan>Fermer</button></div></div>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-choix],[data-tri0],[data-triplus],[data-orga],[data-complete],[data-bilan],[data-regroupe],[data-commeavant]');if(!a||!TR)return;const x=a.dataset,l=L();
 if(x.choix){const fx=Tri.fixes(l);if(fx.has(x.choix))return toast(C.B[x.choix]?.moi?'C’est ton étape : retire-la depuis le planning.':TR.done.includes('b-'+x.choix)?'Déjà réservé : cette étape reste dans ton planning.':'Étape bloquée. Débloque-la dans le planning pour l’enlever.');Tri.bascule(l,x.choix);save();majTri(l,x.choix);if($('fiche').open)$('fiche').close();if(a.closest('#grand')){carteLieu(x.choix);$('glieu').querySelector('[data-choix]')?.focus()}return}
 if('tri0'in x){Tri.vide(l);save();return explorer()}
 if('triplus'in x){delete l.tri;save();return explorer()}
 if('orga'in x){a.disabled=true;a.textContent='On organise...';return setTimeout(organise,60)}
 if('bilan'in x){BILAN=null;return draw()}
 if('commeavant'in x){const av=BILAN?.r?.av;BILAN=null;return av&&change('Planning d’avant remis',()=>{l.days=av})}
 if('regroupe'in x){const t=[...a.childNodes];a.disabled=true;a.textContent='On regroupe...';return setTimeout(()=>{regroupe(x.regroupe?x.regroupe.split(','):[]);if(a.isConnected){a.disabled=false;a.replaceChildren(...t)}},60)}
 if('complete'in x){a.disabled=true;a.textContent='On complète...';return setTimeout(()=>{BILAN=null;change('Tes journées sont complétées',()=>completer(l))},60)}});
