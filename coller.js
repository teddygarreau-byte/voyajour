// Coller sa liste d'un coup : on lit des notes écrites n'importe comment, on reconnaît les jours et les lieux, et le voyageur vérifie avant que ça entre dans son planning.
// Rien ne sort de l'appareil, sauf quand on demande l'adresse d'un endroit que le guide ne connaît pas.

// --- Lire les jours, les heures, les petits mots
const JSEM=[['dimanche','dim','sunday','sun'],['lundi','lun','monday','mon'],['mardi','mar','tuesday','tue'],['mercredi','mer','wednesday','wed'],['jeudi','jeu','thursday','thu'],['vendredi','ven','friday','fri'],['samedi','sam','saturday','sat']];
const MOIS_L=[['janvier','janv','jan','january'],['fevrier','fevr','fev','february','feb'],['mars','march'],['avril','avr','april','apr'],['mai','may'],['juin','june','jun'],['juillet','juil','july','jul'],['aout','august','aug'],['septembre','sept','sep','september'],['octobre','oct','october'],['novembre','nov','november'],['decembre','dec','december']];
const RX_S=JSEM.flat().sort((a,b)=>b.length-a.length).join('|'),RX_M=MOIS_L.flat().sort((a,b)=>b.length-a.length).join('|');
// Sans accents, lettre pour lettre : les positions restent celles du texte d'origine
const nu=s=>[...s].map(c=>{const x=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘`]/g,"'").replace(/\u00a0|\u202f/g,' ');return x.length===c.length?x:c}).join('');
const RX_D1=new RegExp(`^(?:le |du |pour le |on |the )?(?:(${RX_S})\\.?,? (?:le |the )?)?(\\d{1,2})(?:er|st|nd|rd|th)? (?:of )?(${RX_M})\\b\\.?(?: 20\\d\\d)?`),RX_D1b=new RegExp(`^(?:the )?(?:(${RX_S})\\.?,? )?(${RX_M})\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b(?! ?h)(?:,? 20\\d\\d)?`),RX_D2=new RegExp(`^(?:le |du |pour le )?(?:(${RX_S})\\.?,? )?(\\d{1,2})[/.](\\d{1,2})(?:[/.](?:20)?\\d\\d)?\\b`),RX_D3=new RegExp(`^(?:le |ce |pour le )?(${RX_S})\\b\\.?(?: (?:le )?(\\d{1,2})(?:er)?(?! ?(?:h|:\\d|/|min|\\d))\\b)?`);
const RANG_J=['premier','deuxieme','troisieme','quatrieme','cinquieme','sixieme','septieme','huitieme','neuvieme','dixieme'];
// Un jour écrit au début de s. Rend {n: ce qu'il occupe, j: son numéro dans le voyage, ou -1 s'il n'en fait pas partie, d: comment il est écrit}
function lisJour(l,s,suite=-1){const t=nu(s),D=l.days.map((_,i)=>{const x=dt(date(l,i));return{d:x.getUTCDate(),m:x.getUTCMonth(),s:x.getUTCDay()}}),par=(d,m)=>D.findIndex(x=>x.d===d&&(m===undefined||x.m===m)),rend=(m,j)=>({n:m[0].length,j,d:s.slice(0,m[0].length).trim()});let m;
 if(m=RX_D1.exec(t))return rend(m,par(+m[2],MOIS_L.findIndex(x=>x.includes(m[3]))));
 if(m=RX_D1b.exec(t))return rend(m,par(+m[3],MOIS_L.findIndex(x=>x.includes(m[2]))));
 if((m=RX_D2.exec(t))&&+m[2]<32&&+m[3]>0&&(+m[3]<13||+m[2]<13&&+m[3]<32))return rend(m,+m[3]<13?par(+m[2],+m[3]-1):par(+m[3],+m[2]-1));
 if(m=/^(?:j|jour|day|jours) ?\+? ?(\d{1,2})\b(?! ?h)/.exec(t))return rend(m,+m[1]>=1&&+m[1]<=l.f.n?+m[1]-1:-1);
 if(m=/^(?:le )?(?:dernier jour|last day|jour du depart|jour de depart)\b/.exec(t))return rend(m,l.f.n-1);
 if(m=/^(?:le |jour )?(?:jour d'arrivee|jour de l'arrivee)\b/.exec(t))return rend(m,0);
 if((m=/^(?:le )?(?:(\d{1,2})(?:er|e|eme) jour|([a-z]+) jour)\b/.exec(t))&&(m[1]||RANG_J.includes(m[2]))){const k=m[1]?+m[1]-1:RANG_J.indexOf(m[2]);return rend(m,k<l.f.n?k:-1)}
 if(m=RX_D3.exec(t)){const k=JSEM.findIndex(x=>x.includes(m[1]));if(m[1].length<4&&!m[2]&&!/^\.?\s*(?:[:\-–—,]|$)/.test(t.slice(m[0].length)))return null;if(m[2])return rend(m,par(+m[2]));const L=D.map((x,i)=>x.s===k?i:-1).filter(i=>i>=0);return rend(m,L.find(i=>i>suite)??L[0]??-1)}
 if((m=/^(?:le )?(\d{1,2})(?:er)?(?= ?(?::|-|–|—|$))(?!:\d)/.exec(t))&&par(+m[1])>=0)return rend(m,par(+m[1]));
 if((m=/^le (\d{1,2})(?:er)?(?=[ ,])(?! ?(?:h\b|h\d|:|\/|min|e |eme|ans))/.exec(t))&&par(+m[1])>=0)return rend(m,par(+m[1]));
 return null}
const RX_MO=/^(?:(?:le |la |au |dans la |dans l'|en |l'|in the |ce )?(debut de matinee|fin de matinee|matinee|matin|morning|debut d'apres[- ]?midi|fin d'apres[- ]?midi|apres[- ]?midi|aprem|afternoon|midi|lunch|noon|fin de journee|debut de soiree|soiree|soir|evening|tonight|nuit|night))\b/;
const quelMo=x=>/mat|morn/.test(x)?'matin':/apres|aprem|after/.test(x)?'aprem':/midi|lunch|noon/.test(x)?'midi':'soir';
// Des mots de titre : « Itinéraire Londres », « Programme du séjour »
const TITRE_=new Set('itineraire itinerary programme program planning plan voyage trip sejour vacances weekend week end city break liste list todo do things idees idee a faire visiter notes note jours jour days day nuits note mon ma mes notre nos de du des d le la les l en au aux pour et and my our the to'.split(' '));
const estTitre=(l,t)=>{const v=new Set([l.city.split('~')[0],...plat(C.n).split(' '),...plat(C.pays||'').split(' '),'london','rome','roma','venice','lisbon','barcelona','new','york']),m=plat(t).split(' ').filter(Boolean);return!m.length||m.every(x=>TITRE_.has(x)||v.has(x)||/^\d+$/.test(x))};
// Le trajet et le logement ne sont pas des activités : le site s'en occupe déjà
const RX_VOY=/^(?:(?:mon |notre |le |la |les |l'|un )?(?:vol|avion|flight|eurostar|train|thalys|bus de nuit|ferry|check ?in|check ?out|hotel|airbnb|logement|appart|appartement|auberge|valises?|bagages|transfert|aeroport|gare|retour|arrivee|depart|decollage|atterrissage|retour maison)\b)/;
const RX_MANGE=/^(?:(?:un |une |le |la |du |petit )?(?:resto|restaurant|restau|dejeuner|dejeuner|dej|diner|lunch|dinner|brunch|petit[- ]dej(?:euner)?|breakfast|manger|gouter|repas|souper))\b/;
// Ce qui sépare deux activités
const COUPE_F=/\s*(?:[;|•·]|\s\+\s?|\+\s|→|➔|➜|⇒|=+>|-+>|>+|\s[-–—]\s|…|\.{3,})\s*|\s+(?:puis|ensuite|then)\s+(?:on va (?:a |au |à )?)?|,\s+(?:puis |et |ensuite )?|,(?=[^\d\s])/i;

// --- Une activité écrite : ce qu'on en tire, à part son nom
function lisDetails(l,s,det){const x={t:s},tout=nu(s+' '+det.join(' ')),D=nu(det.join(' ; '));let c=s,m;
 const ote=re=>{const y=re.exec(nu(c));if(!y)return null;c=(c.slice(0,y.index)+' '+c.slice(y.index+y[0].length)).replace(/\s+/g,' ').trim();return y};
 if(/\b(?:non|pas|pas encore|a) (?:re)?reserve/.test(tout)){}else if(/\b(?:deja )?reservee?s?\b(?!r)|\bbillets? (?:pris|ok|achetes?)|\bresa (?:faite|ok)|\bbooked\b|\btickets? (?:ok|pris|booked)/.test(tout))x.bi=1;
 if(/si (?:on a |j'ai |y'?a |il y a )?(?:le |du )?temps|si possible|optionnel|facultatif|peut[- ]etre|eventuellement|(?:^|[\s(])a voir\s*[)?]*$|\bmaybe\b|if time/.test(tout)||/\?\s*$/.test(s))x.o=-1;else if(/indispensable|obligatoire|absolument|must|a ne pas (?:rater|louper|manquer)|!{2,}|\bimportant/.test(tout))x.o=1;
 for(const re of[/[,(-]?\s*\bsi (?:on a |j'ai |y'?a |il y a )?(?:le |du )?temps\b/,/\bsi possible\b/,/\b(?:optionnel|facultatif|peut[- ]etre|eventuellement|indispensable|obligatoire|absolument|deja reservee?s?|reservee?s?(?!r)|a reserver(?: en avance| a l'avance)?|reserver(?: en avance| a l'avance)?|billets? (?:pris|ok)|must see|must)\b/,/[?!]+\s*$/])ote(re);
 // Une date ou une heure glissée dans la phrase ou dans la parenthèse ne vaut que pour cette activité
 const jourDans=t=>{const n=nu(t),re=new RegExp(`(?:^|[\\s(])((?:le )?(?:(?:${RX_S}) )?\\d{1,2}(?:er)? (?:${RX_M})\\b|(?:le )?\\d{1,2}/\\d{1,2}\\b|(?:le )?(?:${JSEM.map(y=>y[0]+'|'+y[2]).join('|')})\\b(?: \\d{1,2}\\b(?! ?h))?|le \\d{1,2}(?:er)?\\b(?! ?h))`),y=re.exec(n);if(!y)return null;const i=y.index+y[0].length-y[1].length,z=lisJour(l,t.slice(i));return z?{...z,i,L:Math.max(z.n,y[1].length)}:null};
 const sj=jourDans(c);if(sj){x.j=sj.j;x.jd=sj.d;c=(c.slice(0,sj.i)+' '+c.slice(sj.i+sj.L)).replace(/\s+/g,' ').replace(/^[\s,:.-]+|[\s,:-]+$/g,'')}else for(const d of det){const y=jourDans(d);if(y){x.j=y.j;x.jd=y.d;break}}
 // Heures et durées
 const RH=/(?:(a|vers|des|pour|from|at|de)\s+)?\b(\d{1,2}) ?(?:h|:|heures?\b)(?: ?([0-5]\d)\b)?(?: ?(am|pm)\b)?(?: ?(?:-|a|–|to) ?(\d{1,2}) ?(?:h|:)(?: ?([0-5]\d)\b)?)?/,RP=/(?:(at|from|a|vers)\s+)?\b(\d{1,2})(?::([0-5]\d))? ?(am|pm)\b/,RM=/\b(\d{2,3}) ?(?:min|mn|minutes?)\b/;
 const prend=(t,par)=>{let y=RP.exec(t);if(y){x.h=(+y[2]%12)+(y[4]==='pm'?12:0)+(+y[3]||0)/60;return y}if(y=RM.exec(t)){x.d=+y[1]/60;return y}if(y=RH.exec(t)){const v=+y[2]+(+y[3]||0)/60;if(v>24)return null;if(!y[1]&&v<7&&!y[5]){x.d=v;return y}if(par&&!y[1]&&v<=8&&!y[3]&&/pendant|environ|~|duree/.test(t)){x.d=v;return y}x.h=v;if(y[5]){const f=+y[5]+(+y[6]||0)/60;if(f>v&&f-v<=8)x.d=f-v}return y}return null};
 for(let k=0;k<2;k++){const y=prend(nu(c));if(!y)break;c=(c.slice(0,y.index)+' '+c.slice(y.index+y[0].length)).replace(/\s+/g,' ').trim()}if(x.h===undefined||x.d===undefined){const a={h:x.h,d:x.d};let t=D;for(let k=0;k<2;k++){const y=prend(t,1);if(!y)break;t=t.replace(y[0],' ')}if(a.h!==undefined)x.h=a.h;if(a.d!==undefined)x.d=a.d}
 c=c.replace(/^[\s:,.;\-–—>+]+|[\s:,;\-–—>+(]+$/g,'').replace(/\s+(?:à|a|vers|le|dès|de|du|pour|at|on|et)$/i,'').trim();x.c=c;
 if(m=/(?:^|\s)(?:le |en |dans la |dans l'|en debut d'|en fin d'|en debut de |en fin de |au |in the )?(coucher d[eu] soleil|sunset|debut de matinee|fin de matinee|matinee|matin|apres[- ]?midi|aprem|fin de journee|debut de soiree|soiree|soir)\s*$/.exec(nu(c+' '+det.join(' ')).trim())||/^(?:le |en |ce |au |l'|dans l'|dans la |the |in the )?(soiree|soir|matinee|matin|aprem|apres[- ]?midi|morning|afternoon|evening)\b[ :,]/.exec(nu(c))){x.mo=/coucher|sunset/.test(m[1])?'':quelMo(m[1]);const q=nu(c),k=q.lastIndexOf(m[1]);if(k>=0&&!/\b(?:de|du|d')\s*(?:l'|la |le )?$/.test(q.slice(0,k)))x.cm=(c.slice(0,k).replace(/(?:^|\s)(?:le|en|ce|au|the|dans la|dans l['’]|l['’]|en début d['’]|en fin d['’]|en début de|en fin de|au|in the)\s*$/i,'')+' '+c.slice(k+m[1].length)).replace(/\s+/g,' ').replace(/^[\s:,]+|[\s:,]+$/g,'').trim()}
 return x}
// Le nom d'une étape à soi : tel qu'il est écrit, sans les petits mots du début
const nomPropre=s=>cap(str(s.replace(/^(?:on va (?:au|à la|à|aux)|aller (?:au|à la|à|aux|voir)|visite(?:r)? (?:de la |du |des |de l['’]|de |le |la |les |l['’])?|voir (?:le |la |les |l['’])?|passer (?:par|devant|au|à la|à) |faire (?:un tour (?:à|au|dans) |du |de la |le |la |les )?|arrêt (?:à|au) |petit tour (?:à|au|dans) )\s*/i,'')||s,60));

// --- Toute la liste. Rend {L:[activités], laisse:[ce qui n'en est pas]}
// Une activité : {t: ce qui est écrit, j: son jour ou -1, jd: la date hors voyage, C: les lieux possibles, k: celui qu'on propose, nom, m, h, d, o, bi, rep, soi}
function lisListe(l,texte){use(l);const L_=[],laisse=[];let j=-1,mo='',dern=-1,hors='';
 const P=String(texte).slice(0,12e3).replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200d\ufe0f\u20e3]/gu,' ').replace(/\t/g,' ').replace(/<[^<>\n]{1,40}>/g,' ').replace(/https?:\/\/\S+/g,x=>x.replace(/[,;>|]/g,'')).split(/\r?\n|\u2028/);
 const memo=new Map(),sur=t=>{if(!memo.has(t))memo.set(t,reconnait(l,t)[0]);return memo.get(t)},cle=x=>x?.p?.id||(x?.r?'r'+x.r.r:'');
 // Un morceau : un seul lieu, ou plusieurs à la suite ?
 const coupe=t=>{t=t.trim();if(!t)return[];const a=sur(t);if(a?.s>=.93){const v=COUPE_F.test(t)?t.split(COUPE_F).filter(Boolean).map(sur):[];if(!(v.length>1&&v.every(x=>x?.s>=.93)&&new Set(v.map(cle)).size===v.length))return[t]}if(COUPE_F.test(t))return t.split(COUPE_F).flatMap(x=>x?coupe(x):[]);
  const F=t.split(/\s+(?:et|and|&)\s+(?:(?:la|le|les|l['’])\s*)?|\s*\/\s*|\s+et\s+on\s+|\s+avec\s+/i).filter(Boolean);if(F.length>1&&F.length<6){const S=F.map(sur);if(S.filter(x=>x?.s>=.8).length>=(F.length>2?2:1)&&new Set(S.map(cle)).size>1&&!(a?.s>=.7&&S.every(x=>!x||cle(x)===cle(a)||x.s<.8)))return F.flatMap(coupe)}
  // Deux lieux collés l'un à l'autre
  const w=t.split(/\s+/);if(w.length>1&&w.length<9)for(let k=w.length-1;k>0;k--){const x=w.slice(0,k).join(' '),y=w.slice(k).join(' '),A=sur(x),B=sur(y);if(A?.s>=.93&&B?.s>=.93&&cle(A)!==cle(B)&&mots_(x).length&&mots_(y).length)return[x,...coupe(y)]}
  return[t]};
 const un=(t,o={})=>{let det=[];const s=t.replace(/\u0001(\d+)\u0001/g,(_,k)=>{det.push(o.det[+k]);return' '}).replace(/\s+/g,' ').trim(),brut=str(t.replace(/\u0001(\d+)\u0001/g,(_,k)=>`(${o.det[+k].trim()})`),120).replace(/^[\s:,.;\-–—>+]+/,'');
  if(!plat(s))return;if(/^(?:https?:)?\/\/|\bwww\.|^[\w.-]+\.(?:com|fr|gl|org|net)\b/i.test(s))return laisse.push(brut);const n=nu(s);if(RX_VOY.test(n)&&!(sur(s)?.s>=.93))return laisse.push(brut);
  const x=lisDetails(l,s,det);if(!plat(x.c)||estTitre(l,x.c)&&!(sur(x.c)?.s>=.93))return laisse.push(brut);
  let mange=RX_MANGE.test(nu(x.c));
  // « ou » : plusieurs possibilités, on propose celle qui colle le mieux au jour
  const jr=x.j??j,alt=x.c.split(/\s+(?:ou bien|ou alors|ou|or)\s+/i).filter(y=>plat(y)),noms=[...new Set([x.c,...(x.cm&&!(sur(x.c)?.s>=.93)?[x.cm]:[]),...(alt.length>1?alt:[])])];
  let R=[];for(const y of noms)for(const z of reconnait(l,y).slice(0,6))R.push({...z,y});const vu=new Map();for(const z of R){const k=cle(z),a=vu.get(k);if(!a||z.s>a.s)vu.set(k,z)}R=[...vu.values()];
  const ouv=z=>z.r?1:(jr>=0?[jr]:l.days.map((_,i)=>i)).some(i=>ouvertJ(l,z.p,i))?1:0,bon=z=>z.s>=.7,note=z=>(bon(z)?10:0)+(alt.length>1?Math.min(4,z.t)*1.2:0)+z.s*3+ouv(z)*(alt.length>1?3:.35)+(z.r?-.2:0);
  R.sort((a,b)=>note(b)-note(a));const g=R[0]&&bon(R[0])?0:-1;
  // Un repas nommé chez quelqu'un d'inconnu reste un repas, pas le quartier d'à côté
  const q=mange&&R[g]&&R[g].s<.9?-1:g,nom=nomPropre(x.cm||x.c),pick=R.filter((z,i)=>i===q||z.s>=(alt.length>1?.6:.5)).slice(0,5);
  let m=x.mo==='midi'?'':x.mo||(o.mo==='midi'?'':o.mo)||'';if(x.h!==undefined)m=x.h<12.01?'matin':x.h<17.5?'aprem':'soir';
  if(mange&&x.h===undefined&&!m&&/^(?:un |le |la )?(?:diner|dinner|souper)/.test(nu(x.c)))m='soir';if(mange&&x.h===undefined&&!m&&/^(?:un |le |la )?(?:petit[- ]dej|breakfast|brunch)/.test(nu(x.c)))m='matin';
  if(x.mo==='midi'||o.mo==='midi')mange=mange||q<0;
  L_.push({t:brut,j:x.j??j,jd:x.jd!==undefined&&x.j<0?x.jd:x.j===undefined&&j<0?hors:'',C:pick,k:q<0?-1:pick.indexOf(R[q]),nom,m,h:x.h,d:x.d||(o.d&&!(q>=0&&R[q].p&&(R[q].p.k==='e'||R[q].p.d>1.5))?o.d:0),o:x.o||0,bi:x.bi,rep:mange?1:0})};
 for(let s of P){s=s.replace(/^\s*(?:[-–—•*·▪◦‣○●□☐☑✓✔>]+|\[[ xX]?\]|\d{1,2}[.)](?=\s))\s*/,'').replace(/^#+\s*/,'').replace(/\*\*|__/g,'').trim();if(!plat(s))continue;
  if(/^https?:\/\/\S+$/.test(s)){laisse.push(str(s,60));continue}
  const D=lisJour(l,s,dern);if(D){j=D.j;hors=D.j<0?D.d:'';if(j>=0)dern=j;mo='';s=s.slice(D.n).replace(/^\s*(?:20\d\d)?\s*(?:[:,.\-–—]|=)*\s*/,'');if(!plat(s))continue;const pj=/^\(([^)]*)\)\s*[:\-–—]?\s*/.exec(s);if(pj&&!sur(pj[1]))s=s.slice(pj[0].length)}
  const det=[];s=s.replace(/\(([^)]*)(?:\)|$)/g,(_,x)=>{det.push(x);return` \u0001${det.length-1}\u0001 `});
  // « Matin : », « Soir - », puis ce qu'on y fait
  let moL=mo,m=RX_MO.exec(nu(s));if(m){const re=s.slice(m[0].length);if(/^\s*(?:[:\-–—,]|$)/.test(re)){moL=quelMo(m[1]);s=re.replace(/^\s*[:\-–—,]\s*/,'');if(!plat(s)){mo=moL;continue}}}
  // « Shopping : Harrods, Liberty » : le mot d'avant n'est pas une activité, sauf si c'est un lieu
  let tete='';const e=/^([^:\u0001]{2,60}?)\s*:\s+(?=\S)|^([^:\d\u0001]{2,60}?)\s*:(?=\S)/.exec(s);if(e){const a=(e[1]||e[2]).trim(),z=sur(a),y=s.slice(e[0].length);if(z?.s>=.93&&!y.split(COUPE_F).some(q=>{const w=sur(q);return w?.s>=.8&&cle(w)!==cle(z)})){det.push(y);s=`${a} \u0001${det.length-1}\u0001`}else{tete=nu(a);s=y}}
  else if(/:\s*$/.test(s)&&!(sur(s.replace(/:\s*$/,''))?.s>=.93)){continue}
  if(!plat(s.replace(/\u0001\d+\u0001/g,'')))continue;if(estTitre(l,s.replace(/\u0001\d+\u0001/g,''))&&!(sur(s)?.s>=.93))continue;
  const T=s.split(/([a-zà-ÿ]{4,})\.\s+(?=\p{Lu})/u).reduce((a,x,i)=>{if(i%2)a[a.length-1]+=x;else a.push(x);return a},[]).flatMap(x=>{
    // On coupe sans perdre ce qui est entre parenthèses
    const g=x.split(/(\s*\u0001\d+\u0001\s*)/);const out=[];g.forEach((y,i)=>{if(i%2){if(out.length)out[out.length-1]+=' '+y.trim()+' ';else out.push(y);return}const colle=out.length&&!/^\s*(?:[,;+>→]|$)/.test(y)&&y.trim()&&!COUPE_F.test(y.slice(0,4));const c=coupe(y);if(!c.length)return;if(colle&&!c.some(q=>sur(q)?.s>=.8)&&c.length===1)out[out.length-1]+=c[0];else out.push(...c)});return out});
  const chaine=(s.match(/>|→|➔/g)||[]).length>=4,mg=RX_MANGE.test(tete);
  // Un « ? » à la fin de la ligne porte sur la dernière activité, une question entre parenthèses sur aucune
  for(const x of T)un(mg&&!RX_MANGE.test(nu(x))?`${cap(tete.split(' ')[0]==='petit'?'petit déj':tete.split(' ')[0])} ${x}`:x,{det,mo:moL,d:chaine?.5:0})}
 // Deux fois la même chose le même jour : une seule suffit. Sur deux jours différents, la première garde sa place.
 const V=new Map(),F=[];for(const x of L_){const z=x.k>=0?x.C[x.k]:null,k=z?cle(z):'n'+plat(x.nom),a=V.get(k);if(a){a.t2=(a.t2||0)+1;if(a.j<0&&x.j>=0){a.j=x.j;a.jd=''}a.h??=x.h;a.m||=x.m;a.o||=x.o;a.bi||=x.bi;continue}V.set(k,x);F.push(x)}
 return{L:F.slice(0,80),laisse}}

// --- À l'écran : on colle, on vérifie, on ajoute
let COL=null;// {t: le texte, L: les activités lues, laisse, net: 1 pour repartir de zéro}
const colLibre=(l,x)=>!fixeA(l,x)&&!C.B[x].moi&&!l.days.some(d=>d.lock?.includes(x));
// Vide les journées, sauf ce qui est réservé, bloqué ou ajouté à la main
function pageBlanche(l){const fx=new Set(placesOf(l).filter(y=>!colLibre(l,y)));l.mien=1;delete l.tri;BILAN=null;l.days=l.days.map(d=>({ids:d.ids.filter(y=>fx.has(y)),eve:fx.has(d.eve)?d.eve:null,rain:false,lock:d.lock||[]}));for(const y of Object.keys(l.rg||{}))if(!fx.has(y))oublieRegl(l,y);rangerTout(l)}
function ouvreCol(t){COL??={t:''};if(t!==undefined)COL.t=t;COL.L=null;dessineCol();if(!$('dcol').open)$('dcol').showModal();(tel()?$('clt'):$('clx')).focus({preventScroll:true})}
// Où va chaque activité, et ce qu'il faut en dire : {j: son jour ou -1, w: une remarque, non: pourquoi elle ne peut pas entrer}
function cibleCol(l,x){const z=x.C[x.k],p=z?.p,J=i=>lab(date(l,i)),hv=x.jd?`« ${x.jd} » n’est pas dans tes dates.`:'';if(!p){const j=x.j>=0&&courtJ(l,x.j)?-1:x.j;let w=hv;if(j<0&&x.j>=0)w=`Trop peu de temps en ville le ${J(x.j)}.`;else if(j>=0&&x.h!==undefined){const{a,b}=bounds(l,j);if(x.h<a-.01||x.h>b-.24)w=x.h<a?`À ${fmt(x.h)}, tu n’es pas encore en ville. On lui cherche une autre heure.`:`À ${fmt(x.h)}, tu es déjà reparti. On lui cherche une autre heure.`}return{j,w}}
 const la=jourDe(l,p.id),reste=la>=0&&!(COL?.net&&colLibre(l,p.id));if(reste&&(la===x.j||x.j<0||fixeA(l,p.id)))return{j:la,non:`Déjà dans ton planning, le ${J(la)}.`};
 const O=l.days.map((_,i)=>i).filter(i=>ouvertJ(l,p,i));if(!O.length)return{j:-1,non:l.days.every((_,i)=>complet(l,p,date(l,i)))?'Complet à tes dates.':'Pas ouvert à tes dates.'};
 if(x.j<0)return{j:-1,w:hv};if(O.includes(x.j))return{j:x.j,w:reste?`C’était prévu le ${J(la)}, ça passe au ${J(x.j)}.`:''};
 const k=O.reduce((a,b)=>Math.abs(b-x.j)<Math.abs(a-x.j)?b:a),t=courtJ(l,x.j)?'Trop peu de temps en ville':pasLa(l,p,date(l,x.j));return{j:k,w:`${t==='pas ce jour-là'?`Ce n’est pas le ${J(x.j)}`:cap(t)+` le ${J(x.j)}`}, on te propose le ${J(k)}.`,al:1}}
const nomCol=x=>{const z=x.C[x.k];return z?(z.p||z.r).n:x.nom};
function rangCol(l,x,i){const z=x.C[x.k],p=z?.p,c=cibleCol(l,x),n=nomCol(x),fx=p&&(dureeFixe(p)||p.at),d=!fx&&x.d||p?.d||z?.r?.d||(x.rep?1.25:1.5),dit=[c.j>=0&&x.h!==undefined&&!(p&&p.at)?p&&!x.bi?`Vers ${fmt(x.h)}`:`À ${fmt(x.h)}`:x.m&&!(p&&p.at)?ditMoment(x.m):p?.at?`À ${fmt(p.at)}${p.deb?` pour ${fmt(p.deb)}`:''}`:'',dur(d),x.bi?'Réservé':'',x.o>0?'Indispensable':x.o<0?'Si on a le temps':''].filter(Boolean),ouv=j=>p?ouvertJ(l,p,j):!courtJ(l,j);
 const opt=x.C.length>1||x.C.length&&(x.k<0||x.car||z.s<.93);
 return h`<li class="ca col_" data-key="${i}"><span class="cav" aria-hidden="true">${p&&ph(p.id)?img(p.id):z?.r?.ph?img(z.r.ph):h`<span class="noimg">${ic(z?.r?.g&&GENRES[z.r.g].rep||x.rep?'repas':z?'lieu':'cal')}</span>`}</span><div><h3>${n}</h3><p class="cat"><span>${dit.join(', ')}</span></p>${plat(x.t)===plat(n)?'':h`<p class="ecr">Tu as écrit « ${x.t} »</p>`}${z?.r&&(z.r.adr)?h`<p class="ecr">${z.r.adr}</p>`:''}${c.w?h`<p class="ecr al">${c.w}</p>`:''}${x.att?h`<p class="ecr" role="status">On cherche sur la carte...</p>`:x.err?h`<p class="ecr al" role="alert">${x.err}</p>`:!z&&!x.C.length?h`<p class="ecr">Pas dans notre guide : on la garde comme tu l’as écrite.</p>`:''}
 <div class="caa"><label class="cj_"><span aria-hidden="true">${c.j<0?'Choisir le jour':'Changer de jour'}${ic('bas')}</span><select data-clj="${i}" aria-label="Jour pour ${n}"><option value="-1" ${c.j<0?h`selected`:''}>Peu importe le jour</option>${l.days.map((_,j)=>h`<option value="${j}" ${j===c.j?h`selected`:''} ${ouv(j)?'':h`disabled`}>${short(date(l,j))}${ouv(j)?'':p&&!courtJ(l,j)?', '+pasLa(l,p,date(l,j)):', trop court'}</option>`)}</select></label>
 ${opt?h`<label class="cj_"><span aria-hidden="true">${x.k<0?'Choisir un lieu':'Autre lieu'}${ic('bas')}</span><select data-clk="${i}" aria-label="Lieu pour ${x.t}">${x.C.map((q,k)=>h`<option value="${k}" ${k===x.k?h`selected`:''}>${(q.p||q.r).n}${q.r?.adr&&x.car?', '+q.r.adr:''}</option>`)}<option value="-1" ${x.k<0?h`selected`:''}>Garder « ${x.nom} »</option></select></label>`:''}${!z&&!x.att?h`<button type="button" class="rgb" data-cla="${i}" aria-label="Trouver l’adresse de ${x.nom}">${ic('carte')}Trouver l’adresse</button>`:''}</div></div><button type="button" class="cax" data-clr="${i}" aria-label="Enlever ${n} de la liste">${ic('croix')}</button></li>`}
function dessineCol(){const l=L(),K=COL,n=placesOf(l).filter(x=>colLibre(l,x)).length;use(l);
 if(!K.L){const v=phares(C).map(x=>C.B[x.id]?.n).filter(Boolean),D=i=>lab(date(l,Math.min(i,l.f.n-1))).split(' ').slice(1).join(' '),ex=`${D(0)} :\n${v[0]||'Le musée'}\n${v[1]||'Le marché'} + ${v[2]||'le parc'}\n\n${D(1)} :\n${v[3]||'La tour'} à 14h\nDîner avec Léa 20h`;
  return put('dcol',h`<div class="clb"><div class="vt"><h2 id="clt" tabindex="-1">Colle ta liste</h2><button type="button" class="b" data-ferme>Fermer</button></div><p class="lead">Tes notes, un message, le programme d’un ami. On reconnaît les lieux et les jours, et tu vérifies avant que ça entre dans ton planning.</p><label class="vh" for="clx">Ta liste</label><textarea id="clx" rows="12" maxlength="12000" spellcheck="false" placeholder="${ex}">${K.t}</textarea><p class="meta">Ta liste reste sur ton appareil.</p><p id="cle" class="al" role="alert"></p></div><div class="clf"><button type="button" class="go" data-cll>Lire ma liste</button></div>`)}
 const R=K.L.map((x,i)=>({x,i,c:cibleCol(l,x)})),bon=R.filter(r=>!r.x.non&&!r.c.non),pas=R.filter(r=>!r.x.non&&r.c.non),ote=R.filter(r=>r.x.non),G=[...l.days.map((_,j)=>[j,bon.filter(r=>r.c.j===j)]),[-1,bon.filter(r=>r.c.j<0)]].filter(g=>g[1].length),in_=bon.filter(r=>r.x.k<0&&!r.x.C.length).length,y=$('dcol').querySelector('.clb')?.scrollTop||0;
 put('dcol',h`<div class="clb"><div class="vt"><h2 id="clt" tabindex="-1">Vérifie ta liste</h2><button type="button" class="b" data-clm>Modifier le texte</button></div>
 ${n?h`<fieldset class="rgo"><legend class="vh">Que faire de ton planning actuel ?</legend><button type="button" class="b" data-cln="1" aria-pressed="${!!K.net}"><span>Repartir de ma liste<small>Tes ${nChoix(n)} actuelles laissent la place. On garde ce qui est réservé.</small></span></button><button type="button" class="b" data-cln="0" aria-pressed="${!K.net}"><span>Ajouter à mon planning<small>On garde tes activités actuelles.</small></span></button></fieldset>`:''}
 ${G.map(([j,g])=>h`<section aria-labelledby="clg${j}"><h3 class="clg" id="clg${j}">${j<0?'Peu importe le jour':cap(lab(date(l,j)))}</h3><ul>${g.map(r=>rangCol(l,r.x,r.i))}</ul></section>`)}
 ${pas.length||ote.length||K.laisse.length?h`<section><h3 class="clg">Laissé de côté</h3><ul class="cls">${pas.map(r=>h`<li><span><b>${nomCol(r.x)}</b><small>${r.c.non}</small></span></li>`)}${ote.map(r=>h`<li><span><b>${nomCol(r.x)}</b><small>Enlevée de la liste.</small></span><button type="button" class="b" data-clr="${r.i}">Remettre</button></li>`)}${K.laisse.map((t,i)=>h`<li><span><b>${t}</b><small>Ce n’est pas une activité.</small></span><button type="button" class="b" data-clo="${i}">Ajouter</button></li>`)}</ul></section>`:''}</div>
 <div class="clf"><p role="status"><b>${bon.length?nChoix(bon.length):'Rien à ajouter'}</b><span>${in_?`${in_} hors de notre guide`:bon.length?'Tu peux tout changer après':'Change ta liste'}</span></p><button type="button" class="go" data-clv ${bon.length?'':h`disabled`}>Ajouter</button></div>`);$('dcol').querySelector('.clb').scrollTop=y}
function litCol(){const l=L(),t=$('clx').value;COL.t=t;const r=lisListe(l,t);if(!r.L.length&&!r.laisse.length){$('cle').textContent=t.trim()?'On n’a rien reconnu là-dedans. Écris une activité par ligne, avec les jours si tu les as.':'Colle ou écris ta liste ici.';return $('clx').focus()}Object.assign(COL,r,{net:l.mien?0:1});dessineCol();$('dcol').querySelector('.clb').scrollTop=0;$('clt').focus({preventScroll:true})}
// Tout entre d'un coup, puis chaque journée est rangée une seule fois
function poseCol(l,K){use(l);if(K.net)pageBlanche(l);l.mien=1;const J=new Set(),fixes=[],libres=[],rg={...(l.rg||{})};let dr=0,n=0;const X=K.L.filter(x=>!x.non).map(x=>({x,c:cibleCol(l,x)})).filter(y=>!y.c.non);
 for(const{x,c}of X){const z=x.C[x.k],p=z?.p;let id=p?.id;const B=c.j>=0?bounds(l,c.j):null,h_=x.h!==undefined&&B&&x.h>=B.a-.01&&x.h<=B.b-.24?x.h:undefined;
  if(p){const fx=dureeFixe(p)||p.at,r={...(x.m&&!p.at&&!(x.bi&&h_!==undefined)?{m:x.m}:{}),...(x.d&&!fx&&x.d!==(p.d0||p.d)?{d:Math.min(8,Math.max(.25,x.d))}:{}),...(x.o?{o:x.o}:{})};if(r.d)dr=1;if(Object.keys(r).length)rg[id]=r}
  else{const q=z?.r||{n:x.nom,rep:x.rep,d:x.rep?1.25:1.5};id=etapeDe(l,{...q,rep:q.rep||x.rep},c.j,{m:x.m,h:h_,d:x.d});const r={...(x.m&&h_===undefined?{m:x.m}:{}),...(x.o?{o:x.o}:{})};if(Object.keys(r).length)rg[id]=r}
  n++;const a=sansAct(l,id);if(a>=0)J.add(a);if(c.j<0){if(p)(l.tri??={plus:[],moins:[]}).plus.push(id);else libres.push(id);continue}
  J.add(c.j);if(h_!==undefined&&(x.bi||!p)&&!p?.at)fixes.push([id,c.j,h_,x.bi]);else l.days[c.j]={...l.days[c.j],ids:[...l.days[c.j].ids,id]};if(x.bi&&!TR.done.includes('b-'+id)&&p)TR.done=[...TR.done,'b-'+id]}
 if(Object.keys(rg).length)l.rg=rg;if(dr)rebatit(l);use(l);for(const j of J)ranger(l,j);for(const[id,j,t]of fixes)caleBillet(l,id,date(l,j),t);
 for(const id of libres)mettreJour(l,id,jourPour(l,id));return n}
document.addEventListener('click',e=>{const a=e.target.closest('[data-colle],[data-cll],[data-clm],[data-cln],[data-clr],[data-clo],[data-cla],[data-clv]');if(!a||a.disabled||!TR)return;const x=a.dataset,l=L();if('colle'in x)return ouvreCol();if(!COL)return;
 const re=(s)=>{dessineCol();$('dcol').querySelector(s)?.focus({preventScroll:true})};
 if('cll'in x)return litCol();if('clm'in x){COL.L=null;dessineCol();return $('clx').focus()}
 if(x.cln){COL.net=+x.cln;return re(`[data-cln="${x.cln}"]`)}
 if(x.clr){const y=COL.L[x.clr];y.non=!y.non;return re(y.non?'#clt':`[data-clr="${x.clr}"]`)}
 if(x.clo){const t=COL.laisse.splice(+x.clo,1)[0];COL.L.push({t,j:-1,jd:'',C:[],k:-1,nom:cap(str(t,60)),m:'',d:0,o:0,rep:0});return re(`[data-clr="${COL.L.length-1}"]`)}
 if(x.cla){const y=COL.L[x.cla],K=COL;y.att=1;y.err='';re(`[data-clj="${x.cla}"]`);return surPlan(ctxL(l),y.nom).then(R=>{y.att=0;if(R.length){y.C=[...R.map(r=>({r,s:1})),...y.C];y.k=0;y.car=1}else y.err='Rien trouvé à ce nom. Tu pourras préciser l’adresse plus tard.'},z=>{y.att=0;y.err=z.msg||'La carte ne répond pas.'}).then(()=>{if(COL===K&&K.L&&$('dcol').open){L();re(y.k>=0?`[data-clk="${x.cla}"]`:`[data-cla="${x.cla}"]`)}})}
 if('clv'in x){a.disabled=true;a.textContent='On range...';const K=COL;return setTimeout(()=>{undo=JSON.stringify(TR);undoFn=null;BILAN=null;let n=0;try{n=poseCol(l,K)}catch(z){TR=JSON.parse(undo);L();a.disabled=false;a.textContent='Ajouter';return toast('Ça n’a pas marché. Rien n’a changé dans ton planning.')}openK=null;save();$('dcol').close();COL=null;draw();scrollTo({top:0,behavior:'instant'});toast(`${nChoix(n)} dans ton planning`,true)},60)}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(!COL?.L||d?.clj===undefined&&d?.clk===undefined)return;const i=d.clj??d.clk,x=COL.L[i];L();if(d.clj!==undefined){x.j=+e.target.value;x.jd=''}else x.k=+e.target.value;dessineCol();$('dcol').querySelector(d.clj!==undefined?`[data-clj="${i}"]`:`[data-clk="${i}"]`)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id==='clx'&&COL){COL.t=e.target.value;$('cle').textContent=''}});
// Plusieurs lignes collées dans la recherche : c'est une liste
document.addEventListener('paste',e=>{if(e.target.id!=='daq')return;const t=e.clipboardData?.getData('text')||'';if(t.trim().split(/\r?\n/).filter(x=>x.trim()).length<2)return;e.preventDefault();JA&&(JA.moi=1);$('dact').close();ouvreCol(t)});
if(typeof module!=='undefined')module.exports={lisListe,lisJour,lisDetails};
