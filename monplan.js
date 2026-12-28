// Faire son planning soi-même : on dit ce qu'on veut faire et quel jour, le site range chaque journée dans le meilleur ordre.
// L.mien=1 : les jours sont ceux du voyageur. Le site n'en change aucun, n'ajoute rien et ne retire rien sans lui.
Object.assign(IC,{loupe:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20.5 20.5 16 16'});

// --- Au début du voyage : un programme tout prêt, ou le sien
function pageFacon(){const v=VILLES[PD?.id];if(!v)return;const g=phares(v).map(x=>x.id),un=g[0]||PD.id,deux=g[1]||PD.id+'-g';
 put('fch',[['mien',un,'Oui, je fais mon planning','Tu choisis tes activités et leur jour. On trouve le meilleur ordre, les trajets et les horaires.'],['idees',deux,'Non, propose‑moi un programme','Tu dis ce qui te tente, on remplit tes journées. Tout se change après.']].map(([k,i,t,x])=>h`<button type="button" class="fc" data-facon="${k}">${img(i,{lazy:false})}<span><b>${t}</b><small>${x}</small></span></button>`))}
async function faireMien(){const p=PD;if(!p?.id)return;const lg=(p.log||[]).map(x=>({id:newId(),du:0,nb:Math.max(1,p.f.n-1),...x}));PD=null;
 try{await create(p.id,p.f,{log:lg,mien:1})}catch(z){PD=p;return toast(z.msg||'Ton voyage n’a pas pu être créé. Réessaie.')}oublieB();location.hash='composer'}

// --- Déplacer une activité. Chaque journée touchée est rangée à nouveau.
const jourDe=(l,id)=>l.days.findIndex(d=>d.ids.includes(id)||d.eve===id);
// Trop peu de temps en ville pour y mettre quoi que ce soit
const courtJ=(l,i)=>{const{a,b}=bounds(l,i);return b-a<1.25};
const ouvertJ=(l,p,i)=>!courtJ(l,i)&&!!hours(l,p,date(l,i));
const fixeA=(l,id)=>TR.done.includes('b-'+id)||!!(l.hb?.[id]);
function sansAct(l,id){if(l.tri){l.tri.plus=l.tri.plus.filter(x=>x!==id);l.tri.moins=l.tri.moins.filter(x=>x!==id);Tri.change(l)}const j=jourDe(l,id);if(j<0)return-1;const d=l.days[j];l.days[j]={...d,late:null,ids:d.ids.filter(x=>x!==id),eve:d.eve===id?null:d.eve,lock:(d.lock||[]).filter(x=>x!==id)};return j}
function enleveAct(l,id){use(l);l.mien=1;const j=sansAct(l,id);if(j>=0)ranger(l,j);netPerso(l)}
// j : le jour choisi, ou -1 si c'est au site de le trouver
function mettreJour(l,id,j){use(l);l.mien=1;const a=sansAct(l,id);if(j<0){(l.tri??={plus:[],moins:[]}).plus.push(id)}else l.days[j]={...l.days[j],ids:[...l.days[j].ids,id]};if(a>=0&&a!==j)ranger(l,a);if(j>=0)ranger(l,j)}
// Les activités sans jour : on cherche la journée qui les arrange, sans déplacer celles qui en ont un. Rend {mis:[[id, jour]], non:[{id, q}]}
function metLibres(l,ids){use(l);const K=l.days.map(d=>d.lock),Q={...l,days:l.days.map(d=>({...d,lock:[...new Set([...(d.lock||[]),...d.ids,d.eve].filter(Boolean))]}))};
 let non=organiser(Q,ids,new Set(),700);l.days=Q.days.map((d,i)=>({...d,lock:K[i]||[]}));rangerTout(l);
 // Ce qui n'a pas trouvé de place : une dernière chance, en serrant la pause du midi
 non=non.filter(({id,q})=>{if(q==='complet'||q==='ferme')return true;const j=autreJour(l,id,-1);if(j<0)return true;l.days[j]={...l.days[j],ids:[...l.days[j].ids,id]};ranger(l,j);return false});
 l.tri={plus:non.map(x=>x.id),moins:l.tri?.moins||[]};Tri.change(l);return{mis:ids.map(id=>[id,jourDe(l,id)]).filter(x=>x[1]>=0),non}}
// Le jour où une activité tient le mieux, en dehors du jour i. -1 si aucun.
function autreJour(l,id,i){const p=C.B[id];let m=null;l.days.forEach((d,j)=>{if(j===i||!ouvertJ(l,p,j)||d.ids.some(x=>C.B[x]?.exc)||p.exc&&d.ids.length)return;const Q={...l,days:[...l.days]};Q.days[j]={...d,ids:[...d.ids,id]};const r=ranger(Q,j);if(!r.ok)return;const v=noteOrdre(Q,j,Q.days[j])-(d.ids.length||d.eve?noteOrdre(l,j,d):0)+Math.min(6,resteJour(Q,j,r))*1.5;if(!m||v>m.v)m={j,v}});use(l);return m?m.j:-1}
// Ce qui reste de libre, repas et trajets déduits
function resteJour(l,i,r){const{a,b}=bounds(l,i);let x=Math.min(b,22)-a-(r.mv||0)/60;if(a<12.5&&b>14)x-=1.25;if(b>=21)x-=1.5;for(const e of r.out)if(e.p)x-=e.p.d;return x}
const ditReste=(l,i,r)=>{if(r.out.some(e=>e.p?.exc))return'Cette excursion prend la journée.';const x=resteJour(l,i,r);return x>=1?`Encore environ ${Math.floor(x)} h de libre.`:'Journée bien remplie.'};
// Les activités qui ne tiennent pas dans une journée : fermées, ou de trop
function deTrop(l,i,r){if(r.ok)return[];const k=r.out.filter(e=>e.bad).map(e=>e.p.id),x=k.filter(y=>!fixeA(l,y)),m=r.out.filter(e=>e.p&&!fixeA(l,e.p.id)).slice(-1).map(e=>e.p.id);return x.length?x:m.length?m:k}
const jourC=(l,i)=>short(date(l,i)).toLowerCase();
const pasLa=(l,p,iso)=>complet(l,p,iso)?'complet':REV.has(p.id)||p.at?'pas ce jour-là':'fermé';
const ditPas=(l,p,iso)=>{const t=pasLa(l,p,iso);return cap(t)+(/^pas/.test(t)?'':' ce jour-là')};

// --- La page : toutes les journées d'un coup
const choixJour=(l,p,i)=>h`<label class="cj_"><span aria-hidden="true">${i<0?'Choisir le jour':'Changer de jour'}${ic('bas')}</span><select data-cj="${p.id}" aria-label="Jour pour ${p.n}">${i<0?h`<option value="">Choisir le jour</option>`:''}${l.days.map((_,j)=>{const o=ouvertJ(l,p,j);return h`<option value="${j}" ${j===i?h`selected`:''} ${o||j===i?'':h`disabled`}>${short(date(l,j))}${o?'':courtJ(l,j)?', trop court':', '+pasLa(l,p,date(l,j))}</option>`})}${i<0||p.moi?'':h`<option value="-1">Peu importe le jour</option>`}</select></label>`;
function rangAct(l,i,p,e,ko){const iso=i<0?'':date(l,i),bi=i<0?0:rdv(l,p.id,iso),fx=i>=0&&fixeA(l,p.id),non=ko&&!hours(l,p,iso),va=ko&&!fx?autreJour(l,p.id,i):-1,hors=e&&!ko&&!bi&&bonMoment(l,e,iso)===false;
 return h`<li class="ca${ko?' ko':''}" data-key="${p.id}"><button type="button" class="cav" data-fiche="${p.id}" tabindex="-1" aria-hidden="true">${ph(p.id)?img(p.id):h`<span class="noimg">${ic(p.moi?'cal':'lieu')}</span>`}</button><div><h3><button type="button" class="lnk" data-fiche="${p.id}">${p.n}</button></h3>
 <p class="cat">${ko?h`<b>${ic('alerte')}${non?ditPas(l,p,iso):'Ne rentre pas ce jour-là'}</b>`:e?h`<b>${fmt(e.t)}</b><span>${dur(p.d)} sur place</span>`:h`<span>${dur(p.d)} sur place</span>`}</p>
 ${hors?h`<p class="cat"><span>Mieux ${QUAND[p.mo][2]}</span></p>`:''}
 <div class="caa">${fx?h`<span class="etq ok">${ic('ok')}${p.moi?'Heure fixe':bi?`Billet à ${fmt(bi)}`:'Réservé'}</span><button type="button" class="lnk" ${p.moi?h`data-perso="${p.id}"`:h`data-heure="${p.id}"`}>${p.moi?'Modifier':bi?'Changer l’heure':'Noter l’heure'}</button>`:choixJour(l,p,i)}${ko&&!fx?va>=0?h`<button type="button" class="b" data-cjm="${p.id},${va}">Mettre le ${jourC(l,va)}</button>`:h`<small>Aucun autre jour n’a la place.</small>`:''}</div></div>
 ${fx&&!p.moi?'':h`<button type="button" class="cax" data-cax="${p.id}" aria-label="Enlever ${p.n}">${ic('croix')}</button>`}</li>`}
function carteComp(l,i,r){const{a,b}=bounds(l,i),f=l.f,iso=date(l,i),ko=deTrop(l,i,r),court=courtJ(l,i),L_=r.out.filter(e=>e.p).map(e=>rangAct(l,i,e.p,e,ko.includes(e.p.id)));
 const q=f.n===1?`De ${fmt(a)} à ${fmt(b)}`:court?'Jour de trajet, trop court pour une visite':i===0?`Jour d’arrivée, tu es libre dès ${fmt(a)}`:i===f.n-1?`Jour du départ, libre jusqu’à ${fmt(b)}`:'Toute la journée';
 const vide=!L_.length;return h`<section class="cd" aria-labelledby="cd${i}"><header><h2 id="cd${i}">${cap(lab(iso))}</h2><p>${q}${vide||court?'':r.ok?h`. ${ditReste(l,i,r)}`:h`. <b>${ko.every(x=>!hours(l,C.B[x],iso))?ko.length>1?`${ko.length} lieux sont fermés.`:'Un lieu est fermé.':'Il y a trop de choses.'}</b>`}</p></header>${vide?'':h`<ol>${L_}</ol>`}${court&&vide?'':h`<button type="button" class="cda" data-cpa="${i}">${ic('plus')}Ajouter une activité<span class="vh"> le ${lab(iso)}</span></button>`}</section>`}
function pageCompo(){leg=Math.min(leg,TR.legs.length-1);const l=L(),rs=runs(l),lib=(l.tri?.plus||[]).filter(x=>C.B[x]),n=placesOf(l).length,N=n+lib.length,fx=placesOf(l).filter(x=>fixeA(l,x)||l.days.some(d=>d.lock?.includes(x))),pris=l.days.filter(d=>d.ids.length||d.eve).length;
 $('cph').textContent=`Tu veux faire quoi ${C.a} ?`;$('cps').textContent=l.mien||!n?'Ajoute tes activités au jour que tu veux. On trouve le meilleur ordre, les trajets et les horaires.':'Voilà ton planning actuel. Change ce que tu veux : tu choisis le jour, on recale l’ordre et les horaires.';
 put('cpv',h`${TR.legs.length>1?TR.legs.map((x,i)=>h`<button type="button" class="b" data-leg="${i}" aria-pressed="${i===leg}">${cityName(x)}</button>`):''}${!l.mien&&n>fx.length?h`<button type="button" class="b" data-cpz>Partir d’une page blanche</button>`:''}`);use(l);
 glisse($('cpj'),'.ca',()=>put('cpj',h`${l.days.map((_,i)=>carteComp(l,i,rs[i]))}${l.f.n>1?h`<section class="cd sans" aria-labelledby="cdx"><header><h2 id="cdx">Peu importe le jour</h2><p>On leur trouve la journée qui les arrange le mieux.</p></header>${lib.length?h`<ul>${lib.map(x=>rangAct(l,-1,C.B[x]))}</ul>`:''}<button type="button" class="cda" data-cpa="-1">${ic('plus')}Ajouter une activité<span class="vh"> sans choisir le jour</span></button></section>`:''}`));
 const place=l.days.some((_,i)=>!courtJ(l,i)&&rs[i].ok&&!rs[i].out.some(e=>e.p?.exc)&&resteJour(l,i,rs[i])>=2);
 put('cpi',N&&place?h`<p><b>Il te reste du temps ?</b> On peut remplir les creux avec nos idées, sans toucher à tes choix.</p><button type="button" class="b" data-cpi>Compléter avec des idées</button>`:'');$('cpi').hidden=!(N&&place);
 put('cpf',h`<div class="w"><p role="status"><b>${N?nChoix(N):'Rien de prévu'}</b><span>${!N?'Commence par ajouter une activité.':lib.length?`${lib.length} sans jour, placée${lib.length>1?'s':''} à la fin`:l.f.n>1?`sur ${pris} jour${pris>1?'s':''}`:'dans ta journée'}</span></p>${N?h`<button type="button" class="go" data-cpfin>Voir mon planning</button>`:''}</div>`)}
// Depuis une journée du planning, on arrive directement sur elle
let JV=-1;
function versJour(){const e=JV>=0?$('cd'+JV)?.closest('.cd'):null;JV=-1;e?.scrollIntoView({behavior:'instant'})}
// Un changement sans message : on le voit déjà à l'écran
const muet=fn=>{undo=JSON.stringify(TR);undoFn=null;BILAN=null;fn();openK=null;save();draw()};
function finCompo(){const l=L(),plus=(l.tri?.plus||[]).filter(x=>C.B[x]);if(plus.length){let r;change('Ton planning est prêt',()=>{l.mien=1;r=metLibres(l,plus)});BILAN={t:TR.id,g:leg,m:r}}else if(BILAN?.m)BILAN=null;const j=l.days.findIndex(d=>d.ids.length||d.eve);day=Math.max(0,j);location.hash='planning'}

// --- Chercher une activité et la poser sur un jour
let JA=null;// {j: le jour, ou -1, q: ce qui est écrit, L: les lieux affichés, dit: le dernier message}
const normQ=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),VIDE_Q=new Set('le la les de du des un une a au aux et en l d the of voir visiter visite aller faire'.split(' '));
function trouveAct(q){const s=normQ(q),m=s.split(' ').filter(x=>x&&!VIDE_Q.has(x));if(!m.length)return[];
 return C.p.filter(p=>!p.moi).map(p=>{const n=' '+normQ(p.n)+' ',t=' '+normQ([C.z[p.z],...p.t.map(k=>T[k])].join(' '))+' ',x=' '+normQ(p.x)+' ',mots=n.trim().split(' ');let v=0;if(n.trim()===s)v=100;else if(n.startsWith(' '+s))v=85;else if(n.includes(' '+s))v=75;else if(m.length>1&&(t.includes(' '+s+' ')||x.includes(' '+s+' ')))v=x.includes(' '+s+' ')?50:40;
  else{for(const w of m){const a=n.includes(' '+w)?28:t.includes(' '+w)?10:x.includes(' '+w)?6:w.length>4&&mots.some(y=>ecartM(w,y,w.length>7?2:1)<=(w.length>7?2:1))?20:0;if(!a)return null;v+=a}v/=m.length}return{p,v:v+p.w}}).filter(Boolean).sort((a,b)=>b.v-a.v).map(x=>x.p)}
const iciA=(l,j)=>j<0?(l.tri?.plus||[]).filter(x=>C.B[x]):runs(l)[j].out.filter(e=>e.p).map(e=>e.p.id);
// Ce qu'on peut faire d'un lieu, vu du jour ouvert : k est le jour où le clic le met
function etatAct(l,p,j){const la=jourDe(l,p.id),sans=(l.tri?.plus||[]).includes(p.id),J=l.days.map((_,i)=>i).filter(i=>ouvertJ(l,p,i)),de=`${dur(p.d)}, ${price(p)}`;
 if(j<0?sans:la===j)return{on:1,t:de,non:j>=0&&fixeA(l,p.id)};
 if(la>=0)return j>=0&&J.includes(j)&&!fixeA(l,p.id)?{t:`Déjà prévu le ${jourC(l,la)}`,b:'Mettre ici',k:j}:{t:`Déjà prévu le ${jourC(l,la)}`,non:1};
 if(!J.length)return{t:l.days.every((_,i)=>complet(l,p,date(l,i)))?'Complet à tes dates':'Pas ouvert à tes dates',non:1};
 if(j<0||J.includes(j)){const v=j>=0&&!p.exc&&iciA(l,j).filter(x=>!C.B[x].exc).map(x=>({n:C.B[x].n,...travel(C.B[x].p,p.p,l.f)})).sort((a,b)=>a.m-b.m)[0];return{t:de+(p.exc?', prend la journée':v&&v.m<=15?v.m?`, à ${v.m} min de ${v.n}`:`, juste à côté de ${v.n}`:''),k:j}}
 const k=J.reduce((a,b)=>Math.abs(a-j)<=Math.abs(b-j)?a:b);return{t:ditPas(l,p,date(l,j)),b:`Le ${jourC(l,k)}`,k}}
const boutA=e=>e.on?h`<i class="dae on">${ic('ok')}</i><span class="vh">${e.non?'Réservé':'Ajouté, toucher pour enlever'}</span>`:e.non?'':e.b?h`<em>${e.b}</em>`:h`<i class="dae">${ic('plus')}</i><span class="vh">Ajouter</span>`;
const rangTrouve=(l,p,j)=>{const e=etatAct(l,p,j);return h`<li data-id="${p.id}"><button type="button" data-da="${p.id}" data-k="${e.on?'x':e.k??''}" ${e.non?h`disabled`:''}>${ph(p.id)?img(p.id):h`<span class="noimg">${ic('lieu')}</span>`}<span class="dat_"><b>${p.n}</b><small>${e.t}</small></span><span class="dab">${boutA(e)}</span></button></li>`};
function ouvreAct(j){const l=L();JA={j,q:'',de:view};put('dact',h`<div class="dah"><div class="vt"><h2 id="dat" tabindex="-1">${j<0?'Peu importe le jour':cap(lab(date(l,j)))}</h2><button type="button" class="b" data-ferme>Terminé</button></div><div class="daq">${ic('loupe')}<label class="vh" for="daq">Chercher une activité</label><input id="daq" type="search" enterkeyhint="done" maxlength="60" autocomplete="off" placeholder="Un lieu, un musée, un quartier"></div><div id="dac"></div></div><div id="dal" tabindex="-1"></div>`);
 listeA();$('dact').showModal();$('dal').scrollTop=0;if(tel())$('dat').focus({preventScroll:true});else $('daq').focus({preventScroll:true})}
// La liste ne se réorganise que si la recherche change : rien ne bouge sous le doigt quand on ajoute
function listeA(){const l=L(),{j,q}=JA,P=C.p.filter(p=>!p.moi),fin=n=>h`<button type="button" class="dam" data-dam>${ic('stylo')}<span><b>${n?h`Ajouter « ${n} »`:'Ajouter autre chose'}</b><small>${n?'Ton étape à toi, avec ou sans heure':'Un resto, des amis, un concert'}</small></span></button>`,rg=a=>h`<ul>${a.map(p=>rangTrouve(l,p,j))}</ul>`;use(l);
 if(normQ(q)){const R=trouveAct(q).slice(0,30);put('dal',h`${R.length?rg(R):h`<p class="rien">Ce n’est pas dans notre guide. Ajoute-le toi-même, on lui fait une place.</p>`}${fin(q.trim())}`)}
 else{const ici=iciA(l,j),pris=new Set(ici),pres=j<0||!ici.length||ici.some(x=>C.B[x].exc)?[]:P.filter(p=>!p.exc&&jourDe(l,p.id)<0&&ouvertJ(l,p,j)).map(p=>({p,d:Math.min(...ici.map(x=>km(C.B[x].p,p.p)))})).filter(x=>x.d<1.4).sort((a,b)=>a.d-a.p.w*.12-b.d+b.p.w*.12).slice(0,5).map(x=>x.p),vu=new Set(pres),reste=P.filter(p=>!vu.has(p)&&!pris.has(p.id)),ok=p=>j<0?l.days.some((_,i)=>ouvertJ(l,p,i)):ouvertJ(l,p,j),tri=reste.sort((a,b)=>ok(b)-ok(a)||(celebre(b)+b.w)-(celebre(a)+a.w));
  put('dal',h`${pres.length?h`<h3>Juste à côté de ce que tu fais ce jour-là</h3>${rg(pres)}<h3>Tout le reste</h3>`:''}${rg(tri)}${fin('')}`)}
 majA()}
// Les états et les activités du jour, en haut
function majA(){const l=L(),{j}=JA,ici=iciA(l,j);use(l);$('dal').querySelectorAll('li').forEach(li=>{const p=C.B[li.dataset.id],e=etatAct(l,p,j),b=li.firstElementChild,s=b.querySelector('.dat_ small'),t=out(boutA(e));if(s.textContent!==e.t)put(s,h`${e.t}`);if(b.lastElementChild.dataset.v!==t){b.lastElementChild.innerHTML=t;b.lastElementChild.dataset.v=t}b.dataset.k=e.on?'x':e.k??'';b.disabled=!!e.non;b.classList.toggle('on',!!e.on)});
 const r=j<0?null:runs(l)[j];put('dac',h`<p role="status">${JA.dit||(!ici.length?j<0?'On choisira la meilleure journée pour chacune.':'Ajoute tout ce que tu veux faire ce jour-là.':j<0?`${nChoix(ici.length)} à placer.`:`${nChoix(ici.length)}. ${r.ok?ditReste(l,j,r):'C’est trop pour une seule journée.'}`)}</p>${ici.length?h`<ul class="scroll">${ici.map(x=>h`<li><button type="button" data-dax="${x}" ${j>=0&&fixeA(l,x)?h`disabled`:''} aria-label="${j>=0&&fixeA(l,x)?C.B[x].n+', réservé':'Enlever '+C.B[x].n}">${C.B[x].n}${j>=0&&fixeA(l,x)?ic('cadenas'):ic('croix')}</button></li>`)}</ul>`:''}`)}
function agitA(id,k){const l=L(),p=C.B[id],j=JA.j,av=JA.q;muet(()=>k==='x'?enleveAct(l,id):mettreJour(l,id,+k));JA.dit=k==='x'?`${p.n}, enlevé.`:+k!==j?`${p.n}, ajouté au ${lab(date(l,+k))}.`:j<0?'':(r=>r.ok?'':`Avec ${p.n}, la journée déborde.`)(runs(l)[j]);
 if(av&&k!=='x'){JA.q=$('daq').value='';listeA();$('dal').scrollTop=0;if(!tel())$('daq').focus({preventScroll:true})}else majA();JA.dit=''}

// --- Le planning, quand c'est le voyageur qui l'a fait
function bilanMien(l,m){const N=x=>C.B[x].n,M={complet:'complet à tes dates',ferme:'fermé à tes dates'};return h`<div class="note bil"><div>${m.mis.length?h`<p><b>On a trouvé un jour pour ${m.mis.length>1?`tes ${m.mis.length} activités`:'ton activité'}.</b> ${enumere(m.mis.map(([x,j])=>`${N(x)} le ${lab(date(l,j)).split(' ').slice(0,2).join(' ')}`))}.</p>`:''}${m.non.length?h`<p><b>Sans place :</b> ${enumere(m.non.map(x=>N(x.id)+(M[x.q]?` (${M[x.q]})`:'')))}.</p>`:''}</div><div class="acts"><a class="b" href="#composer">Modifier mes journées</a><button type="button" class="q" data-bilan>Fermer</button></div></div>`}
function noteMien(l,r){if(!l.mien||BILAN)return'';const w=(l.tri?.plus||[]).filter(x=>C.B[x]).length,ko=deTrop(l,day,r),iso=date(l,day),fe=ko.filter(x=>!hours(l,C.B[x],iso)),tr=ko.filter(x=>!fe.includes(x)),N=a=>enumere(a.map(x=>C.B[x].n));
 return h`${!placesOf(l).length&&!w?h`<div class="note">${ic('cal')}<p><b>Ton planning est vide.</b> Dis-nous ce que tu veux faire et quel jour, on range tout dans le bon ordre.</p><a class="b" href="#composer">Le remplir</a></div>`:''}${w?h`<div class="note">${ic('cal')}<p><b>${w>1?`${w} activités attendent`:'Une activité attend'} encore un jour.</b></p><a class="b" href="#composer">Voir</a></div>`:''}${ko.length&&!billetsKO(l,day)?h`<div class="note bad"><p>${fe.length?h`<b>${fe.length>1?'Pas ouverts':'Pas ouvert'} ce jour-là : ${N(fe)}.</b> `:''}${tr.length?h`<b>${N(tr)} ne ${tr.length>1?'rentrent':'rentre'} pas dans cette journée.</b> `:''}Change ${ko.length>1?'leur':'son'} jour, ou enlève quelque chose.</p><a class="b" href="#composer" data-vj="${day}">Modifier</a></div>`:''}`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-facon],[data-cpa],[data-cax],[data-cjm],[data-cpz],[data-cpi],[data-cpfin],[data-da],[data-dax],[data-dam]');if(!a||a.disabled)return;const x=a.dataset;
 if(x.facon){if(x.facon==='idees')return location.hash='envies';a.disabled=true;return faireMien().finally(()=>a.disabled=false)}
 if(!TR)return;const l=L();
 if(x.cpa!==undefined)return ouvreAct(+x.cpa);
 if(x.cax){const p=C.B[x.cax],s=a.closest('li'),v=(s.nextElementSibling||s.previousElementSibling)?.dataset.key;change(`${p.n}, enlevé`,()=>enleveAct(l,x.cax));return(v&&$('cpj').querySelector(`[data-key="${CSS.escape(v)}"] .cax`)||$('cpj').querySelector('.cda'))?.focus({preventScroll:true})}
 if(x.cjm){const[id,j]=x.cjm.split(',');return change(`${C.B[id].n} passe au ${lab(date(l,+j))}`,()=>mettreJour(l,id,+j))}
 if('cpz'in x)return change('Page blanche, à toi de jouer',()=>{const fx=new Set(placesOf(l).filter(y=>fixeA(l,y)||C.B[y].moi||l.days.some(d=>d.lock?.includes(y))));l.mien=1;delete l.tri;BILAN=null;l.days=l.days.map(d=>({ids:d.ids.filter(y=>fx.has(y)),eve:fx.has(d.eve)?d.eve:null,rain:false,lock:d.lock||[]}));rangerTout(l)});
 if('cpi'in x){a.disabled=true;a.textContent='On cherche...';return setTimeout(()=>{const av=new Set(placesOf(l));change('',()=>{const w=(l.tri?.plus||[]).filter(y=>C.B[y]);if(w.length)metLibres(l,w);w.forEach(y=>av.add(y));l.mien=1;completer(l)});const n=placesOf(l).filter(y=>!av.has(y)).length;toast(n?`${n} idée${n>1?'s':''} ajoutée${n>1?'s':''}`:'Rien d’autre ne rentre sans bousculer tes journées',true)},60)}
 if('cpfin'in x){a.disabled=true;if(l.tri?.plus?.length)a.textContent='On organise...';return setTimeout(finCompo,l.tri?.plus?.length?60:0)}
 if((x.da||x.dax||'dam'in x)&&!JA)return;if(x.da)return agitA(x.da,x.k);
 if(x.dax){agitA(x.dax,'x');return $('dac').querySelector('button')?.focus({preventScroll:true})}
 if('dam'in x){const n=JA.q.trim(),j=JA.j;if(j>=0)day=j;JA.moi=1;$('dact').close();return ficheMoi(null,undefined,{n,sans:1})}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-vj]');if(a)JV=+a.dataset.vj});
