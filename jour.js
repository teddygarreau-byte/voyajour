// Le jour J : où on en est, à quelle heure partir, et l’itinéraire en un geste.
// Transforme une journée déroulée en moments : départ, arrivée, fin.
function moments(r,l,i){const V=VILLES[l.city],M=[],S=sun(V,date(l,i));let tr=null;const va=i?null:valise(l);
 if(va?.m&&va.m!=='l'){const cle=va.m==='a'||va.m==='k';M.push({k:'valise',n:cle?'Prends les clés':va.m==='g'?'Dépose tes valises':'Valises en consigne',t:cle?Math.max(va.a,va.ci):va.a,fin:va.t,tr:null,s:cle?`Pose tes valises à ${va.x.n}, puis tu repars les mains libres`:va.m==='g'?`${va.x.n} te les garde, les clés sont prêtes à ${fmt(va.ci)}`:`Près de ${va.x.n}, les clés sont prêtes à ${fmt(va.ci)}`,p:va.x.p,ou:va.x.hot?ouDort(va.x,V.n):''})}
 for(const o of r.out){if(o.tr){if(o.tr.exc===2)M.push({k:'retour',n:'Retour en ville',t:null,tr:o.tr,p:null});else tr=o.tr;continue}
  if(o.p)M.push({k:'visite',id:o.p.id,ph:ph(vueA(o.p.id,o.t,S,o.p.d)),n:o.p.n,x:o.p.x,p:o.p.p,t:o.t,fin:o.t+o.p.d,tr,s:rdv(l,o.p.id,date(l,i))?`Billet à ${fmt(rdv(l,o.p.id,date(l,i)))}, ${dur(o.p.d)} sur place`:`${dur(o.p.d)}, ${price(o.p)}`,ou:ouLieu(o.p,V),book:o.p.book});
  else if(o.free!==undefined){if(o.fin)continue;const n=o.lit===0&&o.lib==='soir'?nuit(l,i):null;M.push({k:'libre',ix:r.out.indexOf(o),n:n?'Temps libre à ton logement':'Temps libre',t:o.t,fin:o.t+o.free,tr,s:o.lib==='midi'?'Pour manger où tu veux et souffler':o.lib==='soir'?'Pour dîner où tu veux et te poser':'Pour souffler ou flâner',p:tr&&n?.p,ou:tr&&n?.hot?ouDort(n,V.n):''})}
  else if(o.home){const n=nuit(l,i);M.push({k:'retour',n:n?n.n:'Retour à ton logement',p:n?.p,t:o.t+o.home.m/60,fin:o.t+o.home.m/60,tr:o.home,s:'Fin de la journée',ou:n?.hot?ouDort(n,V.n):''})}
  if(o.p||o.free!==undefined)tr=null}
 return M.filter(m=>m.t!==null)}
// Un lieu, tel que Google Maps le reconnaît : son nom et sa ville. Une étape à soi : son adresse, ou le point trouvé.
const ouLieu=(p,V=C)=>p.moi?p.adr&&!/[qsrm]/.test(p.ap||'')?p.adr+', '+V.n:p.p.join(','):p.n+', '+V.n;
// L'itinéraire d'un point à l'autre, avec le bon moyen de transport. Sans départ, Google Maps part d'où l'on est.
const itin=(de,vers,k='',V=C)=>vers?`https://www.google.com/maps/dir/?api=1${de?`&origin=${encodeURIComponent(de)}`:''}&destination=${encodeURIComponent(vers)}&travelmode=${k==='à pied'?'walking':/voiture|taxi/.test(k)||V.car&&k!=='à pied'?'driving':'transit'}`:'';
const versMaps=(m,V)=>itin('',m.ou||(m.p?m.p.join(','):''),m.tr?.h||'',V);
// Pour chaque ligne d'une journée déroulée : d'où l'on part, où l'on va, et comment
function chemins(l,i,r){const lit=x=>x?ouDort(x,C.n):'',n1=lit(nuit(l,i));let de=lit(i?nuit(l,i-1):nuit(l,0)),k='';return r.out.map((o,j)=>{const x={de};
  if(o.p){x.vers=ouLieu(o.p);x.k=k||'à pied';x.n=o.p.n;de=x.vers;k=''}else if(o.home){x.vers=n1;x.k=o.home.h}
  else if(o.tr){const s=r.out.slice(j+1).find(y=>y.p)?.p,fin=o.tr.lit||o.tr.exc===2;x.vers=fin?n1:s?ouLieu(s):'';x.n=fin?'ton logement':s?.n;x.k=k=o.tr.h;if(fin){de=n1;k=''}}
  return x})}
