// Sur place : le bon moment de chaque visite, sa position sur la carte, les idées pour un creux, une étape changée d'un geste.
// Les fonctions lisent le voyage ouvert dans app.js (TR, day, L...).
Object.assign(IC,{lune:'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z',ici:'M12 2v3M12 19v3M2 12h3M19 12h3M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5'});

// --- Le bon moment
const QUAND={tot:['temps','Tôt, avant la foule','tôt le matin'],matin:['temps','Le matin, comme conseillé','le matin'],aprem:['temps','L’après-midi, comme conseillé','l’après-midi'],fin:['temps','En fin de journée','en fin de journée'],couchant:['temps','','au coucher du soleil'],soir:['lune','À la nuit tombante','à la nuit tombante'],nuit:['lune','Une fois la nuit tombée','une fois la nuit tombée'],bord:['temps','À l’écart de la foule','tôt le matin ou en fin de journée']};
const bonMoment=(l,o,iso)=>o.p.exc||l.mien&&l.rg?.[o.p.id]?.m?null:auBon(o.p,o.t,hours(l,o.p,iso),sun(C,iso));
const puceMoment=(l,o,iso)=>{if(bonMoment(l,o,iso)!==true)return'';const[i,t]=QUAND[o.p.mo];return h`<span>${ic(i)}${t||`Coucher du soleil à ${fmt(sun(C,iso).down)}`}</span>`};
// À contre-moment : on le dit, avec l'heure conseillée et de quoi corriger d'un geste
function horsMoment(l,o,iso){if(rdv(l,o.p.id,iso))return'';if(bonMoment(l,o,iso)!==false)return'';const S=sun(C,iso),w=creneau(o.p,hours(l,o.p,iso),S),v=w&&(viser(o.p,hours(l,o.p,iso),S)||w[0]),lk=l.days[day].lock?.includes(o.p.id);
 return h`<p class="mom">${ic(QUAND[o.p.mo][0])}<span>${w||o.p.mo==='bord'?h`Mieux ${QUAND[o.p.mo][2]}${v?`, vers ${fmt(Math.round(v*6)/6)}`:''}.`:h`Ses horaires ce jour-là ne permettent pas d’y aller ${QUAND[o.p.mo][2]}.`} ${lk||l.mien?'':h`<button type="button" class="lnk" data-caler="${o.p.id}">Mettre à la bonne heure</button>`}</span></p>`}
// Toutes les étapes du voyage à contre-moment : [jour, id]
const contreMoment=l=>runs(l).flatMap((r,i)=>r.out.filter(o=>o.p&&!l.days[i].lock?.includes(o.p.id)&&!l.days[i].tant?.includes(o.p.id)&&bonMoment(l,o,date(l,i))===false).map(o=>[i,o.p.id]));
function remetsHeures(l,liste){const avant=new Set(liste.map(x=>x[1]));for(let k=0;k<3&&liste.length;k++){for(const[,id]of liste){const j=l.days.findIndex(d=>d.ids.includes(id)||d.eve===id);if(j>=0)caler(l,j,id)}liste=contreMoment(l)}
 for(const[i,id]of liste)(l.days[i].tant??=[]).push(id);return{n:[...avant].filter(id=>!liste.some(x=>x[1]===id)).length,non:liste.map(x=>C.B[x[1]].n)}}
function calerTout(id){const l=L(),li=id?[[day,id]]:contreMoment(l);let r;if(id){const j=caler(plainL(l),day,id);use(l);if(j<0)return toast(`Aucun créneau ne s’y prête pendant ton séjour. Garde ${C.B[id].n} ici, ou change-la.`)}
 change('',()=>{r=remetsHeures(l,li);if(id){const j=l.days.findIndex(d=>d.ids.includes(id)||d.eve===id);if(j>=0)day=j}});
 if(id){const o=runs(L())[day].out.find(o=>o.p?.id===id);return toast(`${C.B[id].n} passe ${o?`à ${fmt(o.t)}`:'à la bonne heure'}, ${lab(date(l,day))}`,true)}
 toast(`${r.n?`${r.n} étape${r.n>1?'s':''} remise${r.n>1?'s':''} à la bonne heure`:'Aucun meilleur créneau trouvé'}${r.non.length?`. Sans créneau : ${enumere(r.non)}`:''}`,true)}