document.addEventListener('change',e=>{const id=e.target.dataset?.cj;if(!id||!TR||e.target.value==='')return;const l=L(),j=+e.target.value,p=C.B[id];change(j<0?`${p.n} : on lui cherchera un jour`:`${p.n} passe au ${lab(date(l,j))}`,()=>mettreJour(l,id,j));$('cpj').querySelector(`[data-cj="${CSS.escape(id)}"]`)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id!=='daq'||!JA)return;JA.q=e.target.value;listeA();$('dal').scrollTop=0});
// Entrée ajoute le premier résultat, et on peut taper le suivant
document.addEventListener('keydown',e=>{if(e.target.id!=='daq'||e.key!=='Enter')return;e.preventDefault();if(!JA||!normQ(JA.q))return;const b=[...$('dal').querySelectorAll('[data-da]')].find(b=>b.dataset.k!=='x');
 // Fermé ce jour-là : on le dit, on ne choisit pas un autre jour à sa place
 if(b&&(b.disabled||+b.dataset.k!==JA.j)){const p=C.B[b.dataset.da],t=b.disabled?'':pasLa(L(),p,date(L(),JA.j));JA.dit=b.disabled?`${p.n} : ${low(b.querySelector('small').textContent)}.`:t==='pas ce jour-là'?`${p.n}, ce n’est pas ce jour-là.`:`${p.n} : ${t} ce jour-là.`;majA();JA.dit='';return}
 (b||$('dal').querySelector('[data-dam]')).click()});
// L'annonce de fermeture peut arriver après une réouverture rapide : on ne touche alors à rien
$('dact').addEventListener('close',()=>{if($('dact').open)return;const j=JA?.j,m=JA?.moi;JA=null;if(!m&&view==='composer')$('cpj').querySelector(`[data-cpa="${j}"]`)?.focus({preventScroll:true})});
