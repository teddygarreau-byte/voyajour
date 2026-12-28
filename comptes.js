// Les dépenses à plusieurs : qui a payé quoi, pour qui, et qui doit combien à qui.
// TR.gens[0], c'est toi. Une dépense : {t, m, cur, par, pour, c: genre, j: jour, d: heure de saisie, r: 1 si c'est un remboursement}
Object.assign(IC,{panier:'M3 4h2.5l2.2 11h10.6l2-8H6.3M9.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2M17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2',sac:'M5.5 8h13l1 12.5h-15zM9 10.5V7a3 3 0 0 1 6 0v3.5',echange:'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7'});
const GENRES_D={repas:['Repas','repas',/rest|d[iî]n|d[eé]j|brunch|burger|pizz|pub\b|bi[eè]re|bar\b|caf|coffee|verre|glace|snack|dishoom|pret\b/i],courses:['Courses','panier',/course|tesco|sainsbury|supermarch|marks|waitrose|[eé]picerie/i],transport:['Transport','train',/taxi|uber|bolt|m[eé]tro|bus\b|train|oyster|navette|essence|parking|avion|express|tube\b/i],billets:['Billets','billet',/billet|entr[eé]e|mus[eé]e|ticket|visite|spectacle|match|eye|tour\b|abbaye|croisi/i],lit:['Logement','lit',/h[oô]tel|airbnb|appart|logement|nuit|auberge/i],shopping:['Shopping','sac',/shopping|cadeau|souvenir|v[eê]tement|harrods|hamleys|boutique|liberty|primark/i],autre:['Autre','euro',/$^/]};
const genreD=t=>Object.keys(GENRES_D).find(k=>GENRES_D[k][2].test(t))||'autre';
const jourD=x=>x.j||isoDe(x.d),isoDe=d=>{const z=new Date(d||Date.now());return`${z.getFullYear()}-${String(z.getMonth()+1).padStart(2,'0')}-${String(z.getDate()).padStart(2,'0')}`};
const depenses=()=>Object.entries(TR.exp||{}).filter(([,x])=>x&&x.m>0&&x.pour?.length),estMoi=g=>g===TR.gens[0],ct=x=>Math.round(x*100)/100;
// Les comptes en euros : total, ma part, et le plus petit nombre de remboursements
function comptes_(){const E=depenses(),S=Object.fromEntries(TR.gens.map(g=>[g,0]));let tot=0,part=0;
 for(const[,x]of E){const v=eur(x.m,x.cur),q=v/x.pour.length;if(!x.r){tot+=v;if(x.pour.some(estMoi))part+=q}S[x.par]=(S[x.par]||0)+v;x.pour.forEach(g=>S[g]=(S[g]||0)-q)}
 const D=Object.entries(S).map(([g,v])=>({g,v})),R=[];for(let i=0;i<60;i++){D.sort((a,b)=>a.v-b.v);const a=D[0],b=D.at(-1);if(!a||b.v<.01||a.v>-.01)break;const m=Math.min(-a.v,b.v);a.v+=m;b.v-=m;if(ct(m)>0)R.push([a.g,b.g,ct(m)])}
 return{E,tot:ct(tot),part:ct(part),R}}