const plainL=l=>({...l,days:JSON.parse(JSON.stringify(l.days))});

// --- Où je suis. La position reste dans le navigateur : elle n'est ni enregistrée ni envoyée.
const Moi={p:null,prec:0,w:null,err:'',cherche:false,neuf:false,
 actif(){return this.w!==null},
 lance(){if(this.actif())return this.stop();this.err='';if(!navigator.geolocation){this.err='Ce navigateur ne sait pas donner ta position.';return this.dessine()}this.cherche=true;this.neuf=true;
  this.w=navigator.geolocation.watchPosition(q=>{this.cherche=false;this.err='';this.p=[q.coords.latitude,q.coords.longitude];this.prec=q.coords.accuracy;this.dessine()},e=>{if(this.p&&e.code!==1)return;this.stop();this.err=e.code===1?'La position est bloquée pour ce site. Autorise-la dans les réglages de ton navigateur, puis réessaie.':e.code===3?'Ta position met trop de temps à arriver. Réessaie dehors ou près d’une fenêtre.':'Ta position est introuvable pour l’instant. Vérifie que la localisation est activée.';this.dessine()},{enableHighAccuracy:true,timeout:20000,maximumAge:15000});this.dessine()},
 stop(){if(this.w!==null)navigator.geolocation.clearWatch(this.w);this.w=null;this.p=null;this.cherche=false;this.dessine()},
 // Sur place, on garde le point ; loin de la ville, il sortirait de la carte
 proche(){return this.p&&km(this.p,C.c)<(C.car?400:60)},
 suivante(){const l=L(),r=runs(l)[day],s=situe(TR),ce=s.iso&&s.leg===leg&&s.day===day,M=moments(r,l,day),t=ce?maintenant(C.tz).t:-1;if(!M.length)return null;const e=etat(M,t,JJ?.k||0);if(e.fini)return{fini:1};const m=M.slice(e.i+(e.pos==='la'&&e.m.k==='visite'?1:0)).find(m=>m.p);return m?{m,ce}:{fini:1}},
 dessine(){const on=this.actif();document.querySelectorAll('[data-moi]').forEach(b=>{b.setAttribute('aria-pressed',on);b.classList.toggle('charge',this.cherche)});if(!TR||view!=='planning')return;
  const l=L();let t='';if(this.err)t=h`<p>${this.err}</p>`;else if(this.cherche)t=h`<p>On cherche ta position...</p>`;
  else if(this.p&&!this.proche())t=h`<p><b>Tu es encore à ${Math.round(km(this.p,C.c)).toLocaleString('fr-FR')} km.</b> Ton point s’affichera sur la carte une fois sur place.</p>`;
  else if(this.p){const s=this.suivante();if(!s)t=h`<p>Rien de prévu ce jour-là.</p>`;else if(s.fini)t=h`<p><b>Plus rien de prévu aujourd’hui.</b></p>`;else{const k=km(this.p,s.m.p),pied=Math.max(1,Math.round(k*1.3*13)),tr=travel(this.p,s.m.p,l.f),d=k<1?`${Math.max(10,Math.round(k*1300/50)*50)} m`:`${(k*1.3).toFixed(1).replace('.',',')} km`;
   t=h`<p><small>${s.ce?'Prochaine étape':'Première étape de cette journée'}${s.m.t?`, prévue à ${fmt(s.m.t)}`:''}</small><b>${s.m.n}</b> ${k<.08?'Tu y es.':h`À ${d}, ${pied>90?'':`environ ${pied} min à pied`}${pied>30&&tr.h&&tr.h!=='à pied'?`${pied>90?'environ':', ou'} ${tr.m} min ${tr.h}`:''}.`}${this.prec>400?' Ta position est encore approximative.':''}</p>${k<.08?'':ext(versMaps({...s.m,tr:{h:pied>30?tr.h:'à pied'}},C),h`${ic('cap')}Y aller`,'b')}`}}
  for(const i of['moi1','moi2']){const e=$(i);put(i,t);e.hidden=!t}
  const p=on&&this.proche()?this.p:null,s=p&&this.suivante();for(const c of[CT,C2])c?.moi?.(p,this.neuf&&s?.m?.p);if(p)this.neuf=false}};
