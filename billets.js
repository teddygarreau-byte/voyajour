// Les billets : un bouton qui ouvre directement la billetterie, puis « c'est réservé ? » au retour.
// Sur un lieu, bi : sa page de billetterie (à défaut, son site officiel) ; ep : billets épuisés, il ne reste que la revente officielle.
const estPris=p=>TR.done.includes('b-'+p.id);
const billetU=p=>url(p.bi)?p.bi:url(p.u)?p.u:'https://www.google.com/search?q='+encodeURIComponent(`${p.n} ${C.n} billets site officiel`);
const boutonBillet=(p,c='res')=>{const t=p.ep?'Voir la revente':'Réserver';return h`<a class="${c}" href="${billetU(p)}" target="_blank" rel="noopener" data-billet="${p.id}" aria-label="${t} : ${p.n} (nouvel onglet)">${ic('billet')}${t}</a>`};
// Les billetteries, déjà ouvertes pendant cette visite : la question s'affiche à la place du bouton
const Partis={k:'viree-billets',s:null,lit(){if(!this.s){this.s=new Set();try{this.s=new Set(JSON.parse(sessionStorage.getItem(this.k)||'[]'))}catch{}}return this.s},a(id){return this.lit().has(TR.id+id)},
 met(id,oui){this.lit()[oui?'add':'delete'](TR.id+id);try{sessionStorage.setItem(this.k,JSON.stringify([...this.s]))}catch{}}};
