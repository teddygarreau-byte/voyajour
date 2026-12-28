// Une étape à soi : un resto, des amis, un spectacle. Elle a son heure, et la journée se range autour comme pour un billet.
// Elle est gardée avec le voyage (L.plus, moi:1). Le site ne la propose jamais, ne la remplace pas et ne la déplace pas.
// Sans heure donnée, le nom dit souvent si c'est plutôt le soir
const SOIR_=/\b(d[iî]n[eé]|soir|ap[eé]ro|verre|bars?\b|pubs?\b|concert|club|bo[iî]te|f[eê]te|ballet|op[eé]ra|th[eé][aâ]tre|spectacle|cocktail)/i;
const REPAS_=/\b(resto|restau|d[iî]n[eé]|d[ée]j(?![àa]\b|à)|brunch|petit.d[ée]j|pizz|burger|sushi|brasserie|bistro|manger|repas|lunch|dinner|afternoon tea)/i;
const DUREES=[[.25,'15 min'],[.5,'30 min'],[1,'1 h'],[1.5,'1h30'],[2,'2 h'],[2.5,'2h30'],[3,'3 h'],[4,'4 h'],[6,'6 h']];
// Le guide de la ville, avec les étapes du voyageur en plus. Deux séjours dans la même ville gardent chacun les leurs.
const cleVille=(t,l)=>{const k=t.legs.filter(x=>base(x)===l.base).indexOf(l);return`${l.base}~${t.id}${k>0?'-'+k:''}`};
// Une durée changée par le voyageur (l.rg) ne vaut que pour son voyage : le lieu est recopié, jamais modifié dans le guide. d0 : la durée conseillée.
// La photo d'une étape à soi : celle de l'endroit qu'on connaît
const vueMoi=x=>{if(x.ph&&PH[x.ph]&&!PH[x.id])PH[x.id]={...PH[x.ph],file:x.ph}};
const batit=l=>{(l.pack?.p||l.plus||[]).forEach(vueMoi);const du=x=>{const p=place(x),d=l.rg?.[p.id]?.d;return d?{...p,d,d0:p.d}:p},v=l.pack||VILLES[l.base];return ville(l.city,{...v,p:[...v.p,...(l.pack?[]:l.plus||[])].map(du)})};
const aDurees=l=>Object.values(l.rg||{}).some(x=>x.d);
function poseLieu(l,x){if(l.pack)l.pack.p=[...l.pack.p.filter(y=>y.id!==x.id),x];else{l.base??=l.city;l.plus=[...(l.plus||[]).filter(y=>y.id!==x.id),x];l.city=cleVille(TR,l)}batit(l);use(l)}
// Ce que le nom et le genre d'une étape disent de son heure. rep : on y mange. soi : c'est un lieu du soir. m : le moment choisi. h : l'heure donnée, sinon on en cherche une bonne.
function formeMoi(n,{rep,soi,m,h,hh}={}){const sans=h===undefined||h===null,soir=m?m==='soir':soi||SOIR_.test(n),x={k:'b',hh:hh?{a:hh[0],b:hh[1],off:[]}:sans?{a:9,b:21,off:[]}:{a:0,b:30,off:[]},...(rep?{rep:1}:{}),...(soi?{soi:1}:{})};
 if(sans&&(m==='matin'&&rep||/petit.d[ée]j|breakfast/i.test(n)))x.hh={a:7,b:12,off:[]};else if(rep){if(sans?soir:h>=16)x.eat=1;else{x.mid=1;if(sans)x.hh={a:11.5,b:16.5,off:[]}}}
 if(sans&&soir){x.k='e';x.hh={a:17.5,b:30,off:[]}}return x}