const eurT=x=>money(ct(x),'EUR'),dette=([a,b,m])=>estMoi(a)?h`Tu dois <b>${eurT(m)}</b> à ${b}`:estMoi(b)?h`${a} te doit <b>${eurT(m)}</b>`:h`${a} doit <b>${eurT(m)}</b> à ${b}`;
const nomD=g=>estMoi(g)?'toi':g;
const quiD=x=>{const n=x.pour.length;return`Payé par ${nomD(x.par)}${TR.gens.length<2?'':n===TR.gens.length?n>2?', pour tout le monde':', pour vous deux':n>1?`, partagé entre ${enumere(x.pour.map(nomD))}`:`, pour ${nomD(x.pour[0])}`}`};
const titreJ=iso=>{const a=TR.legs[0].f.start,z=TR.legs.at(-1);return iso===today()?`Aujourd’hui, ${lab(iso)}`:iso<a?`Avant le départ, ${lab(iso)}`:iso>date(z,z.f.n-1)?`Après le voyage, ${lab(iso)}`:cap(lab(iso))};
let GRN=-1;// la personne qu'on renomme
function comptes(){const{E,tot,part,R}=comptes_(),n=TR.gens.length,seul=n<2,G={};E.sort((a,b)=>b[1].d-a[1].d).forEach(e=>(G[jourD(e[1])]??=[]).push(e));
 put('cpt',h`${E.length?h`<p class="gros"><b id="dtot"></b><span>${n>1?`dépensés à ${n}, ta part : ${eurT(part)}`:'dépensés'}</span></p>`:h`<p class="lead">Note qui paie quoi pendant le voyage. On calcule qui doit combien à qui.</p>`}
 <div class="acts"><button type="button" class="go" data-ddp="">${ic('plus')}Ajouter une dépense</button></div>
 ${E.length&&!seul?h`${R.length?h`<ul class="det_">${R.map((r,i)=>h`<li><p>${dette(r)}</p><button type="button" class="b" data-rmb="${i}" aria-label="Noter que c’est remboursé : ${r[0]}, ${r[1]}">Remboursé</button></li>`)}</ul>`:h`<p class="ajour">${ic('ok')}Vous êtes à jour, personne ne doit rien.</p>`}<button type="button" class="q env_" data-cenv>${ic('suite')}Envoyer les comptes</button>`:''}`);
 {const a=document.querySelector('.gens_'),b=$(seul?'cpt':'el2');if(b.nextElementSibling!==a)b.after(a)}
 if(E.length)compte($('dtot'),tot,x=>money(x===tot?tot:Math.round(x),'EUR'));
 if(GRN>=n)GRN=-1;const ren=GRN>=0;
 put('gens',h`${TR.gens.map((g,i)=>h`<span class="chip"><button type="button" class="chn" data-gr="${i}" aria-label="Changer le prénom de ${g}">${g}${i?'':g==='Moi'?'':' (toi)'}</button>${i?h`<button type="button" data-gx="${i}" aria-label="Retirer ${g}">×</button>`:''}</span>`)}`);
 $('gnl').textContent=ren?`Nouveau prénom pour ${TR.gens[GRN]}`:seul?'Avec qui tu partages ? Écris son prénom':'Ajouter quelqu’un';$('gfb').textContent=ren?'Renommer':'Ajouter';$('gnn').hidden=!ren;
 put('el2',E.length?Object.keys(G).sort().reverse().map(j=>{const s=G[j].reduce((a,[,x])=>a+(x.r?0:eur(x.m,x.cur)),0);return h`<section><h3>${titreJ(j)}${s?h`<span>${eurT(s)}</span>`:''}</h3><ul>${G[j].map(([k,x])=>h`<li>${x.r?h`<div class="dp_"><i>${ic('echange')}</i><p><b>${estMoi(x.par)?`Tu as remboursé ${x.pour[0]}`:estMoi(x.pour[0])?`${x.par} t’a remboursé`:`${x.par} a remboursé ${x.pour[0]}`}</b></p><span>${money(x.m,x.cur)}</span><button type="button" class="q" data-ex-rm="${k}" aria-label="Retirer ce remboursement">Retirer</button></div>`:h`<button type="button" class="dp_" data-ddp="${k}"><i>${ic(GENRES_D[x.c||genreD(x.t)]?.[1]||'euro')}</i><p><b>${x.t}</b><small>${quiD(x)}</small></p><span>${money(x.m,x.cur)}${x.cur==='EUR'?'':h`<small>${eurT(eur(x.m,x.cur))}</small>`}</span></button>`}</li>`)}</ul></section>`}):'');L()}
// Dans une journée du planning : ce qu'on a dépensé ce jour-là, et de quoi noter la suite
function jourDep(iso){const s=depenses().filter(([,x])=>!x.r&&jourD(x)===iso).reduce((a,[,x])=>a+eur(x.m,x.cur),0);put('ddj',h`${ic('euro')}<p><a class="lnk" href="#budget">${s?'Dépensé ce jour-là':'Dépenses'}</a>${s?h`<b>${eurT(s)}</b>`:h`<small>Note qui paie quoi, on fait les comptes.</small>`}</p><button type="button" class="b" data-ddp="" data-dj="${iso}" aria-label="Noter une dépense">Noter</button>`)}