document.addEventListener('click',e=>{if(e.target.closest('[data-moi]'))Moi.lance()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&Moi.actif()){Moi.pause=true;navigator.geolocation.clearWatch(Moi.w);Moi.w=null}else if(!document.hidden&&Moi.pause){Moi.pause=false;Moi.p=null;Moi.lance();Moi.neuf=false}});

// --- J'ai une heure devant moi : ce qui est ouvert tout près pendant un temps libre
// i : rang du temps libre dans la journée déroulée
function ideesLibre(l,r,i){const iso=date(l,day),S=sun(C,iso),o=r.out[i],s=situe(TR),ce=s.iso&&s.leg===leg&&s.day===day,now=ce?maintenant(C.tz).t:0,t0=Math.max(o.t,ce&&now<o.t+o.free?now:0),reste=o.t+o.free-t0,av=r.out.slice(0,i).filter(x=>x.p).at(-1)?.p,moi=ce&&Moi.p&&Moi.proche()?Moi.p:null,de=moi||(o.lit===0&&o.lib==='soir'?dodo(l,day):av?.p)||dodo(l,day)||C.c,no=taken(l,-1),d=l.days[day],k0=av?d.ids.indexOf(av.id)+1:0;
 const L2=C.P.filter(p=>!p.exc&&!p.moi&&!no.has(p.id)&&!(d.rain&&p.out)&&!REV.has(p.id)).map(p=>{const tr=travel(de,p.p,l.f),h_=hours(l,p,iso),t=Math.max(t0+tr.m/60,h_?h_[0]:0);if(!h_||tr.m>20||t-t0-tr.m/60>.3||t+Math.min(p.d,.75)>h_[1]||t+p.d-t0>Math.max(reste,.75)+.25||auBon(p,t,h_,S)===false||p.jour&&t+p.d>S.down+.4||(p.k==='d'&&t>18.6&&t>S.down+.6))return null;
  // Est-ce qu'il rentre dans le planning sans bousculer le reste ?
  let place=null;if(p.k!=='e'&&d.ids.length<9)for(const k of[k0,k0+1,k0-1]){if(k<0||k>d.ids.length)continue;const q={...d,ids:d.ids.toSpliced(k,0,p.id)},z0=run(l,day,q),z=z0.ok?z0:run(l,day,q,1),e=z.out.find(x=>x.p?.id===p.id);if(z.ok&&e&&e.t>=t0-.1&&e.t<=t0+reste+.35&&auBon(p,e.t,h_,S)!==false&&(!place||Math.abs(e.t-t0)<Math.abs(place.t-t0)))place={q,t:e.t}}
  return{p,tr,t,fin:h_[1],place,v:score(l,p,day)-tr.m*.18+(place?1.5:0)-(p.book?3:0)}}).filter(Boolean).sort((a,b)=>b.v-a.v).slice(0,3);
 return{l:L2,moi:!!moi,ce,de:moi?'de là où tu es':o.lit===0&&o.lib==='soir'?'de ton logement':av?`de ${av.n}`:'de ton logement'}}
let IDEES=[];
function boiteLibre(l,r,i){const x=ideesLibre(l,r,i);IDEES=x.l;use(l);
 return h`<div class="alt lib"><b>${x.l.length?`Ouvert tout près ${x.de}`:'Rien d’ouvert à moins de 20 minutes à ce moment-là'}</b>${x.l.length?h`<ul>${x.l.map((a,j)=>h`<li class="${ph(a.p.id)?'':'nop'}">${ph(a.p.id)?h`<button type="button" class="vue" data-fiche="${a.p.id}" tabindex="-1" aria-hidden="true">${img(a.p.id)}</button>`:''}<div><button type="button" class="lnk" data-fiche="${a.p.id}">${a.p.n}</button><small>${a.tr.m?`${a.tr.m} min ${a.tr.h}`:'Juste à côté'}, ${dur(a.p.d)} sur place, ${price(a.p)}</small>${a.p.book?h`<small>Billet à prendre en ligne avant d’y aller</small>`:''}<small>${sure(l,a.p,date(l,day))?`Ouvert jusqu’à ${fmt(a.fin)}`:`Ouvert en principe jusqu’à ${fmt(a.fin)}, à confirmer`}</small><div class="acts">${a.place?h`<button type="button" class="b" data-idee="${j}" aria-label="Ajouter ${a.p.n} à ${fmt(a.place.t)}">Ajouter à ${fmt(a.place.t)}</button>`:''}${ext(versMaps({ou:a.p.n+', '+C.n,tr:a.tr},C),h`${ic('cap')}Y aller`,'q')}${a.p.book&&!estPris(a.p)?boutonBillet(a.p,'q'):''}</div></div></li>`)}</ul>`:h`<p>Profite pour souffler, ou regarde toutes les idées dans <a href="#explorer">Explorer</a>.</p>`}${x.ce&&!x.moi?h`<button type="button" class="q" data-moi>${ic('ici')}Chercher autour de moi</button>`:''}</div>`}