// L'heure notée pour un lieu, si son étape est bien ce jour-là
const heureB=(l,p,iso)=>{const t=estPris(p)?rdv(l,p.id,iso):0;return t?fmt(t):''};
const etqB=(l,p,iso)=>{const t=heureB(l,p,iso);return h`<span class="etq ok">${ic('ok')}${t?`Billet à ${t}`:'Réservé'}</span>`};
const avecHeure=p=>!REV.has(p.id);
// La fenêtre « à quelle heure ? » : elle s'ouvre quand on dit que c'est réservé, ou pour corriger
let HB=null;
const hhmm=t=>{const m=Math.round(t*60);return`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
function demandeHeure(id){const g=[leg,...TR.legs.keys()].find(i=>placesOf(TR.legs[i]).includes(id));if(g===undefined)return;const l=use(TR.legs[g]),p=C.B[id];if(p.moi){use(L());return ficheMoi(id)}
 if(!avecHeure(p)){use(L());return noteBillet(g,id)}
 const j=l.days.findIndex(d=>d.ids.includes(id)||d.eve===id),e=runs(l)[j].out.find(o=>o.p?.id===id),x=l.hb?.[id],iso=x?.[0]||date(l,j),t=x?x[1]:Math.floor((e?.t||10)*4+.01)/4;HB={g,id};
 put('dheure',h`<div class="vt"><h2 id="dht">À quelle heure est ton billet ?</h2><button type="button" class="b" data-ferme>Fermer</button></div><form id="hbf"><p class="hbl"><b>${p.n}</b>Note l’heure d’entrée écrite sur ton billet : la journée se range autour.</p><div class="fine">${l.f.n>1?h`<div><label for="hbj">Jour</label><select id="hbj">${l.days.map((_,i)=>h`<option value="${date(l,i)}" ${date(l,i)===iso?h`selected`:''}>${short(date(l,i)).replace(/^(...)\S*/,'$1.')}</option>`)}</select></div>`:h`<input type="hidden" id="hbj" value="${iso}">`}<div><label for="hbt">Heure d’entrée</label><input id="hbt" type="time" required value="${hhmm(t)}"></div></div><p class="meta" id="hbo" role="status"></p><div class="acts"><button class="go">Enregistrer</button>${x?h`<button type="button" class="q" data-sansh>Enlever l’heure</button>`:h`<button type="button" class="q" data-sansh>Je ne connais pas l’heure</button>`}</div></form>`);
 use(L());ditHeure();$('dheure').showModal();$('hbt').focus({preventScroll:true})}
const lisHeure=()=>{const v=$('hbt').value;if(!/^\d\d:\d\d/.test(v))return null;const t=hm(v);return t<4?t+24:t};
// Ce qu'on sait des horaires ce jour-là : un repère, jamais un refus, c'est le billet qui a raison
function ditHeure(){const l=use(TR.legs[HB.g]),p=C.B[HB.id],iso=$('hbj').value,o=hours(l,p,iso),t=lisHeure();$('hbo').textContent=t===null?'':!o?'D’après nos infos, c’est fermé ce jour-là. Vérifie la date sur ton billet.':t<o[0]-.01||t>o[1]-.25?`D’après nos infos, c’est ouvert de ${fmt(o[0])} à ${fmt(o[1])}. Vérifie l’heure sur ton billet.`:`Ouvert de ${fmt(o[0])} à ${fmt(o[1])} ce jour-là.`;use(L())}
// Enregistre un billet, avec ou sans son heure, et dit ce que ça change dans la journée
function noteBillet(g,id,iso,t){const l=use(TR.legs[g]),p=C.B[id];let r=null,dit='Réservé, on ne touche plus à cette étape';
 change(dit,()=>{use(l);BILAN=null;if(t)r=caleBillet(l,id,iso,t);else{if(l.hb)delete l.hb[id];for(const d of l.days)if([...d.ids,d.eve].includes(id))d.lock=[...new Set([...(d.lock||[]),id])]}
  Partis.met(id);TR.done=[...TR.done.filter(y=>y!=='b-'+id),'b-'+id];
  if(r){dit=`${p.n} : billet noté pour ${fmt(t)}`;if(g===leg)day=r.j;const q=r.partis.map(([x,i])=>({id:x,j:i}));if(q.length||!r.ok)BILAN={t:TR.id,g,b:{id,iso,h:t,ok:r.ok,q}}}
  use(L())});
 if(r)toast(dit,true);if(r&&g===leg&&view==='planning')$('tl').querySelector(`[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'})}
// En haut du planning : ce que ce billet a déplacé
function bilanBillet(l,b){const n=x=>C.B[x].n,va=b.q.filter(x=>x.j>=0),non=b.q.filter(x=>x.j<0);
 return h`<div class="note bil"><div><p><b>${n(b.id)}, ${lab(b.iso)} à ${fmt(b.h)}.</b> ${b.ok?C.B[b.id].moi?'La journée est rangée autour.':'La journée est rangée autour de ton billet.':'La journée ne te laisse pas y être à l’heure : regarde ton heure d’arrivée ou de départ, ou une autre étape à heure fixe trop proche.'}</p>${va.length?h`<p>${va.map((x,i)=>h`${i?', ':''}${n(x.id)} passe au ${lab(date(l,x.j))}`)}.</p>`:''}${non.length?h`<p>Plus de place pour ${enumere(non.map(x=>n(x.id)))}.</p>`:''}</div><div class="acts">${non.length?h`<button type="button" class="go" data-regroupe="${non.map(x=>x.id).join()}">Chercher une place</button>`:''}<button type="button" class="q" data-bilan>Fermer</button></div></div>`}
// Un créneau de billetterie commence au quart d'heure
const quartH=t=>fmt(Math.floor(t*4+.01)/4);
function resa(p,quand,o={}){if(!p.book||estPris(p))return'';
 if(Partis.a(p.id))return h`<div class="resa ask" role="group" aria-label="Billet pour ${p.n}"><b>C’est réservé ?</b><button type="button" class="b" data-resa="${p.id}">Oui</button>${o.loin?'':h`<button type="button" class="b" data-plein="${p.id}">C’est complet</button>`}<a class="lnk" href="${billetU(p)}" target="_blank" rel="noopener" data-billet="${p.id}">Rouvrir le site</a></div>`;
 return h`<div class="resa">${boutonBillet(p)}${p.ep?h`<small class="ep">Billets épuisés</small>`:quand?h`<small>${quand}</small>`:''}${o.deja?h`<button type="button" class="lnk" data-resa="${p.id}" aria-label="${p.n} : c’est déjà réservé">Déjà fait</button>`:''}</div>`}
// Tous les billets du voyage, dans l'ordre des visites
function listeBillets(l){const fait=y=>TR.done.includes(y.k),n=l.filter(fait).length,o=l.toSorted((a,b)=>fait(a)-fait(b)||a.B.iso.localeCompare(b.B.iso)||a.B.t-b.B.t);
 return h`<section id="billets"><h3>Tes billets<span>${n===l.length?'tout est réservé':`${n} sur ${l.length} réservé${n>1?'s':''}`}</span></h3><ul>${o.map(y=>{const{p,iso,t,ici,plein}=y.B,pris=fait(y);return h`<li data-key="${y.k}" class="${pris?'fait':''}">${y.im?img(y.im):''}<div><h4>${ici?h`<button type="button" class="lnk" data-fiche="${p.id}">${p.n}</button>`:p.n}</h4><p class="inf"><span><b>${short(iso)}, ${fmt(t)}</b></span><span>${cap(price(p))}</span></p>${pris?h`<div class="resa">${etqB(y.B.l,p,iso)}${avecHeure(p)?h`<button type="button" class="lnk" data-heure="${p.id}" aria-label="${p.n} : ${heureB(y.B.l,p,iso)?'changer':'noter'} l’heure du billet">${heureB(y.B.l,p,iso)?'Modifier':'Noter l’heure'}</button>`:''}<button type="button" class="lnk" data-xresa="${p.id}" aria-label="${p.n} : annuler, ce n’est pas réservé">Annuler</button></div>`:plein?h`<div class="resa"><small class="ep">Complet à cette date</small>${ici?h`<button type="button" class="lnk" data-plein="${p.id}">Trouver autre chose</button>`:''}</div>`:resa(p,y.B.vite&&!p.ep?'Se remplit vite':'',{deja:1,loin:!ici})}</div></li>`})}</ul></section>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-billet],[data-xresa],[data-heure],[data-resa],[data-sansh]');if(!a||!TR)return;const x=a.dataset;
 if('sansh'in x){const{g,id}=HB;$('dheure').close();return noteBillet(g,id)}
 if(x.heure||x.resa){if($('fiche').open)$('fiche').close();return demandeHeure(x.heure||x.resa)}
 if(x.xresa)return change('Noté, ce billet reste à prendre',()=>{Partis.met(x.xresa);TR.done=TR.done.filter(y=>y!=='b-'+x.xresa);for(const g of TR.legs){if(g.hb)delete g.hb[x.xresa];for(const d of g.days)if(d.lock)d.lock=d.lock.filter(y=>y!==x.xresa)}});
 if(Partis.a(x.billet))return;Partis.met(x.billet,1);
 // On laisse d'abord le nouvel onglet s'ouvrir, puis le bouton devient une question
 setTimeout(()=>{if($('trip').hidden)return;draw();if(!$('fiche').open)document.querySelector(`[data-resa="${CSS.escape(x.billet)}"]`)?.focus({preventScroll:true})},400)});
document.addEventListener('submit',e=>{if(e.target.id!=='hbf')return;e.preventDefault();const t=lisHeure(),{g,id}=HB,iso=$('hbj').value;if(t===null)return $('hbt').focus();$('dheure').close();noteBillet(g,id,iso,t)});
document.addEventListener('input',e=>{if(e.target.id==='hbt'||e.target.id==='hbj')ditHeure()});