// --- Ajouter ou modifier une dépense
let DPE=null;
function ouvreDep(k,j){const l=L(),x=TR.exp?.[k]||null,seul=TR.gens.length<2,der=depenses().sort((a,b)=>b[1].d-a[1].d)[0]?.[1],s=situe(TR),J=TR.legs.flatMap(l=>Array.from({length:l.f.n},(_,i)=>date(l,i))),iso=x?jourD(x):j||s.iso||today(),jours=[...new Set([...J,iso,...(x?[]:[today()])])].sort(),dev=[...new Set(['EUR',...TR.legs.map(l=>VILLES[l.city].cur),...(x?[x.cur]:[])])],cur=x?.cur||der?.cur||VILLES[l.city].cur;
 DPE={k:x?k:null,c:x?x.c||genreD(x.t):'',vu:!!x?.c};
 put('ddep',h`<div class="vt"><h2 id="ddt">${x?'Modifier la dépense':'Nouvelle dépense'}</h2><button type="button" class="b" data-ferme>Fermer</button></div><form id="dfm" autocomplete="off" novalidate>
 <div class="mtt"><div><label for="dfa">Combien ?</label><input id="dfa" inputmode="decimal" maxlength="10" placeholder="0,00" value="${x?(x.m%1?x.m.toFixed(2):String(x.m)).replace('.',','):''}" aria-describedby="dfe"></div>${dev.length>1?h`<fieldset><legend class="vh">Devise</legend><div class="chips">${dev.map(c=>h`<label><input type="radio" name="dfc" value="${c}" ${c===cur?h`checked`:''} aria-label="${c}"><span>${SYM[c]||c}</span></label>`)}</div></fieldset>`:h`<input type="hidden" name="dfc" value="${dev[0]}">`}</div>
 <p class="meta" id="dfv"></p>
 <div><label for="dfn">C’est quoi ?</label><input id="dfn" maxlength="50" placeholder="Restaurant, taxi, billets" value="${x?.t||''}"></div>
 <fieldset><legend class="vh">Genre de dépense</legend><div class="chips dgn">${Object.entries(GENRES_D).map(([g,[n,i]])=>h`<label><input type="radio" name="dfg" value="${g}" ${DPE.c===g?h`checked`:''}><span>${ic(i)}${n}</span></label>`)}</div></fieldset>
 ${seul?h`<p class="note">Pour l’instant, il n’y a que toi dans ces comptes. Ajoute un prénom dans l’onglet Dépenses pour partager.</p>`:h`<fieldset><legend>Qui a payé ?</legend><div class="chips">${TR.gens.map((g,i)=>h`<label><input type="radio" name="dfp" value="${i}" ${g===(x?.par||TR.gens[0])?h`checked`:''}><span>${i||g!=='Moi'?g:'Moi'}</span></label>`)}</div></fieldset>
 <fieldset><legend>Pour qui ?</legend><div class="chips">${TR.gens.map((g,i)=>h`<label><input type="checkbox" name="dfq" value="${i}" ${!x||x.pour.includes(g)?h`checked`:''}><span>${g}</span></label>`)}</div><p class="meta" id="dfs"></p></fieldset>`}
 <div><label for="dfj">Quel jour ?</label><select id="dfj">${jours.map(d=>h`<option value="${d}" ${d===iso?h`selected`:''}>${titreJ(d)}</option>`)}</select></div>
 <p class="err" id="dfe" role="alert"></p><div class="acts"><button class="go">${x?'Enregistrer':'Ajouter la dépense'}</button>${x?h`<button type="button" class="q" data-ex-rm="${k}">Supprimer</button>`:''}</div></form>`);
 majDep();$('ddep').showModal();$('ddep').scrollTop=0;if(!x)$('dfa').focus({preventScroll:true})}