// --- Une autre idée au même endroit de la journée, sans toucher au reste
// k : rang dans la journée, ou 'e' pour la soirée. Rend {o, p, loin} ou null.
function autreIdee(l,k,tour){const d=l.days[day],id=k==='e'?d.eve:d.ids[k],a=C.B[id],iso=date(l,day),S=sun(C,iso),no=taken(l,-1);if(!a)return null;const cl=coeur(d),kind=k==='e'?'e':a.exc?'exc':'d',vus=tour?[]:d.no||[];
 const c=pool(l,day,kind,-1).filter(p=>!no.has(p.id)&&!vus.includes(p.id)).map(p=>{const o=k==='e'?{...d,eve:p.id}:{...d,ids:d.ids.with(k,p.id)},r=run(l,day,o),e=r.out.find(x=>x.p?.id===p.id);if(!r.ok||!e||bonMoment(l,e,iso)===false)return null;const dist=km(a.p,p.p),pres=p.z===a.z||dist<1.6;return{o,p,loin:!pres&&!a.exc,v:rate(l,day,o,cl)-dist*1.2+(pres?6:0)+(p.t[0]===a.t[0]?1:0)}}).filter(x=>x&&x.v>-1e8&&(!x.loin||km(a.p,x.p.p)<9||a.exc)).sort((x,y)=>y.v-x.v);
 return c[0]||null}
function remplace(k){const l=L(),d=l.days[day],id=k==='e'?d.eve:d.ids[k],a=C.B[id];if(!a)return false;if(a.moi||d.lock?.includes(id)){toast(a.moi?'C’est ton étape : elle garde sa place.':'Étape bloquée. Débloque-la pour la changer.');return false}
 let x=autreIdee(l,k),tour=0;if(!x&&d.no?.length){x=autreIdee(l,k,1);tour=1}if(!x){toast('Rien d’autre ne tient à cette heure-là.');return false}
 change(`${x.p.n} remplace ${a.n}${x.loin?', un peu plus loin':''}`,()=>{l.days[day]={...x.o,no:tour?[id]:[...new Set([...(d.no||[]),id])]}});return x.p.id}
// Plus de place : le lieu quitte les dates du voyage, et une autre idée prend son créneau
function plusDePlace(id){const l=L(),p=C.B[id];if(!p)return;const j0=day,L2=[],noms=[],pris=[];
 l.days.forEach((d,i)=>{const k=d.eve===id?'e':d.ids.indexOf(id);if(k===-1)return;day=i;const x=l.mien?null:autreIdee(l,k)||autreIdee(l,k,1),ok=x&&!pris.includes(x.p.id);if(ok){noms.push(x.p.n);pris.push(x.p.id)}
  const o=ok?x.o:k==='e'?{...d,eve:null}:{...d,ids:d.ids.filter(y=>y!==id)};L2.push([i,{...o,late:null,lock:(d.lock||[]).filter(y=>y!==id)}])});day=j0;
 change(noms.length?`${p.n} : complet. ${noms.join(' et ')} à la place`:L2.length?`${p.n} : complet, retiré de ton planning`:`${p.n} : complet, plus proposé à ces dates`,()=>{(l.plein??={})[id]=[l.f.start,date(l,l.f.n-1)];for(const[i,o]of L2)l.days[i]=o;Partis.met(id);if(l.hb)delete l.hb[id];TR.done=TR.done.filter(y=>y!=='b-'+id)})}
