// Où c'est : la carte en grand sur une seule activité, avec le logement et les autres choix pour se repérer.
let OU=null;
const boutonOu=(p,cl,txt='Carte')=>h`<button type="button" class="${cl}" data-ou="${p.id}" aria-label="${txt} : ${p.n}">${ic('lieu')}${txt}</button>`;
// Le bas de la carte : le trajet depuis le logement, le choix le plus proche, et ce qu'on peut faire
function carteLieu(id){const l=L(),p=C.B[id],ou=ouPrevu(l),sel=Tri.lit(l),j=ou[id],y=nuit(l,j??day)||(l.log||[])[0],quand=i=>`prévu ${short(date(l,i)).toLowerCase()}`,par=t=>ic(t.h==='à pied'||!t.m?'pied':C.car?'auto':'train'),
  v=y&&(p.exc?{m:p.tr?.[0]||60,h:p.tr?.[1]||C.mv}:travel(y.p,p.p,l.f)),q=p.exc?null:[...sel].map(x=>C.B[x]).filter(x=>x&&x.id!==id&&!x.exc).sort((a,b)=>km(a.p,p.p)-km(b.p,p.p))[0],w=q&&travel(p.p,q.p,l.f),
  va=l.days.some((_,i)=>hours(l,p,date(l,i))),on=sel.has(id);
 put('glieu',h`<h2>${p.n}</h2><p>${C.z[p.z]}${j===undefined?'':h`, <b>${quand(j)}</b>`}</p><ul>${v?h`<li>${par(v)}<span>${v.m?h`<b>${dur(v.m/60)}</b> ${v.h} depuis ${y.n}`:h`<b>Juste à côté</b> de ${y.n}`}</span></li>`:''}${q?h`<li>${par(w)}<span><b>${q.n}</b> ${w.m?`à ${dur(w.m/60)} ${w.h}`:'juste à côté'}${ou[q.id]===undefined?', dans tes choix':`, ${quand(ou[q.id])}`}</span></li>`:''}</ul>
 <div class="acts">${view==='explorer'&&va?h`<button type="button" class="${on?'b':'go'}" data-choix="${id}" aria-pressed="${on}">${on?h`${ic('ok')}Choisi`:h`${ic('plus')}Choisir`}</button>`:''}<button type="button" class="b" data-ouf="${id}">${p.moi?'Modifier':'Voir la fiche'}</button>${ext(itin(y&&!p.exc?ouDort(y,C.n):'',ouLieu(p),v?.h),'Itinéraire')}</div>`)}
function surCarte(id){const l=L();use(l);const p=C.B[id],g=$('grand'),b=base(l);if(!p)return;OU=id;const ouvert=g.open;if(ouvert&&$('fiche').open)$('fiche').close();
 g.classList.add('situe');g.setAttribute('aria-label',`Où se trouve ${p.n}`);if(!ouvert)g.showModal();carteLieu(id);
 const m=grandeCarte(),ou=ouPrevu(l),sel=Tri.lit(l),y=dodo(l,ou[id]??day),ici={p:p.p,la:1,id,ph:ph(id),nom:p.n},
  // Tes choix les plus proches d'abord, puis quelques grands lieux de la ville ; peu sur téléphone, pour que le lieu reste au premier plan
  [nb,tot]=g.clientWidth<760?[5,8]:[12,18],gr=[...[...sel].map(x=>C.B[x]).filter(x=>x&&x.id!==id&&ph(x.id)).sort((a,b)=>km(a.p,p.p)-km(b.p,p.p)).slice(0,nb).map(x=>({id:x.id,p:x.p,nom:x.n,sel:1,j:ou[x.id]===undefined?'choisi':short(date(l,ou[x.id])).toLowerCase()})),...phares(C).filter(x=>x.id!==id&&!sel.has(x.id))].slice(0,tot);
 m.large=false;m.pick=null;$('mville').hidden=$('moi2').hidden=true;g.querySelector('[data-moi]').hidden=true;put('gm2','');$('m3d').hidden=!b;$('mhint').hidden=!!b;$('mhint').textContent='Pas encore de fond de carte pour cette destination';
 const W=g.clientWidth,H=g.clientHeight,c=$('glieu').getBoundingClientRect(),large=W>=760;
 m.set(b,C.c,[ici],[y],{star:1,anim:1,phares:gr,marge:large?{top:110,bottom:90,left:Math.min(c.width+70,W*.5),right:110}:{top:Math.min(150,H*.22),bottom:Math.min(c.height+50,H*.55),left:50,right:64}}).then(()=>{$('m3d').hidden=!b||!!m.repli})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ou],[data-ouf]');if(!a||!TR)return;if(a.dataset.ou)return surCarte(a.dataset.ou);const id=a.dataset.ouf;if($('fiche').open)$('grand').close();fiche(id)});