// Une étape trouvée sur la carte ou dans nos repères : elle a déjà son adresse et sa durée. Rend son numéro.
function etapeDe(l,r,j,q={}){const id='moi-'+newId().slice(1),p=r.p||litDu(l,Math.max(0,j));poseLieu(l,{id,n:r.n,z:zoneDe(p),p,d:q.d||r.d||1.5,c:0,w:4,t:[],x:'',u:'',man:1,moi:1,adr:r.p?r.adr||r.n:'',...(r.ap?{ap:r.ap}:{}),...(r.ph?{ph:r.ph}:{}),...formeMoi(r.n,{rep:r.rep,soi:r.soi,m:q.m,h:q.h,hh:r.h})});return id}
// Une étape retirée du planning n'a plus de raison d'être gardée
function netPerso(l){const la=new Set(l.days.flatMap(d=>[...d.ids,d.eve])),reste=x=>!x.moi||la.has(x.id),fini=[...(l.plus||[]),...(l.pack?.p||[])].filter(x=>!reste(x)).map(x=>x.id);if(!fini.length)return;
 if(l.plus)l.plus=l.plus.filter(reste);if(l.pack)l.pack.p=l.pack.p.filter(reste);for(const id of fini){if(l.hb)delete l.hb[id];if(l.rg)delete l.rg[id];for(const d of l.days)if(d.lock)d.lock=d.lock.filter(x=>x!==id)}}
// Sans adresse, on compte les trajets depuis le logement : quand il change, l'étape le suit
const litDu=(l,j)=>(nuit(l,j)||nuit(l,j-1))?.p||dodo(l,j)||C.c;
function suitLogis(l){l.days.forEach((d,j)=>[...d.ids,d.eve].forEach(x=>{const p=C.B[x];if(p?.moi&&!p.adr)p.p=litDu(l,j)}))}
const zoneDe=p=>C.P.reduce((m,x)=>{if(x.exc||x.moi)return m;const d=km(p,x.p);return!m||d<m.d?{d,z:x.z}:m},null)?.z||Object.keys(C.z)[0];

let MOI=null,MQ=null;// l'étape qu'on écrit : {id, q, lieu, vu}
const lisT=v=>{if(!/^\d\d:\d\d/.test(v))return null;const t=hm(v);return t<4?t+24:t};
// L'heure proposée : le soir s'il est libre, sinon le midi
function heureLibre(l){const B=bounds(l,day),d=l.days[day],m=runs(l)[day].out.find(o=>o.lib==='midi');use(l);return B.b>=21&&!d.eve?20:m?Math.ceil(Math.max(m.t,B.a+.6)*4)/4:Math.min(Math.max(B.a+1,15),Math.max(B.a,B.b-2))}
function ficheMoi(id,t0,o={}){const l=L(),p=id&&C.B[id],x=id&&l.hb?.[id],iso=x?.[0]||date(l,day),t=x?x[1]:t0??heureLibre(l),d=p?.d||(t>=18?2:1.5);if($('fiche').open)$('fiche').close();
 MOI={id:p?id:null,lieu:p?.adr?{q:p.adr,p:p.p,adr:p.adr,ap:p.ap}:null,vu:!!p};
 put('dmoi',h`<div class="vt"><h2 id="dmt">${p?'Modifier ton étape':'Ajoute ton étape'}</h2><button type="button" class="b" data-ferme>Fermer</button></div><form id="mof" autocomplete="off">
 <div><label for="mon">C’est quoi ?</label><input id="mon" maxlength="60" required value="${p?.n||o.n||''}" placeholder="Dîner, verre avec des amis, concert"></div>
 <div class="fine trio">${l.f.n>1?h`<div><label for="moj">Jour</label><select id="moj">${l.days.map((_,i)=>h`<option value="${date(l,i)}" ${date(l,i)===iso?h`selected`:''}>${short(date(l,i)).replace(/^(...)\S*/,'$1.')}</option>`)}</select></div>`:h`<input type="hidden" id="moj" value="${iso}">`}<div><label for="mot">À quelle heure ?</label><input id="mot" type="time" required value="${hhmm(t)}"></div><div><label for="mod">Combien de temps ?</label><select id="mod">${(DUREES.some(x=>x[0]===d)?DUREES:[...DUREES,[d,dur(d)]].sort((a,b)=>a[0]-b[0])).map(([v,n])=>h`<option value="${v}" ${v===d?h`selected`:''}>${n}</option>`)}</select></div></div>
 ${l.mien?h`<label class="case"><input type="checkbox" id="moh" ${p?x?'':h`checked`:o.sans?h`checked`:''}><span><b>Peu importe l’heure</b><small>On la met au meilleur moment de la journée.</small></span></label>`:''}
 <div><label for="moa">Adresse ou lieu, si tu l’as</label><input id="moa" maxlength="120" role="combobox" aria-expanded="false" aria-controls="moq" aria-autocomplete="list" aria-describedby="mox" autocomplete="off" value="${p?.adr||''}" placeholder="Nom du lieu, rue ou station"><ul id="moq" class="sga" role="listbox" aria-label="Endroits trouvés" hidden></ul><p class="meta" id="mox">Sans adresse, on compte les trajets depuis ton logement.</p></div>
 <label class="case"><input type="checkbox" id="mom" ${p?.eat||p?.mid||p?.rep?h`checked`:''}><span><b>J’y mange</b><small>On ne te garde pas de temps libre en plus pour ce repas.</small></span></label>
 <p class="err" id="moo" role="alert"></p><div class="acts"><button class="go">${p?'Enregistrer':'Ajouter à mon voyage'}</button>${p?h`<button type="button" class="q" data-xmoi="${id}">Retirer</button>`:''}</div></form>`);
 if(base(l))MQ=champAdr($('moa'),$('moq'),{id:base(l),c:ctxL(l),carte:1,sur:f=>{MOI.lieu={q:$('moa').value.trim(),p:f.p,adr:[f.n,f.adr].filter(Boolean).join(', '),ap:f.ap||'',soi:f.soi}}});else MQ=null;
 $('mon').oninput=()=>{if(!MOI.vu)$('mom').checked=REPAS_.test($('mon').value)};$('mom').onchange=()=>MOI.vu=true;if(l.mien){const m=()=>{const z=$('mot'),v=$('moh').checked;z.disabled=v;z.parentElement.hidden=v};$('moh').onchange=m;m()}if(o.n)$('mon').oninput();
 $('dmoi').showModal();$('dmoi').scrollTop=0;if(!p&&!(o.n&&tel()))$('mon').focus({preventScroll:true})}
