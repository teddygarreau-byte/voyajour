// Trouver où l’on dort : quartiers, stations, rues et hébergements, relevés dans OpenStreetMap et rangés par ville dans adresses/.
// Tout se cherche dans la page. Claude n’est appelé que si rien ne correspond.
const ADRL={"g0":"barcelone islande marrakech newyork w-dubrovnik","g4":"rome tokyo w-amalfi w-bruges","g5":"w-amsterdam w-athenes w-berlin w-santorin","g7":"w-bangkok w-bordeaux w-chicago","g9":"w-budapest w-buenosaires w-copenhague w-cracovie w-dubai","g10":"w-dublin w-edimbourg w-florence w-kyoto","g11":"w-grenade w-hanoi w-miami","g12":"w-hongkong w-lecap w-losangeles w-lyon","g16":"w-malte w-marseille w-milan w-osaka","g18":"w-montreal w-munich w-naples w-nice","g19":"w-oslo w-prague w-quebec w-rio w-sanfrancisco","g21":"w-seoul w-seville","g22":"w-singapour w-stockholm w-strasbourg w-sydney","g23":"w-valence w-venise w-vienne"};
const ADR={},adrDe=id=>Object.keys(ADRL).find(g=>ADRL[g].split(' ').includes(id))||id;
const plat=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ł/g,'l').replace(/đ/g,'d').replace(/ı/g,'i').replace(/['’`]s\b/g,'s').replace(/[^a-z0-9]+/g,' ').trim();
const lisAdr=o=>{const L=[];for(const k of'qshr'){const u=k==='h'?1e5:1e4;let d='';for(const l of(o[k]||'').split('\n')){if(!l)continue;const[n,a,b,x]=l.split('|');d=n||d;L.push({n:d,k,p:[+(o.b[0]+a/u).toFixed(5),+(o.b[1]+b/u).toFixed(5)],x:x||'',m:plat(d)})}}return L};
const chargeAdr=id=>ADR[id]??=fetch(`adresses/${adrDe(id)}.json`).then(r=>{if(!r.ok)throw Error('adresses '+id);return r.json()}).then(o=>lisAdr(o[id])).catch(e=>{delete ADR[id];throw e});
// Ajoute les quartiers et les hôtels déjà choisis pour le site. h : {clé:[nom,position]}, ho : fiches d’hôtels.
const avecSite=(A,h,ho=[])=>{const B=[],la=(m,p)=>A.some(e=>e.m===m&&km(e.p,p)<1.5);for(const[n,p]of Object.values(h||{}))for(const x of new Set([n,...n.split(/ et | ou | \/ |, /)]))if(!la(plat(x),p))B.push({n:x,k:'q',p,x:'g',m:plat(x)});for(const f of ho){const m=plat(f.n);A=A.filter(e=>e.k!=='h'||e.m!==m||km(e.p,f.p)>.4);B.push({n:f.n,k:'h',p:f.p,x:f.adr||'',m,f})}return[...B,...A]};
// Le quartier le plus proche d’un point, pour situer une rue ou un hôtel
const pres=(A,p)=>{let m=null,d=9;for(const e of A)if(e.k==='q'&&e.x!=='v'){const x=km(e.p,p)*(e.x==='g'?1:3);if(x<d){d=x;m=e}}return m?.n||''};
const VIDES_=new Set('hotel hotels hostel auberge airbnb appartement appart apartment apartments flat chez maison studio logement location residence quartier district area zone pres de du des la le les l d a au aux en sur dans vers near the of station metro tube gare arret chambre un une mon ma mes notre amis amie ami cote st'.split(' '));
const PAYS_=/^(uk|gb|england|angleterre|royaume uni|united kingdom|great britain|france|italia|italie|italy|espana|espagne|spain|portugal|deutschland|allemagne|germany|usa|etats unis|united states|japon|japan)$/;
const ABR=[[/\brd\b/g,'road'],[/\b(ave|av)\b/g,'avenue'],[/\bsq\b/g,'square'],[/\bln\b/g,'lane'],[/\bgdns\b/g,'gardens'],[/\b(bd|blvd|bld)\b/g,'boulevard'],[/(\w\w) st$/,'$1 street'],[/(\w\w)str$/,'$1strasse']];
// Découpe ce qui est écrit : morceaux utiles, numéro dans la rue, sans la ville, le pays ni le code postal
function lisQ(q,id,ville){const moi=s=>s&&(s===plat(ville)||(d=>d&&(d.k===id||d.m&&'w-'+d.m.id===id))(typeof trouveDest==='undefined'?null:trouveDest(s)));let num='',fin=0;const T=[],brut=plat(q);
 for(const g of String(q).split(/[,;\n(]/)){let s=plat(g).replace(/\b[a-z]{1,2}\d[a-z\d]? \d[a-z]{2}\b/g,'').replace(/\b(sw|se|nw|ne|ec|wc|[news])\d{1,2}[a-z]?\b/g,'').replace(/\b\d{4,6}\b/g,'').replace(/\s+/g,' ').trim();
  if(!s||PAYS_.test(s)||moi(s))continue;const a=s.match(/^(\d+ ?[a-z]?)( bis| ter)? (?=\w\w)/),b=!a&&s.match(/ (\d+ ?[a-z]?)$/);if(a){num||=a[0].trim();s=s.slice(a[0].length)}else if(b){num||=b[1];fin=1;s=s.slice(0,-b[0].length)}
  const w=s.split(' ');if(w.length>1&&moi(w.at(-1)))s=w.slice(0,-1).join(' ');for(const[r,v]of ABR)s=s.replace(r,v);if(s)T.push(s)}
 return{T,num,fin,brut}}
function chercheAdr(A,q,id,c={}){const{T,num,fin,brut}=lisQ(q,id,c.n||'');if(!T.length||T.join('').length<2)return[];const S=[...new Set([T.join(' '),...T,brut].flatMap(t=>[t,t.replace(/(\w\w) st (?=\w)/,'$1 street ')]))],tout=' '+T.join(' ')+' ',ville=plat(c.n||''),mots=T.join(' ').split(' '),R=[];
 const ctx=A.filter(e=>e.k==='q'&&e.x!=='v'&&e.m.length>3&&tout.includes(' '+e.m+' '));
 for(const e of A){if(!e.m||e.x==='v'&&e.m===ville)continue;let s=0;for(const t of S){let v=0;if(e.m===t)v=100+(e.k==='q'?T.length>1?-30:8:e.k==='h'?5:e.k==='s'?4:0);else if(e.m.startsWith(t))v=(t.length>2?80:60)-Math.min(18,(e.m.length-t.length)*.6)+(e.k==='q'?8:e.k==='s'?4:0);else if(t.length>2&&(' '+e.m).includes(' '+t))v=58-Math.min(14,(e.m.length-t.length)*.4)+(e.k==='q'?6:0);else if(e.m.length>3&&(' '+t+' ').includes(' '+e.m+' '))v=66+Math.min(16,e.m.length*.5)-(e.k==='q'?10:e.k==='s'?4:0);if(v>s)s=v}
  if(mots.length>1&&s<90&&e.m.split(' ').length===mots.length&&mots.every(w=>(' '+e.m+' ').includes(' '+w+' ')))s=90;
  if(!s&&mots.length>1&&mots.every(w=>w.length<2||VIDES_.has(w)||(' '+e.m).includes(' '+w))&&mots.some(w=>w.length>2&&!VIDES_.has(w)&&(' '+e.m).includes(' '+w)))s=48-Math.min(12,e.m.length*.2);
  if(!s)continue;if(e.k!=='q'&&ctx.some(x=>x.m!==e.m))s-=Math.min(30,Math.max(0,Math.min(...ctx.filter(x=>x.m!==e.m).map(x=>km(x.p,e.p)))-.6)*6);else if(c.c)s-=Math.min(9,km(e.p,c.c)*.6);R.push([s,e])}
 R.sort((a,b)=>b[0]-a[0]);const O=[];for(const[s,e]of R){if(O.length>7)break;if(O.some(o=>o.e.m===e.m&&(km(o.e.p,e.p)<.7||o.e.k==='q'&&e.k==='q')))continue;const su=new Set([...e.m.split(' '),...ctx.flatMap(x=>x.m.split(' ')),...ville.split(' ')]);
  O.push({e,s,num:e.k==='r'?num:'',fin,sur:s>=50&&mots.every(w=>su.has(w)||VIDES_.has(w)||/^\d+[a-z]?$/.test(w)||w===mots.at(-1)&&w.length>2&&e.m.includes(w))})}
 return O}
// Une faute de frappe : on compare lettre à lettre avec les noms de longueur voisine
const ecartM=(a,b,mx)=>{let P=Array.from({length:b.length+1},(_,i)=>i),PP=null;for(let i=1;i<=a.length;i++){const N=[i];let m=i;for(let j=1;j<=b.length;j++){N[j]=Math.min(P[j]+1,N[j-1]+1,P[j-1]+(a[i-1]!==b[j-1]));if(PP&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])N[j]=Math.min(N[j],PP[j-2]+1);if(N[j]<m)m=N[j]}if(m>mx)return 9;PP=P;P=N}return P[b.length]};
function voisins(A,q,id,c={}){const{T,num,fin}=lisQ(q,id,c.n||''),R=[];for(const t of new Set([T.join(' '),...T])){if(t.length<4)continue;const mx=t.length<8?1:t.length<14?2:3;for(const e of A){if(Math.abs(e.m.length-t.length)>mx||e.m[0]!==t[0]||e.x==='v'&&e.m===plat(c.n||''))continue;const d=ecartM(t,e.m,mx);if(d<=mx)R.push([d*10-(e.k==='q'?4:0)+(c.c?Math.min(6,km(e.p,c.c)*.4):0),e])}}
 return R.sort((a,b)=>a[0]-b[0]).slice(0,5).map(([,e])=>({e,s:50,num:e.k==='r'?num:'',fin}))}
// Fiche de logement à partir d’un résultat. ap : à quel point l’endroit est précis (q quartier, s station, r rue, m placé à la main).
const enLieu=(A,{e,num,fin})=>{if(e.f)return e.f;const q=e.k==='q'?'':pres(A,e.p),n=num?fin?`${e.n} ${num}`:`${num} ${e.n}`:e.n;return{n:e.k==='s'?`Près de ${e.n}`:n,p:e.p,adr:e.k==='h'?e.x||q:e.k==='r'?q:'',u:'',hot:1,...(e.k==='h'?{}:{ap:e.k})}};
// Ce qu’on dit d’un point approximatif, et ce qu’on donne à Google Maps
const DITAP={q:'On te place au milieu du quartier.',s:'On te place à la station.',r:'On te place au milieu de la rue.'},ouDort=(x,v)=>x.hot&&!/[qsm]/.test(x.ap||'')?[x.n,x.adr,v].filter(Boolean).join(', '):x.p.join(',');
const KADR={q:'Quartier',s:'Station',r:'Rue',h:'Hébergement'};
// id : la ville sur nos cartes. c : {n,pays,c,car}. Rend une fiche, ou null.
async function trouveLogis(id,c,q){const A0=id?await chargeAdr(id).catch(()=>null):null,A=A0&&avecSite(A0,c.h,c.ho),R=A?chercheAdr(A,q,id,c):[],t=R[0];if(t?.sur){const m=R.filter(x=>x.e.k==='h'&&x.e.m===t.e.m);return t.e.k==='h'&&m.length>1?{choix:m}:enLieu(A,t)}const f=A&&!t?voisins(A,q,id,c)[0]:null;if(f)return enLieu(A,f);
 const k=new AbortController(),m=setTimeout(()=>k.abort(),35e3);let y=null,er=null;try{y=await localiser(c,q,k.signal)}catch(e){er=e}finally{clearTimeout(m)}
 // Un quartier est nommé : une réponse de Claude trop loin de lui ne compte pas
 if(y&&t&&['q','s'].includes(t.e.k)&&t.s>=60&&km(y.p,t.e.p)>4)y=null;if(y)return y;if(t&&t.s>=50)return{...enLieu(A,t),flou:1};if(er&&!A)throw er;return null}
// Champ avec suggestions. sur(fiche) : ce qu’on fait d’un choix.
function champAdr(w,u,{id,c,fiches=()=>[],sur,carte}){let L_=[],on=-1,A=null;const nom=u.id,ferme=()=>{u.hidden=true;on=-1;w.setAttribute('aria-expanded','false');w.removeAttribute('aria-activedescendant')};
 const ligne_=x=>{const f=enLieu(A,x);return{f,k:x.e.k,n:x.e.k==='s'?x.e.n:f.n,d:[KADR[x.e.k],x.e.k==='q'?'':x.e.k==='h'&&x.e.x?x.e.x:pres(A,x.e.p)].filter(Boolean).join(', ')}};
 const cherche=()=>{const v=w.value.trim();if(!A||v.length<2){L_=[];return ferme()}let r=chercheAdr(A,v,id,c);if(!r.length&&v.length>3)r=voisins(A,v,id,c);L_=r.slice(0,carte?5:7).map(ligne_);if(carte&&v.length>2)L_.push({q:v,k:'c',n:`Chercher « ${v} » sur la carte`,d:'Restos, boutiques, adresses'});on=-1;montre()};
 const surCarte_=R=>{L_=R.map(r=>({f:r,k:'r',n:r.n,d:ditGenre(r)}));on=-1;montre()},lance=async v=>{const dit=n=>{L_=[{k:'c',n,d:''}];on=-1;montre()};dit('On cherche sur la carte...');try{const R=await surPlan(c,v);if(w.value.trim()!==v)return;R.length?surCarte_(R):dit('Rien à ce nom. Essaie avec la rue ou la station.')}catch(e){dit(e.msg)}};
 const montre=()=>{if(!L_.length)return ferme();put(u,L_.map((x,i)=>h`<li role="option" id="${nom}${i}" aria-selected="${i===on}" data-i="${i}">${ic({q:'cap',s:'train',r:'lieu',h:'lit',c:'loupe'}[x.k])}<span><b>${x.n}</b>${x.d?h`<small>${x.d}</small>`:''}</span></li>`));u.hidden=false;w.setAttribute('aria-expanded','true');on>=0?w.setAttribute('aria-activedescendant',nom+on):w.removeAttribute('aria-activedescendant')};
 const propose=r=>{L_=r.map(ligne_);on=-1;w.focus();montre()};
 const prend=i=>{const x=L_[i];if(x?.q)return lance(x.q);if(!x?.f)return;w.value=x.f.n;ferme();sur(x.f)};
 chargeAdr(id).then(a=>{A=avecSite(a,c.h,c.ho);if(document.activeElement===w&&w.value.trim())cherche()}).catch(()=>{});
 w.oninput=cherche;w.onblur=()=>setTimeout(ferme,150);w.onkeydown=e=>{if(e.key==='Escape'&&!u.hidden){e.preventDefault();e.stopPropagation();return ferme()}if(e.key==='Enter'&&on>=0&&!u.hidden){e.preventDefault();return prend(on)}if(!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();if(u.hidden)return cherche();on=(on+(e.key==='ArrowDown'?1:-1)+L_.length)%L_.length;montre();u.children[on]?.scrollIntoView({block:'nearest'})};
 u.onpointerdown=e=>e.preventDefault();u.onclick=e=>{const l=e.target.closest('li');if(l)prend(+l.dataset.i)};return{ferme,propose,surCarte:R=>{w.focus();surCarte_(R)},pres:p=>A?pres(A,p):'',net:q=>{const r=A?chercheAdr(A,q,id,c)[0]:null;return r?.sur?enLieu(A,r):null}}}
const finAdr=(w,u)=>{w.oninput=w.onblur=w.onkeydown=null;u.hidden=true;u.replaceChildren();w.setAttribute('aria-expanded','false')};
if(typeof module!=='undefined')module.exports={lisAdr,chercheAdr,voisins,enLieu,plat,lisQ};