const attente=h=>{const m=Math.round(h*60);return m<1?'maintenant':m<60?`dans ${m} min`:`dans ${dur(m/60)}`};
// Où on en est à l’heure t. k : première étape encore à faire, si on a pris de l’avance.
function etat(M,t,k=0){let i=M.findIndex((m,j)=>j>=k&&m.fin>t+1e-6);if(i<0)return{fini:1};const m=M[i],dep=m.t-(m.tr?m.tr.m/60:0);return{i,m,dep,pos:t>=m.t&&k<=i?'la':t>=dep?'route':'avant'}}
function carteJour(M,V,t,k,o={}){const e=etat(M,t,k);if(e.fini||!M.length)return h`<div class="jj fin"><div class="jt"><p class="kind">${o.apercu?'Aperçu du jour J':'Aujourd\'hui'}</p><h3>${M.length?'Journée terminée':'Rien de prévu aujourd’hui'}</h3><p>${o.demain||'Profite de ta soirée.'}</p>${o.apercu?h`<div class="acts"><button type="button" class="b" data-jj="0">Revoir depuis le début</button><button type="button" class="q" data-jj="x">Fermer l’aperçu</button></div>`:''}</div></div>`;
 const{i,m,dep,pos}=e,su=M.slice(i+1,i+4),tr=m.tr,ret=(pos==='la'||m.k==='libre')&&M[i+1],dn=ret&&ret.t-(ret.tr?ret.tr.m/60:0);
 const tit=o.apercu?`Aperçu du jour J, étape ${i+1} sur ${M.length}`:pos==='la'?`En ce moment, il est ${fmt(t)}`:pos==='route'?`En route, il est ${fmt(t)}`:`Prochaine étape, il est ${fmt(t)}`;
 const libre=m.k==='libre',dit=libre&&!tr&&pos!=='la'?h`De <b>${fmt(m.t)}</b> à <b>${fmt(m.fin)}</b>.${ret?` Ensuite, départ à ${fmt(dn)} pour ${ret.n}.`:''}`:libre&&pos==='la'&&!o.apercu?h`Rien de prévu jusqu’à <b>${fmt(m.fin)}</b>${ret?`. Ensuite, ${ret.n}`:''}.`:pos==='la'&&!o.apercu?h`Tu y es jusqu’à <b>${fmt(m.fin)}</b>${ret?ret.k==='libre'?h`. Ensuite, du temps libre jusqu’à ${fmt(ret.fin)}.`:h`. Ensuite, départ à ${fmt(dn)} pour ${ret.n}.`:'.'}`:pos==='route'&&!o.apercu?h`Arrivée prévue à <b>${fmt(m.t)}</b>${tr?`, ${tr.m} min ${tr.h}`:''}.`:h`Pars à <b>${fmt(dep)}</b>${o.apercu?'':` (${attente(dep-t)})`}${tr?`, ${tr.m} min ${tr.h}`:', c’est à côté'}. Sur place à ${fmt(m.t)}.`;
 const va=pos==='la'&&!o.apercu&&ret?ret:m;
 return h`<div class="jj">${m.ph?h`<div class="vue">${img(m.ph,{lazy:false})}</div>`:''}<div class="jt"><p class="kind">${tit}</p><h3>${m.n}</h3><p class="gd_">${dit}</p><p class="meta">${m.s}</p>
 <div class="acts">${ext(versMaps(va,V),h`${ic('cap')}${va===m?'Y aller':'Aller à la suite'}`,'go')}<button type="button" class="b" data-jj="${i+1}">${o.apercu?'Étape suivante':pos==='la'?libre?'Passer à la suite':'J\'ai fini ici':'Passer cette étape'}</button>${m.book&&C.B[m.id]&&!estPris(C.B[m.id])?boutonBillet(C.B[m.id],'b'):''}${libre&&m.fin-m.t>=.7?h`<button type="button" class="b" data-libre="${m.ix}" data-va>${ic('bous')}Une idée tout près</button>`:''}${o.apercu?h`<button type="button" class="q" data-jj="x">Fermer l’aperçu</button>`:k?h`<button type="button" class="q" data-jj="0">Reprendre à l’heure</button>`:h`<button type="button" class="q" data-jj="late">${ic('heure')}Je suis en retard</button>`}</div></div>
 ${su.length?h`<ol class="js" aria-label="La suite">${su.map(s=>h`<li><time>${fmt(s.t)}</time><span>${s.n}</span></li>`)}</ol>`:''}</div>`}
// Le voyage par rapport à aujourd’hui : {leg, day} s’il est en cours, sinon le nombre de jours restants.
function situe(t){for(let g=0;g<t.legs.length;g++){const l=t.legs[g],tz=VILLES[l.city]?.tz||'Europe/Paris',a=maintenant(tz).iso,k=diffD(l.f.start,a);if(k>=0&&k<l.f.n)return{leg:g,day:k,iso:a}}const d=diffD(today(),t.legs[0].f.start);return d>0?{dans:d}:{passe:1}}
// Les dates en une ligne, pour le téléphone : « 29 déc. au 2 janv. »
const courtTxt=t=>{const a=dt(t.legs[0].f.start),z=dt(date(t.legs.at(-1),t.legs.at(-1).f.n-1)),j=d=>d.getUTCDate()===1?'1er':d.getUTCDate(),m=d=>MC[d.getUTCMonth()];return a.getTime()===z.getTime()?`${j(a)} ${m(a)}`:`${j(a)}${m(a)===m(z)?'':' '+m(a)} au ${j(z)} ${m(z)}`};
const situeTxt=t=>{const s=situe(t),n=t.legs.reduce((a,l)=>a+l.f.n,0);if(s.dans)return s.dans===1?'départ demain':`départ dans ${s.dans} jours`;if(s.passe)return'';const k=t.legs.slice(0,s.leg).reduce((a,l)=>a+l.f.n,0)+s.day+1;return`jour ${k} sur ${n}`};
