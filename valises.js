// Les valises, le premier jour. Un hôtel les garde souvent, un appartement presque jamais : ça change l'heure à laquelle on peut vraiment sortir.
// f.sac : g = on me les garde, a = j'attends les clés, c = consigne, l = juste un sac. Absent : on ne l'a pas encore demandé.
const SACS=[['g','On me les garde'],['a','J’attends les clés'],['c','En consigne'],['l','Juste un sac']];
// Un hôtel garde les bagages. Dans un appartement ou chez quelqu'un, on part du plus prudent.
const sacDef=log=>{const x=log?.[0];return!x||x.b!==undefined||/h[oô]tel|hostel|auberge/i.test(x.n)?'g':'a'};
const consigne=(l,x)=>maps(`luggage storage ${x.hot?x.adr||x.n:x.n}, ${C.n}`);
const boutonsSac=(l,v)=>h`<div class="sacs" role="group" aria-label="Tes valises en attendant les clés">${SACS.map(([k,n])=>h`<button type="button" data-sac="${k}" aria-pressed="${l.f.sac===k}"><b>${n}</b><small>Libre vers ${fmt(tSac(k,v.a,v.ci))}</small></button>`)}</div>`;
let SACO=false,SACD=null;// choix ouvert, et ce qui a bougé la dernière fois
// Le message ne vaut que pour cette première journée : dès qu'elle change, il s'efface
const signeV=l=>[TR.id,leg,l.f.sac,l.f.arr,...l.days[0].ids,l.days[0].eve].join();
const heuresV=x=>x<1?`${Math.round(x*60)} min`:dur(Math.round(x*4)/4);
// Ce qu'on écrit dans le planning, juste après l'arrivée. r : la journée déroulée. Rend null si rien de plus à dire.
function motValise(l,r,rentre){const v=valise(l);if(!v||!v.m&&!v.tot)return null;const ou=lienLit(v.x),ci=fmt(v.ci),part=fmt(v.t),change_=v.tot?h` <button type="button" class="lnk" data-sacs aria-expanded="${SACO}">${SACO?'Fermer':'Changer'}</button>`:'',
  dit=SACD&&SACD.s===signeV(l)?h`<p class="meta">${SACD.x}</p>`:'',suite=h`${SACO&&v.m?boutonsSac(l,v):''}${dit}`;
 if(!v.m)return{n:`Et tes valises avant ${ci} ?`,x:'Le logement n’est pas prêt avant. Dis-nous comment tu fais, on cale ta première journée dessus.',apres:boutonsSac(l,v)};
 if(v.m==='l')return{n:'Juste un sac',x:h`Rien à déposer, tu pars te balader tout de suite. Les clés sont prêtes à ${ci}.${change_}`,apres:suite};
 if(v.m==='g')return{n:'Dépose tes valises',x:h`20 min à ${ou}. Tu repars vers ${part}, et tu prends les clés en rentrant, à partir de ${ci}.${change_}`,apres:suite};
 if(v.m==='c')return{n:'Valises en consigne',x:h`30 min près de ${ou}, et tu repars vers ${part}. ${rentre?`Prends-en une ouverte jusqu’à ${fmt(rentre)}. `:''}${v.fixe?`On a prévu ça parce que tu as ${C.B[v.fixe[0]].n} à ${fmt(v.fixe[1][1])}, avant les clés. `:''}${ext(consigne(l,v.x),'Trouver une consigne','')}${change_}`,apres:suite};
 if(v.m==='a')return{n:'Tu attends les clés',x:h`${cap(heuresV(v.att))} dans le quartier avec tes valises, le temps de manger et de souffler. On ne prévoit pas de visite avant.${change_}`,
  apres:h`${v.att>=2.5&&!SACO?h`<button type="button" class="b lbt" data-sac="c">Sortir dès ${fmt(tSac('c',v.a,v.ci))} avec une consigne</button>`:''}${suite}`,cle:{t:v.ci,n:h`Tu prends les clés`,x:h`30 min pour poser tes valises à ${ou}. Tu repars vers ${part}, les mains libres.`}};
 return{n:'Tu prends les clés',x:h`30 min pour poser tes valises à ${ou}. Tu repars vers ${part}, les mains libres.`,apres:dit}}
// On change d'avis : la première journée se recale, et on dit ce qui a bougé
function metSac(m){const l=L();if(l.f.sac===m){SACO=false;return draw()}use(l);const a0=bounds(l,0).a,av=new Set([...l.days[0].ids,l.days[0].eve]);let q=[],plus=[];SACO=false;
 change('Première journée recalée',()=>{l.f.sac=m;use(l);q=caleArrivee(l,a0-bounds(l,0).a);plus=[...l.days[0].ids,l.days[0].eve].filter(x=>x&&!av.has(x));
  const N=x=>C.B[x].n,ail=q.filter(([,j])=>j>=0),non=q.filter(([,j])=>j<0),t=[...ail.map(([x,j])=>`${N(x)} passe au ${lab(date(l,j))}.`),non.length?`${enumere(non.map(([x])=>N(x)))} ne ${non.length>1?'rentrent':'rentre'} plus : ${non.length>1?'tu les retrouves':'tu le retrouves'} dans Explorer.`:'',plus.length?`On a ajouté ${enumere(plus.map(N))}.`:''].filter(Boolean).join(' ');SACD=t?{s:signeV(l),x:t}:null})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-sac],[data-sacs]');if(!a||!TR)return;if('sacs'in a.dataset){SACO=!SACO;draw();return document.querySelector(SACO?'.sacs button':'[data-sacs]')?.focus({preventScroll:true})}metSac(a.dataset.sac)});
// Les voyages déjà faits : quand on arrive après l'heure des clés, on compte le temps de poser ses affaires, si la journée le permet
function sacAuto(t){for(const l of t.legs){if(l.f.sac||!l.days?.length)continue;use(l);const v=valise(l);if(!v||v.tot)continue;l.f.sac='g';if(!run(l,0,l.days[0]).ok)delete l.f.sac}}