function encorePlace(id){const l=L();change(`${C.B[id].n} : de nouveau proposé`,()=>{(l.plein??={})[id]=0})}
// Le geste : l'étape suit le doigt, puis laisse la place
let GL=null;
const finGl=()=>{const g=GL;GL=null;if(!g)return;g.li.classList.remove('gliss','pret');g.bl.style.transform='';};
$('tl').addEventListener('pointerdown',e=>{if(GL||e.button||!e.isPrimary)return;const bl=e.target.closest('.st .bl');if(!bl||e.target.closest('.grip'))return;if(e.pointerType==='mouse'&&!e.target.closest('.pho'))return;if(e.pointerType!=='mouse'&&(e.clientX<22||e.clientX>innerWidth-22))return;GL={li:bl.closest('.st'),bl,x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp,go:0,dx:0}});
addEventListener('pointermove',e=>{const g=GL;if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.go){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){GL=null;return}if(Math.abs(dx)<12)return;if(!g.li.isConnected){GL=null;return}g.go=1;try{g.bl.setPointerCapture(g.id)}catch{}g.li.classList.add('gliss');g.li.style.setProperty('--gt',g.bl.offsetTop+'px');g.li.style.setProperty('--gh',g.bl.offsetHeight+'px')}g.dx=dx;const w=g.bl.offsetWidth;g.li.classList.toggle('pret',Math.abs(dx)>Math.min(110,w*.3));g.li.dataset.sens=dx<0?'g':'d';g.bl.style.transform=`translateX(${dx}px)`});
const lache=e=>{const g=GL;if(!g||e.pointerId!==g.id)return;if(!g.go){GL=null;return}const w=g.bl.offsetWidth,vite=Math.abs(g.dx)/Math.max(1,e.timeStamp-g.t)>.55&&Math.abs(g.dx)>46,ok=e.type==='pointerup'&&(Math.abs(g.dx)>Math.min(110,w*.3)||vite),sg=Math.sign(g.dx),x=g.dx,bl=g.bl,k=g.li.dataset.k;
 // Le clic qui suit un glissé ne doit rien ouvrir
 addEventListener('click',q=>{q.stopPropagation();q.preventDefault()},{capture:true,once:true,signal:AbortSignal.timeout(60)});
 finGl();const n=ok&&remplace(k);if(!n){move(bl,[{transform:`translateX(${x}px)`},{transform:'none'}],{duration:260});return}
 try{localStorage.setItem('viree-g','1')}catch{}const nv=$('tl').querySelector(`[data-id="${CSS.escape(n)}"]`);if(nv)move(nv.querySelector('.bl'),[{opacity:0,transform:`translateX(${sg*-70}px)`},{opacity:1,transform:'none'}],{duration:380})};
addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
$('tl').addEventListener('dragstart',e=>{if(e.target.closest('.pho'))e.preventDefault()});
// L'astuce s'affiche tant que le geste n'a jamais servi
const astuce=()=>{try{return!localStorage.getItem('viree-g')}catch{return true}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-caler],[data-autre],[data-libre],[data-idee]');if(!b||!TR||view!=='planning')return;const x=b.dataset;
 if(x.caler!==undefined)return calerTout(x.caler);
 if(x.autre!==undefined){const n=remplace(x.autre==='e'?'e':+x.autre);if(n)$('tl').querySelector(`[data-id="${CSS.escape(n)}"] [data-autre]`)?.focus({preventScroll:true});return}
 if(x.libre!==undefined){const k='libre'+x.libre;openK=openK===k&&!('va'in x)?null:k;draw();if('va'in x)$('tl').querySelector(`[data-libre="${x.libre}"]`)?.closest('li').scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'});return $('tl').querySelector(`[data-libre="${x.libre}"]`)?.focus({preventScroll:true})}
 const a=IDEES[x.idee],l=L();if(a?.place)change(`${a.p.n} ajouté à ${fmt(a.place.t)}`,()=>{l.days[day]=a.place.q})});