async function noteMoi(){const l=L(),t=TR,m=MOI,n=str($('mon').value,60),iso=$('moj').value,sans=!!$('moh')?.checked,h_=sans?null:lisT($('mot').value),q=str($('moa').value,120),d=+$('mod').value,mange=$('mom').checked,dit=x=>$('moo').textContent=x,b=$('mof').querySelector('.go');
 if(!n)return $('mon').focus();if(h_===null&&!sans)return $('mot').focus();dit('');MQ?.ferme();let lieu=q&&m.lieu?.q===q?m.lieu:null;
 if(q&&!lieu){const av=b.textContent;b.disabled=true;b.textContent='On cherche l’adresse...';
  try{let y=MQ?.net(q);if(!y&&MQ){const R=await surPlan(ctxL(l),q).catch(()=>[]);if(TR!==t||MOI!==m||!$('dmoi').open)return;if(R.length>1&&!(plat(R[0].n)===plat(q)&&plat(R[1].n)!==plat(q))){dit('Il y en a plusieurs. Choisis le bon dans la liste.');return MQ.surCarte(R)}y=R[0]}y??=await trouveLogis(base(l),ctxL(l),q);if(TR!==t||MOI!==m||!$('dmoi').open)return;if(y?.choix){dit('Il y en a plusieurs. Choisis le bon dans la liste.');return MQ?.propose(y.choix)}if(!y||km(y.p,C.c)>(C.car?400:80)){dit('On ne trouve pas cet endroit. Essaie avec la rue ou la station, ou laisse vide.');return $('moa').focus()}lieu={q,p:y.p,adr:[y.n,y.adr].filter(Boolean).join(', '),ap:y.ap||'',soi:y.soi}}
  catch(z){return dit((z.msg||'La recherche d’adresse ne répond pas.')+' Tu peux laisser vide et la préciser plus tard.')}finally{b.disabled=false;b.textContent=av}}
 use(l);const j=l.days.findIndex((_,i)=>date(l,i)===iso),B=bounds(l,j);if(!j)B.a=l.f.arr;if(!sans&&(h_<B.a-.01||h_>B.b+(j<l.f.n-1?4:0)-.25))return dit(j&&j<l.f.n-1?'Choisis une heure dans la journée.':!j&&h_<B.a?`Ce jour-là, tu n’es en ville qu’à partir de ${fmt(B.a)}.`:`Ce jour-là, tu quittes la ville vers ${fmt(B.b)}.`);
 const p=lieu?.p||litDu(l,j),id=m.id||'moi-'+newId().slice(1),x={id,n,z:zoneDe(p),p,d,c:0,w:4,t:[],x:'',u:'',man:1,moi:1,adr:lieu?.adr||'',...(lieu?.ap?{ap:lieu.ap}:{}),...(m.id&&C.B[m.id]?.ph&&km(C.B[m.id].p,p)<.05?{ph:C.B[m.id].ph}:{}),...formeMoi(n,{rep:mange,soi:m.id&&C.B[m.id]?.soi||lieu?.soi,m:sans&&l.rg?.[id]?.m,h:h_})},a0=m.id&&C.B[m.id],q0=l.hb?.[id];let r;$('dmoi').close();
 // Ni le jour, ni l'heure, ni l'endroit n'ont changé : la journée garde son ordre, seules les heures d'après se décalent
 if(a0&&jourDe(l,id)===j&&km(a0.p,p)<.03&&(sans?!q0:q0&&q0[0]===iso&&Math.abs(q0[1]-h_)<.01)){change('',()=>{BILAN=null;figeMidi(l,j);poseLieu(l,x);day=j});return toast(`${n}, ${lab(iso)}${sans?'':` à ${fmt(h_)}`}`,true)}
 if(sans){change('',()=>{BILAN=null;poseLieu(l,x);if(l.hb)delete l.hb[id];mettreJour(l,id,j);day=j});return toast(`${n}, ${lab(iso)}`,true)}
 change('',()=>{BILAN=null;poseLieu(l,x);r=caleBillet(l,id,iso,h_);day=r.j;const Q=r.partis.map(([x,i])=>({id:x,j:i}));if(Q.length||!r.ok)BILAN={t:TR.id,g:leg,b:{id,iso,h:h_,ok:r.ok,q:Q}}});
 toast(`${n}, ${lab(iso)} à ${fmt(h_)}`,true);$('tl').querySelector(`[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'})}
document.addEventListener('submit',e=>{if(e.target.id!=='mof')return;e.preventDefault();noteMoi()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-perso],[data-xmoi],[data-fait]');if(!a||!TR)return;const x=a.dataset;
 if('perso'in x)return x.perso?ficheMoi(x.perso):ficheMoi(null,x.t?+x.t:undefined);
 if(x.xmoi){$('dmoi').close();const l=L();return change('Étape retirée',()=>{BILAN=null;const j=jourDe(l,x.xmoi);l.days.forEach(d=>{d.ids=d.ids.filter(y=>y!==x.xmoi);if(d.eve===x.xmoi)d.eve=null});netPerso(l);if(l.mien){if(j>=0)rattrape(l,j)}else if(valise(l)?.t>l.f.arr+.01)caleArrivee(l)})}
 change(x.dit||'C’est noté',()=>{TR.done=[...new Set([...TR.done,x.fait])]})});

// --- L'autorisation d'entrée : elle reste en haut du planning tant qu'elle n'est pas cochée, car sans elle on ne part pas
const ENTREE={eta:['ton ETA','Obligatoire avec un passeport français : sans elle, on ne te laisse pas partir.','Réponse souvent dans la journée, parfois jusqu’à 3 jours ouvrés.','https://www.gov.uk/eta'],
 esta:['ton ESTA','Obligatoire avec un passeport français : sans elle, on ne te laisse pas embarquer.','À faire au moins 72 heures avant le départ.','https://esta.cbp.dhs.gov/']};
function noteEntree(){const s=situe(TR);if(!s.dans)return'';const x=taches().find(x=>ENTREE[x.k.replace(/^.*-/,'')]&&!TR.done.includes(x.k));use(TR.legs[leg]);if(!x)return'';const[n,a,b,u]=ENTREE[x.k.replace(/^.*-/,'')],vite=s.dans<=4;
 return h`<div class="note entree"><div><p><b>${ic('alerte')}${vite?`Demande ${n} maintenant`:`Pense à demander ${n}`}</b></p><p>${a} ${b}</p></div><div class="acts">${ext(u,'Faire la demande','go')}<button type="button" class="b" data-fait="${x.k}" data-dit="C’est noté, ${n} est faite">C’est fait</button></div></div>`}