const lisDep=()=>{const F=$('dfm'),v=n=>F.querySelector(`[name=${n}]:checked`)?.value??F.querySelector(`[name=${n}][type=hidden]`)?.value,seul=TR.gens.length<2;return{m:ct(parseFloat($('dfa').value.replace(/[\s\u00a0\u202f€£$¥]/g,'').replace(',','.'))),cur:v('dfc'),t:str($('dfn').value,50),c:v('dfg')||'',par:TR.gens[seul?0:+v('dfp')||0],pour:seul?[TR.gens[0]]:[...F.querySelectorAll('[name=dfq]:checked')].map(e=>TR.gens[+e.value]),j:$('dfj').value}};
function majDep(){const x=lisDep(),ok=x.m>0;$('dfv').textContent=ok&&x.cur!=='EUR'?`Environ ${eurT(eur(x.m,x.cur))}`:'';const s=$('dfs');if(s)s.textContent=!x.pour.length?'Choisis au moins une personne.':ok&&x.pour.length>1?`${money(ct(x.m/x.pour.length),x.cur)} chacun.`:''}
document.addEventListener('input',e=>{if(!e.target.closest('#dfm'))return;if(e.target.name==='dfg')DPE.vu=true;if(e.target.id==='dfn'&&!DPE.vu){const g=$('dfn').value.trim()?genreD($('dfn').value):'';$('dfm').querySelectorAll('[name=dfg]').forEach(r=>r.checked=!!g&&g!=='autre'&&r.value===g)}$('dfe').textContent='';$('dfa').removeAttribute('aria-invalid');majDep()});
document.addEventListener('submit',e=>{if(e.target.id!=='dfm')return;e.preventDefault();const x=lisDep(),err=(t,q)=>{$('dfe').textContent=t;q.focus()};
 if(!(x.m>0)||x.m>9999999){$('dfa').setAttribute('aria-invalid','true');return err('Écris un montant, par exemple 24,50.',$('dfa'))}if(!x.pour.length)return err('Choisis au moins une personne à qui sert cette dépense.',$('dfm').querySelector('[name=dfq]'));
 if(!x.c)x.c=genreD(x.t);if(!x.t)x.t=GENRES_D[x.c][0]==='Autre'?'Dépense':GENRES_D[x.c][0];const k=DPE.k,av=k&&TR.exp[k];$('ddep').close();change(k?'Dépense modifiée':`${x.t}, ${money(x.m,x.cur)} : c’est noté`,()=>{(TR.exp??={})[k||'e'+Date.now().toString(36)]={...x,d:av?.d||Date.now()}})});

// --- Les personnes, les remboursements, l'envoi
$('gf').onsubmit=e=>{e.preventDefault();const g=str($('gn').value,24),r=GRN;if(!g)return $('gn').focus();if(TR.gens.some((x,i)=>i!==r&&x.toLowerCase()===g.toLowerCase()))return toast('Ce prénom est déjà dans la liste.');$('gn').value='';
 if(r>=0){const a=TR.gens[r];GRN=-1;if(a!==g)change(`${a} s’appelle maintenant ${g}`,()=>{TR.gens[r]=g;for(const x of Object.values(TR.exp||{}))if(x){if(x.par===a)x.par=g;x.pour=x.pour.map(y=>y===a?g:y)}});else draw();return}
 change(`${g} partage les dépenses`,()=>{TR.gens.push(g)});$('gn').focus()};
function texteD(){const{E,tot,R}=comptes_(),nm=g=>g==='Moi'?'moi':g;return[`${TR.nom}, les comptes`,`Total : ${eurT(tot)}`,...R.length?R.map(([a,b,m])=>a==='Moi'?`Je dois ${eurT(m)} à ${b}`:b==='Moi'?`${a} me doit ${eurT(m)}`:`${a} doit ${eurT(m)} à ${b}`):['Tout le monde est à jour'],'',...E.filter(([,x])=>!x.r).sort((a,b)=>jourD(a[1])<jourD(b[1])?-1:1).map(([,x])=>`${short(jourD(x))} : ${x.t}, ${money(x.m,x.cur)}, payé par ${nm(x.par)}`)].join('\n')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ddp],[data-rmb],[data-gr],[data-cenv],#gnn,#ddep [data-ex-rm]');if(!b||!TR)return;const x=b.dataset;if(x.exRm)return $('ddep').close();
 if(b.id==='gnn'){GRN=-1;$('gn').value='';return comptes()}
 if(x.ddp!==undefined)return ouvreDep(x.ddp,x.dj);
 if(x.gr!==undefined){GRN=+x.gr;comptes();$('gn').value=TR.gens[GRN]==='Moi'?'':TR.gens[GRN];$('gn').focus();return $('gn').select()}
 if(x.rmb!==undefined){const r=comptes_().R[+x.rmb];if(!r)return;return change(estMoi(r[0])?`Remboursement à ${r[1]} noté`:`Remboursement de ${r[0]} noté`,()=>{(TR.exp??={})['e'+Date.now().toString(36)]={t:'Remboursement',m:r[2],cur:'EUR',par:r[0],pour:[r[1]],r:1,j:today(),d:Date.now()}})}
 const t=texteD();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t});return}catch(z){if(z.name==='AbortError')return}}
 (navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>toast('Comptes copiés. Colle-les dans un message.'),()=>toast('La copie est bloquée par ce navigateur.'))});
