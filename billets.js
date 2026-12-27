// Les billets : un bouton qui ouvre directement la billetterie, puis « c'est réservé ? » au retour.
// Sur un lieu, bi : sa page de billetterie (à défaut, son site officiel) ; ep : billets épuisés, il ne reste que la revente officielle.
const estPris=p=>TR.done.includes('b-'+p.id);
const billetU=p=>url(p.bi)?p.bi:url(p.u)?p.u:'https://www.google.com/search?q='+encodeURIComponent(`${p.n} ${C.n} billets site officiel`);
const boutonBillet=(p,c='res')=>{const t=p.ep?'Voir la revente':'Réserver';return h`<a class="${c}" href="${billetU(p)}" target="_blank" rel="noopener" data-billet="${p.id}" aria-label="${t} : ${p.n} (nouvel onglet)">${ic('billet')}${t}</a>`};
// Les billetteries, déjà ouvertes pendant cette visite : la question s'affiche à la place du bouton
const Partis={k:'viree-billets',s:null,lit(){if(!this.s){this.s=new Set();try{this.s=new Set(JSON.parse(sessionStorage.getItem(this.k)||'[]'))}catch{}}return this.s},a(id){return this.lit().has(TR.id+id)},
 met(id,oui){this.lit()[oui?'add':'delete'](TR.id+id);try{sessionStorage.setItem(this.k,JSON.stringify([...this.s]))}catch{}}};
// Un créneau de billetterie commence au quart d'heure
const quartH=t=>fmt(Math.floor(t*4+.01)/4);
function resa(p,quand,o={}){if(!p.book||estPris(p))return'';
 if(Partis.a(p.id))return h`<div class="resa ask" role="group" aria-label="Billet pour ${p.n}"><b>C’est réservé ?</b><button type="button" class="b" data-resa="${p.id}">Oui</button>${o.loin?'':h`<button type="button" class="b" data-plein="${p.id}">C’est complet</button>`}<a class="lnk" href="${billetU(p)}" target="_blank" rel="noopener" data-billet="${p.id}">Rouvrir le site</a></div>`;
 return h`<div class="resa">${boutonBillet(p)}${p.ep?h`<small class="ep">Billets épuisés</small>`:quand?h`<small>${quand}</small>`:''}${o.deja?h`<button type="button" class="lnk" data-resa="${p.id}" aria-label="${p.n} : c’est déjà réservé">Déjà fait</button>`:''}</div>`}
// Tous les billets du voyage, dans l'ordre des visites
function listeBillets(l){const fait=y=>TR.done.includes(y.k),n=l.filter(fait).length,o=l.toSorted((a,b)=>fait(a)-fait(b)||a.B.iso.localeCompare(b.B.iso)||a.B.t-b.B.t);
 return h`<section id="billets"><h3>Tes billets<span>${n===l.length?'tout est réservé':`${n} sur ${l.length} réservé${n>1?'s':''}`}</span></h3><ul>${o.map(y=>{const{p,iso,t,ici,plein}=y.B,pris=fait(y);return h`<li data-key="${y.k}" class="${pris?'fait':''}">${y.im?img(y.im):''}<div><h4>${ici?h`<button type="button" class="lnk" data-fiche="${p.id}">${p.n}</button>`:p.n}</h4><p class="inf"><span><b>${short(iso)}, ${fmt(t)}</b></span><span>${cap(price(p))}</span></p>${pris?h`<div class="resa"><span class="etq ok">${ic('ok')}Réservé</span><button type="button" class="lnk" data-xresa="${p.id}" aria-label="${p.n} : annuler, ce n’est pas réservé">Annuler</button></div>`:plein?h`<div class="resa"><small class="ep">Complet à cette date</small>${ici?h`<button type="button" class="lnk" data-plein="${p.id}">Trouver autre chose</button>`:''}</div>`:resa(p,y.B.vite&&!p.ep?'Se remplit vite':'',{deja:1,loin:!ici})}</div></li>`})}</ul></section>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-billet],[data-xresa]');if(!a||!TR)return;const x=a.dataset;
 if(x.xresa)return change('Noté, ce billet reste à prendre',()=>{Partis.met(x.xresa);TR.done=TR.done.filter(y=>y!=='b-'+x.xresa);for(const g of TR.legs)for(const d of g.days)if(d.lock)d.lock=d.lock.filter(y=>y!==x.xresa)});
 if(Partis.a(x.billet))return;Partis.met(x.billet,1);
 // On laisse d'abord le nouvel onglet s'ouvrir, puis le bouton devient une question
 setTimeout(()=>{if($('trip').hidden)return;draw();if(!$('fiche').open)document.querySelector(`[data-resa="${CSS.escape(x.billet)}"]`)?.focus({preventScroll:true})},400)});
