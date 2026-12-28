// Moteur de planning : aucune dépendance à la page, testable seul avec Node.
const VILLES={};
const T={classique:'Grands classiques',reseau:'Vu sur les réseaux',musee:'Musées',noel:'Magie de Noël',food:'Halles et saveurs',shop:'Shopping et marchés',vue:'Belles vues',balade:'Balades',pub:'Bars et soirées',potter:'Harry Potter',secret:'Hors des sentiers battus'};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dt=iso=>{const[a,m,j]=iso.split('-').map(Number);return new Date(Date.UTC(a,m-1,j))};
const isoOf=d=>d.toISOString().slice(0,10);
const addD=(iso,n)=>{const d=dt(iso);d.setUTCDate(d.getUTCDate()+n);return isoOf(d)};
const diffD=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const dow=iso=>dt(iso).getUTCDay()||7;
const lab=iso=>{const d=dt(iso),j=d.getUTCDate();return`${JOURS[d.getUTCDay()]} ${j===1?'1er':j} ${MOIS[d.getUTCMonth()]}`};
const short=iso=>cap(lab(iso)).replace('décembre','déc.').replace('janvier','janv.').replace('février','févr.').replace('juillet','juil.').replace('septembre','sept.').replace('octobre','oct.').replace('novembre','nov.');
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const low=t=>t?t[0].toLowerCase()+t.slice(1):'';
const fmt=h=>{const m=Math.round(h*60);return`${Math.floor(m/60)%24}h${String(m%60).padStart(2,'0')}`};
const dur=h=>h<1?`${Math.round(h*60)} min`:fmt(h).replace('h00',' h');
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const SYM={EUR:'€',GBP:'£',USD:'$',JPY:'¥'};
const TAUX={EUR:1,GBP:.8371,USD:1.0678,JPY:172.76,MAD:11.01,ISK:135.8,CHF:.9245,THB:36.37,CZK:24.47,HUF:366.6,PLN:4.432,DKK:7.476,SEK:11.22,NOK:10.62,CAD:1.534,AUD:1.643,TRY:55.07,AED:3.922,KRW:1429.5,IDR:19668,BRL:6.039,MXN:21.28,EGP:57.54,TND:3.307,VND:27813,CNY:7.166,HKD:8.366,SGD:1.389,INR:99.15,ZAR:18.99};
const TAUX_DATE='24 décembre 2026';
const money=(x,cur)=>{const n=x>=100?Math.round(x):Math.round(x*100)/100,t=(n%1?n.toFixed(2).replace('.',','):String(n).replace(/\B(?=(\d{3})+$)/g,' '));return['GBP','USD','JPY'].includes(cur)?SYM[cur]+t:`${t} ${SYM[cur]||cur}`};
// Taux utilisé pour montrer les prix en euros ; la page peut le remplacer par celui du voyage.
let TX=c=>TAUX[c]||1;
const eu=(v,c=C.cur)=>!v||c==='EUR'||!TAUX[c]?'':` (${money(v/TX(c)<1?Math.round(v/TX(c)*100)/100:Math.round(v/TX(c)),'EUR')})`;
// L’heure qu’il est dans une ville
const maintenant=tz=>{try{const q=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{iso:`${q.year}-${q.month}-${q.day}`,t:+q.hour+q.minute/60}}catch{const d=new Date();return{iso:today(),t:d.getHours()+d.getMinutes()/60}}};
// Jours où les musées sont le plus souvent fermés
const FERIES={France:['12-25','01-01','05-01'],Italie:['12-25','01-01','05-01'],Portugal:['12-25','01-01','05-01'],Espagne:['12-25','01-01','05-01'],Japon:['12-29','12-30','12-31','01-01'],'États-Unis':['12-25'],Islande:['12-24','12-25','12-31','01-01']};

// Monuments et jardins, hors musées, qui ferment aussi ces jours-là (le 1er mai seulement en France et au Portugal)
const FETES=new Set('ba-pedrera ba-montjuic ba-pau ba-vicens ba-cosmo ba-guellp ba-dali is-borgarnes is-piscine li-chateau li-carmo li-jeronimos li-vicente li-padrao li-sintra ny-liberte ny-intrepid ny-tenement ny-beacon ny-onu pa-chapelle pa-pantheon pa-arc pa-invalides pa-versailles pa-fontaine pa-opera pa-vuitton ro-colisee ro-forum ro-pantheon ro-ange ro-caracalla ro-cestius ro-tivoli ro-ostie to-gyoen to-hama to-koishi to-ghibli ro-opera pa-bastille'.split(' '));
const parseH=s=>{const[r,...off]=String(s).split('!'),[a,b]=r.split('-').map(Number);return{a,b,off:off.map(Number)}};
function place(r){if(!Array.isArray(r))return r;const[id,n,z,p,d,c,w,t,h,o,x,u,more]=r,O=(o||'').split(' ').filter(Boolean),f=k=>O.includes(k)?1:0;
 return{id,n,z,p,d,c,w,t:t.split(' '),hh:parseH(h),x,u,k:f('e')?'e':f('b')?'b':'d',out:f('o'),jour:f('j'),sun:f('s'),m:f('m'),kid:f('k'),adult:f('a'),book:f('r'),st:f('x'),eat:f('f'),exc:f('z'),at:+O.find(y=>+y)||0,...more}}
function ville(id,o){const c={...o,id};c.p=o.p.map(place);const vus=typeof RESEAUX!=='undefined'&&RESEAUX[id.split('~')[0]]?.l;if(vus)for(const p of c.p)if(vus[p.id]&&!p.t.includes('reseau'))p.t.push('reseau');if(typeof MOMENTS!=='undefined')for(const p of c.p)if(MOMENTS[p.id]&&!p.exc)p.mo=MOMENTS[p.id];delete c.r;delete c.meal;c.B=Object.fromEntries(c.p.map(p=>[p.id,p]));c.P=c.p;c.fer=o.fer||FERIES[o.pays]||[];c.sym=o.cur;VILLES[id]=c;return c}

let C=null; // ville active
const use=L=>(C=VILLES[L.city],L);
const inSeason=(s,iso)=>{const m=iso.slice(5);return s[0]<=s[1]?m>=s[0]&&m<=s[1]:m>=s[0]||m<=s[1]};
// Plus de place à ces dates : noté par le voyageur (L.plein), ou relevé d'avance pour le lieu (p.plein). 0 = il reste des places.
const complet=(L,p,iso)=>{const q=L.plein&&p.id in L.plein?L.plein[p.id]:p.plein;return!!q&&iso>=q[0]&&iso<=q[1]};
function hours(L,p,iso){if(complet(L,p,iso))return 0;if(p.moi&&L.mien&&L.rg?.[p.id]?.m&&!rdv(L,p.id,iso)){const[x,y]=PARTS()[L.rg[p.id].m];return[Math.max(7,x),y+p.d]}const v=L.ver?.[p.id]?.[iso];if(v!==undefined)return v&&v.length===2?v:0;
 if(p.hrs)return p.hrs(iso);if(p.sai&&!inSeason(p.sai,iso))return 0;if(p.m&&C.fer.includes(iso.slice(5)))return 0;if(FETES.has(p.id)&&C.fer.includes(iso.slice(5))&&(iso.slice(5)!=='05-01'||/France|Portugal/.test(C.pays)))return 0;const h=p.hh;return h.off.includes(dow(iso))?0:[h.a,h.b]}
const sure=(L,p,iso)=>!!(p.moi||L.ver?.[p.id]?.[iso]!==undefined||p.sure?.(iso));
// Lever et coucher du soleil, en heure locale
const offs={};
function tzoff(tz,iso){const k=tz+iso;if(offs[k]!==undefined)return offs[k];let v=0;try{const d=new Date(iso+'T12:00:00Z'),q=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(d).map(x=>[x.type,x.value]));v=(Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute)-d)/36e5}catch{}return offs[k]=v}
const suns={};
function sun(c,iso){const k=c.id+iso;if(suns[k])return suns[k];const R=Math.PI/180,[la,lo]=c.c,n=diffD('2000-01-01',iso)-lo/360+.0008,M=(357.5291+.98560028*n)%360,E=1.9148*Math.sin(M*R)+.02*Math.sin(2*M*R),l=(M+E+282.9372)%360,tr=n+.0053*Math.sin(M*R)-.0069*Math.sin(2*l*R),de=Math.asin(Math.sin(l*R)*Math.sin(23.44*R)),x=(Math.sin(-.833*R)-Math.sin(la*R)*Math.sin(de))/(Math.cos(la*R)*Math.cos(de)),w=x>1?0:x<-1?180:Math.acos(x)/R;
 const mid=(tr-Math.floor(diffD('2000-01-01',iso)))*24+12-0+tzoff(c.tz,iso);return suns[k]={up:mid-w/15,down:mid+w/15}}

// Le bon moment d'un lieu ce jour-là : [au plus tôt, au plus tard] pour l'heure d'arrivée, ou null si ses horaires ne le permettent pas.
// La durée choisie par le voyageur ne change pas ce moment : on garde celle du guide (d0).
function creneau(p,h,S){if(!p.mo||!h)return null;const[a,b]=h,d=p.d0||p.d,D=S.down,w={tot:[a,Math.max(a+.75,10)],matin:[a,11.75],aprem:[13,D-.5],fin:[Math.min(D,b)-d-1,Math.min(D+.3,b)-d+.3],couchant:[D-d+.1,D-.2],soir:[D-d*.4,24],nuit:[D+.4,25]}[p.mo];if(!w)return null;w[0]=Math.max(a,w[0]);w[1]=Math.min(b-p.d,w[1]);return w[1]>=w[0]-.01?w:null}
// Est-ce que cette heure colle au conseil ? true, false, ou null si le lieu n'a pas de moment préféré
function auBon(p,t,h,S){if(!p.mo)return null;if(p.mo==='bord')return h?t<=Math.max(h[0]+.75,10)||t+p.d>=S.down+.1:null;const w=creneau(p,h,S);return!!w&&t>=w[0]-.09&&t<=w[1]+.09}
// L'heure à laquelle on vise d'arriver : on est là un peu avant le coucher du soleil, ou juste après la tombée de la nuit
const viser=(p,h,S)=>{if(!/fin|aprem|couchant|soir|nuit/.test(p.mo||''))return 0;const w=creneau(p,h,S);return w?p.mo==='couchant'?Math.max(w[0],Math.min(w[1],S.down-(p.d0||p.d)*.6)):w[0]:0};
// Un belvédère peut devenir la sortie du soir quand le soleil se couche tard
const soirable=(p,S)=>/couchant|soir/.test(p.mo||'')&&S.down>18.75;
const km=(a,b)=>Math.hypot((a[0]-b[0])*111.2,(a[1]-b[1])*111.2*Math.cos(a[0]*Math.PI/180));
const travel=(a,b,f)=>{const k=km(a,b)*1.3;if(k<.15)return{m:0};if(k<(f?.acc?1.2:2)&&!(C.car&&k>1.5))return{m:Math.max(5,Math.round(k*13/5)*5),h:'à pied'};
 const m=C.car?5+k*.8:C.mv==='en taxi'?8+Math.min(k,8)*2.5+Math.max(0,k-8):13+Math.min(k,14)*3+Math.max(0,k-14)*1.6;return{m:Math.max(10,Math.round(m/5)*5),h:C.mv}};
const up=h=>Math.ceil(h*12-1e-6)/12;
const spot=f=>Array.isArray(f.hotel)?f.hotel:C.h[f.hotel]?.[1]||(C.car?Object.values(C.h)[0]?.[1]:null)||null;
// Logement : L.log = [{n, p, q, du, nb, ...}], du = première nuit (0 = nuit du premier jour), nb = nombre de nuits.
const nuit=(L,i)=>(L.log||[]).find(x=>x.p&&i>=x.du&&i<x.du+x.nb)||null;
const dodo=(L,i)=>nuit(L,i)?.p||spot(L.f);
// L'heure des clés : celle du logement, sinon celle donnée à la création
const heureCles=(L,x)=>x.ci||!x.du&&L.f.ci||'15:00';
// Quand a-t-on les mains libres ? 20 min pour déposer à la réception, 30 min pour une consigne ou pour prendre les clés et poser ses affaires.
const tSac=(m,a,ci)=>m==='g'?up(a+1/3):m==='c'?up(a+.5):m==='a'||m==='k'?up(Math.max(a,ci)+.5):a;
// Les valises du premier jour. m : ce qu'on en fait (k = les clés sont prêtes à l'arrivée), t : l'heure où l'on peut sortir, att : l'attente des clés.
// Un rendez-vous noté avant l'heure des clés oblige à passer par une consigne. En voiture, elles restent dans le coffre.
function valise(L){const f=L.f,x=f.n>1&&f.arrM!=='voiture'&&!C.car&&nuit(L,0);if(!x)return null;const a=f.arr,ci=hm(heureCles(L,x)),tot=a<ci-.26;let m=f.sac&&f.sac!=='l'&&!tot?'k':f.sac,fixe=null;
 if(m==='a'&&L.hb){fixe=Object.entries(L.hb).find(([id,q])=>q[0]===f.start&&q[1]>=a&&q[1]<ci+.5&&C.B[id])||null;if(fixe)m='c'}
 return{x,a,ci,tot,m,fixe,t:tSac(m,a,ci),att:m==='a'?ci-a:0}}
// L.deb = {date: heure} : l'heure de départ choisie pour une journée (depart.js). Le premier jour suit l'arrivée.
const bounds=(L,i)=>({a:i===0?valise(L)?.t??L.f.arr:L.deb?.[date(L,i)]||(+L.f.pace===4?9:+L.f.pace===3?9.5:10),b:i===L.f.n-1?L.f.dep:C.late?25.5:24.75});
const date=(L,i)=>addD(L.f.start,i);

// L'heure notée sur un billet : L.hb = {id:[date, heure]}. C'est elle qui commande, la journée se range autour. 0 = pas d'heure notée ce jour-là.
const rdv=(L,id,iso)=>{const x=L.hb?.[id];return x&&x[0]===iso?x[1]:0};
// Les réglages du voyageur dans un planning fait à la main. L.rg = {id:{m, d, o}} : m le moment (matin, aprem, soir), d la durée en heures, o l'importance (1 indispensable, -1 si on a le temps).
// Les heures d'arrivée qui vont avec chaque moment
const PARTS=()=>C.late?{matin:[0,13.25],aprem:[14,18.4],soir:[18.5,27]}:{matin:[0,12],aprem:[12.75,17.4],soir:[17.5,27]};
// Entre quelle et quelle heure arriver pour tenir ce moment ce jour-là, ou null si ses horaires ou les tiens ne le permettent pas
function fenA(L,p,i,m){const h=hours(L,p,date(L,i));if(!h)return null;const{a,b}=bounds(L,i),[x,y]=PARTS()[m],lo=Math.max(a,h[0],x,p.at||0),hi=Math.min(h[1]-p.d,b-p.d,y);return hi>=lo-.01?[lo,hi]:null}
const veutA=(L,p,i)=>{const m=L.mien&&!p.exc&&L.rg?.[p.id]?.m;if(!m||rdv(L,p.id,date(L,i)))return null;const w=fenA(L,p,i,m);return w&&{m,a:w[0],b:w[1]}};
// Ce qu'on garde en priorité quand une journée déborde
const poidsA=(L,p)=>{const o=L.rg?.[p.id]?.o;return o>0?p.w+1000:o<0?.2:p.w};
// Déroule une journée : on part du logement, on enchaîne les visites, on y revient.
// Aucun repas n’est planifié : il y a du temps libre le midi et avant la soirée.
const PAUSE={midi:1.25,soir:1.5};
// Jusqu'à combien d'heures de temps libre on accepte pour arriver au bon moment (coucher du soleil, nuit tombée)
const ATTENTE=3;
// L'heure où l'on se met en place pour un événement. Si on n'en regarde qu'un bout, inutile d'arriver si tôt : p.deb est l'heure où ça commence vraiment.
const debutA=p=>!p.at?0:p.deb&&p.d0>p.d?Math.max(p.at,Math.min(p.deb,p.at+p.d0-p.d)):p.at;
// g : la place où la pause de midi doit rester (dayo.mi, posé par figeMidi)
function run(L,i,dayo,creux=PAUSE.midi,g=null){
 const f=L.f,iso=date(L,i),{a,b}=bounds(L,i),out=[],S=sun(C,iso),home=dodo(L,i),from=i?dodo(L,i-1):home,mL=C.late?13.25:12,mD=C.late?20.5:19;
 const sl=L.sl?.[iso],sans=k=>!!sl?.includes(k);/* les temps libres que le voyageur a enlevés (libre.js) */const q0=C.B[dayo.ids[0]],b0=q0&&rdv(L,q0.id,iso),tt=!i?a:b0?Math.min(a,b0-(q0.exc?q0.tr?.[0]||60:from?travel(from,q0.p,f).m:0)/60):q0?.mo==='tot'&&!L.deb?.[iso]?Math.min(a,9):a;const nuit_=i<f.n-1&&[...dayo.ids,dayo.eve].some(x=>C.B[x]?.moi)?5:0;let t=tt,pos=from,ok=true,midi=sans('midi')||a>=mL+2||/* Parti à midi ou après, par choix : on a déjà mangé */i>0&&L.deb?.[iso]>=mL||!i&&a>=mL+.9&&valise(L)?.att>=1||b<mL+1.5,wait=0,mv=0,dep=tt,tard=0;
 const visit=(p,min=0)=>{const h_=hours(L,p,iso),bi=rdv(L,p.id,iso),h=bi?[bi,Math.max(h_?h_[1]:0,bi+p.d)]:h_,late=dayo.late?.id===p.id?dayo.late.m/60:0,mo=veutA(L,p,i),mn=Math.max(min,mo&&mo.m!=='matin'?mo.a:0),tr=p.exc?{m:p.tr?.[0]||60,h:p.tr?.[1]||C.mv,exc:1}:pos?travel(pos,p.p,f):{m:0},arr=t+tr.m/60+late,vi=mn||mo||p.exc||bi?0:viser(p,h,S),st=bi?late?Math.max(arr,bi):bi:up(Math.max(arr,mn,h?h[0]:0,debutA(p),p.jour?S.up-.4:0,vi-arr<=ATTENTE?vi:0)),jeu=Math.max(0,st-arr),z=out.at(-1),tot=!out.length&&i>0&&!late;
  // En avance ? On part plus tard du logement, ou on allonge le temps libre juste avant. On n’attend pas devant la porte.
  if(tot){t+=jeu;dep=t;if(mo&&(t>=mL+.25||i===f.n-1&&t>=mL-.5))midi=true}else if(z?.free!==undefined){z.free+=jeu;t+=jeu}else if(jeu>.7){/* Longue attente autour de midi, dans un planning fait à la main : c'est la pause déjeuner */const dj=L.mien&&!midi&&Math.min(t+jeu,mL+2.5)-Math.max(t,mL-.5)>=.75;if(dj||!sans(p.id))out.push(dj?{free:jeu,t,lib:'midi',lit:home&&pos?travel(pos,home,f).m:null,dj:1}:{free:jeu,t,av:p.id});if(dj)midi=true;t+=jeu}
  if(p.k!=='e')wait+=(p.exc?Math.max(0,jeu-1):jeu)*(tot?.6:1);mv+=p.exc?tr.m*.4:tr.m;if(tr.m)out.push({tr});if(late)out.push({late:dayo.late.m});
  // Un spectacle à heure fixe se prend au début
  const e=st+p.d,bad=bi?!late&&arr>bi+.02||e>b+(p.moi?nuit_:0)+.01:!h||e>h[1]+.01||p.at&&p.k!=='e'&&!(p.d0>p.d)&&/* pour en voir un bout, on peut arriver en cours de route */st>p.at+.3||e>b+.01||!L.mien&&(p.jour&&e>S.down+.6||p.k==='d'&&e>18.6&&e>S.down+.6);/* Une étape à soi juste après l’arrivée, même un peu tôt : on prévient, mais le reste de la journée se remplit */if(bad&&(i||!p.moi||!bi||e>b+nuit_||out.some(x=>x.p)))ok=false;out.push({p,t:st,bad});t=e;pos=p.p;if(p.mid)midi=true;
  if(p.exc){const m=p.tr?.[0]||60;midi=true;mv+=m*.4;t+=m/60;out.push({tr:{m,h:p.tr?.[1]||C.mv,exc:2}});pos=home||C.c;if(p.k!=='e'&&t>b+.01)ok=false}};
 for(const id of dayo.ids){const p=C.B[id];if(!p)continue;const tv=p.exc?(p.tr?.[0]||60)/60:pos?travel(pos,p.p,f).m/60:0,bi=rdv(L,id,iso);
  // Billet à heure fixe : la pause de midi se prend avant s'il y a le temps, sinon après
  if(bi){const lib=bi-tv;if(!midi&&(!g||g.av===id&&!g.dj)&&lib>=Math.max(t,mL)+creux-.01){if(out.length)out.push({free:lib-t,t,lib:'midi',lit:home?travel(pos,home,f).m:null});if(out.length)t=lib;midi=true}visit(p);continue}
  const mo=veutA(L,p,i),vz=mo?mo.m==='matin'?0:mo.a-t-tv:p.mo&&!p.exc?viser(p,hours(L,p,iso),S)-t-tv:0,vide=vz>1&&(mo||vz<=ATTENTE)&&t>=mL-1.5&&t+vz>mL+1.25;if(!midi&&!p.exc&&(g?g.av===id&&!g.dj:!(p.mid&&t<mL+1)&&(t>=mL+.2||vide||(t>=mL-(tv>1&&creux>1?1.25:.6)&&t+(tv>1&&creux>1?tv:0)+p.d>mL+1.8)))){const fin=up(Math.max(t,mL)+creux);out.push({free:fin-t,t,lib:'midi',lit:home?travel(pos,home,f).m:null});t=fin;midi=true}visit(p)}
 let avance=false;const eve=dayo.eve&&C.B[dayo.eve],soir=mD+PAUSE.soir,exc=out.at(-1)?.tr?.exc;
 if(b>=21&&eve){if(eve.eat){/* On y mange : pas de pause avant, mais on y va le soir, pas en plein après-midi */const h0=pos?travel(pos,eve.p,f).m/60:0,E=rdv(L,eve.id,iso)||Math.max(eve.at||mD-1,up(t+h0));if(E-t-h0>.7&&(out.length||!i)&&!sans(eve.id))out.push({free:0,t,lib:'',lit:null,av:eve.id});visit(eve,E)}else{const h0=pos?travel(pos,eve.p,f).m:0,h1=home&&!exc?travel(pos,home,f):{m:0},h2=home?travel(home,eve.p,f):{m:0},he=hours(L,eve,iso),vi=viser(eve,he,S),bi=rdv(L,eve.id,iso),avant=bi?bi+eve.d<soir-.4:!eve.at&&vi&&eve.mo==='couchant'&&vi<soir&&vi>=17.25,E=bi||(sans('soir')?Math.max(vi<22.5?vi:0,up(t+h0/60)):eve.at&&eve.at<soir?eve.at:avant?up(Math.max(vi,t+h0/60+.25)):Math.max(soir,vi<22.5?vi:0,up(t+h0/60+1.25)));avance=avant;
   // Le logement est sur le chemin : on y repasse se poser avant de ressortir
   const pose=home&&(h1.m+h2.m-h0<=15||h1.m<=25&&h2.m<=25)&&E-t-(h1.m+h2.m)/60>=1;if(pose){if(h1.m){out.push({tr:{...h1,lit:1}});mv+=h1.m;t+=h1.m/60}pos=home}
   if(E-t-(pose?h2.m:h0)/60>.7&&(out.length||!i)&&!sans('soir'))out.push({free:0,t,lib:'soir',lit:pose||exc?0:home?h1.m:null});visit(eve,E)}}
 if(home&&i<f.n-1&&out.length&&!out.at(-1).tr?.exc){const tr=travel(pos,home,f);mv+=tr.m;if(eve)tard=tr.m;out.push({home:tr,t})}
 if(avance&&!sans('fin'))out.push({free:Math.max(1.5,soir-t),t:t+(out.at(-1).home?.m||0)/60,lib:'soir',fin:1});
 if(b>=21&&!eve&&out.length&&soir-t>.7&&!sans('fin'))out.push({free:soir-t,t:t+(out.at(-1).home?.m||0)/60,lib:'soir',fin:1});
 // Dernier jour : on repasse au logement prendre les bagages
 const sac=i&&i===f.n-1&&nuit(L,i-1)&&pos&&!C.car?travel(pos,from,f).m:0;if(out.length)mv+=sac;return{out,ok:ok&&t+sac/60+(midi||!out.length||b>=21&&eve?0:.75)<=b+nuit_+.01,wait,mv,end:t,dep,sac,tard,cx:creux}}

function score(L,p,i,cl){const f=L.f;let x=p.w+(p.plus?.[dow(date(L,i))]||0);const hit=p.t.filter(t=>f.tags.includes(t)).length;x+=hit*2.3-(hit?0:1.2);
 if(f.who==='famille')x+=p.kid?2:p.adult?-20:0;else if(p.fam)x-=12;if(f.who==='couple'&&p.t.includes('vue'))x+=1;if(f.who==='solo'&&(p.t.includes('balade')||p.t.includes('secret')))x+=.8;if(f.who==='amis'&&p.t.includes('pub'))x+=1;if(f.acc&&p.st)x-=20;
 const e=p.c/(TAUX[C.cur]||1);if(+f.bud===0&&e>11)x-=5;if(+f.bud===1&&e>58)x-=1.5;if(p.z===cl)x+=2.5;return x}
// Les soirées du 31 : jamais remplacées par une autre idée. p.man : un lieu que seul le voyageur ajoute.
const REV=new Set(['nye','nyeh']);
const taken=(L,skip)=>new Set(L.days.flatMap((d,j)=>j===skip?[]:[...d.ids,d.eve]));
// À partir de combien d’heures un temps libre devient un trou dans la journée, selon le rythme (2 tranquille, 3 équilibré, 4 à fond)
const TROP={2:{midi:2,soir:3.5},3:{midi:2,soir:2.5},4:{midi:1.75,soir:2.25}};
// Pour boucher un trou : combien d’étapes en plus, et de quelle durée au maximum
const BOUCHE={2:[1,1.25],3:[2,1.25],4:[3,1.5]};
// Ce que coûte une visite à contre-moment : assez pour que le lieu change d'heure, de jour, ou laisse sa place
const MANQUE=16;
function rate(L,i,o,cl){const r=run(L,i,o),{a,b}=bounds(L,i);if(!r.ok)return-1e9;const ps=[...o.ids,o.eve].filter(Boolean).map(x=>C.B[x]),S=sun(C,date(L,i));
 let v=ps.reduce((a,p)=>a+score(L,p,i,cl)+(p.k==='d'?p.d*.9:0),0)-(C.car?r.mv*.04+Math.max(0,r.mv-240)*.06+r.tard*.04:r.mv*(b-a<7?.12:.08)+r.tard*.05)-r.wait*2;
 const P=+L.f.pace;r.out.forEach(e=>{const lim=(TROP[P]||TROP[3])[e.lib]||1.5;if(e.free>lim)v-=(e.free-lim)*2.2;if(e.lib==='soir'&&e.free<1.75)v-=(1.75-e.free)*4;if(e.p?.sun&&e.t<=S.down+.1&&e.t+e.p.d>=S.down-.1)v+=2;if(e.p?.mo){const h=hours(L,e.p,date(L,i));v+=auBon(e.p,e.t,h,S)===false?-MANQUE:1}});if(b<21&&r.end+r.sac/60<b-2)v-=(b-2-r.end-r.sac/60)*1.2;const m=ps.filter(p=>p.m||p.t[0]==='musee').length;if(m>1)v-=(m-1)*4.5;
 // Un spectacle collé à la dernière visite : pas de temps pour dîner, et on arrive en retard. Autant voir un lieu de moins.
 const sp=C.B[o.eve];if(sp&&!sp.eat&&b>=21&&o.ids.length){if(!L.sl?.[date(L,i)]?.includes('soir')&&!r.out.some(e=>e.lib==='soir'||e.p?.eat))v-=9;if(sp.at&&r.out.find(e=>e.p===sp).t>sp.at+.05)v-=9}
 const g=k=>ps.filter(p=>p.t[0]===k).length;v-=Math.max(0,g('vue')-1)*5+Math.max(0,g('shop')-1)*3+Math.max(0,g('balade')-2)*2.5+Math.max(0,ps.filter(p=>p.t.includes('vue')).length-2)*2.5;
 // Pas d’aller-retour : revenir dans un quartier qu’on vient de quitter coûte cher
 const q=o.ids.map(x=>C.B[x]);if(!C.car)for(let k=2;k<q.length;k++)if(km(q[k-1].p,q[k].p)>1.8&&q.slice(0,k-1).some(z=>km(z.p,q[k].p)<km(z.p,q[k-1].p)*.55))v-=3.5;return v}
function best(L,i,o,cands,cl,kind){let b=null;for(const p of cands){const tries=kind==='e'?[{...o,eve:p.id}]:Array.from({length:o.ids.length+1},(_,k)=>({...o,ids:o.ids.toSpliced(k,0,p.id)}));for(const q of tries){const v=rate(L,i,q,cl);if(v>-1e8&&(!b||v>b.v))b={o:q,v}}}return b}
const pool=(L,i,kind,skip=i)=>{const no=taken(L,skip),iso=date(L,i);return C.P.filter(p=>!no.has(p.id)&&!p.moi&&!(skip>=0&&(p.man||L.days[i].no?.includes(p.id)))&&hours(L,p,iso)&&(kind==='exc'||p.k===kind||p.k==='b'||kind==='e'&&soirable(p,sun(C,iso)))&&(kind==='exc'?p.exc:!p.exc)&&!(L.days[i].rain&&p.out&&!REV.has(p.id)))};
function fill(L,i,quota=9){let top=null;const {a,b}=bounds(L,i),full=Math.min(b,18)-a,max=Math.max(1,Math.min(+L.f.pace,quota,Math.round(full/8*L.f.pace)));
 // Une excursion occupe la journée : on ne choisit que la soirée
 if(L.days[i].ids.some(x=>C.B[x]?.exc)){const c=L.days[i],K=c.lock||[],ex=c.ids.find(x=>C.B[x].exc);let o={...c,late:null,ids:c.ids.filter(x=>x===ex||K.includes(x)),eve:K.includes(c.eve)?c.eve:null};if(!o.eve&&b>=21){const e=best(L,i,o,pool(L,i,'e').filter(p=>score(L,p,i)>-6),null,'e');if(e)o=e.o}L.days[i]=o;return}
 for(const cl in C.z){const c=L.days[i],K=c.lock||[];let o={...c,late:null,ids:c.ids.filter(x=>K.includes(x)),eve:K.includes(c.eve)?c.eve:null},v=o.ids.length||o.eve?rate(L,i,o,cl):0;
  if(b>=21&&!o.eve){const e=best(L,i,o,pool(L,i,'e').filter(p=>score(L,p,i)>-6),cl,'e');if(e){o=e.o;v=e.v}}
  const P=+L.f.pace,[plus,court]=BOUCHE[P]||BOUCHE[3],T=TROP[P]||TROP[3],gap=o=>o.ids.length<max+(quota<9?Math.min(1,plus):plus)&&run(L,i,o).out.some(e=>e.free>(T[e.lib]||1.75)+.25&&e.t<19);
  while(o.ids.length<max||gap(o)){const bouche=o.ids.length>=max,n=best(L,i,o,pool(L,i,'d').filter(p=>!o.ids.includes(p.id)&&p.id!==o.eve&&(!bouche||p.d<=court)),cl,'d');if(!n||(n.v<v-(bouche?.8:0)&&o.ids.length>1))break;o=n.o;v=n.v}
  if(!top||v>top.v)top={o,v}}
 L.days[i]=top.o}
// Longs séjours : on place des excursions au milieu, et on partage les lieux entre toutes les journées.
function repartir(L){const n=+L.f.n,libres=L.days.map((d,i)=>i).filter(i=>i&&i<n-1&&!L.days[i].ids.length&&!['12-24','12-25','12-31','01-01'].includes(date(L,i).slice(5))),deja=L.days.filter(d=>d.ids.some(x=>C.B[x]?.exc)).length,vu=new Set();
 const ex=C.p.filter(p=>p.exc&&!taken(L,-1).has(p.id)),veut=Math.min(ex.length,n<6?0:n<8?1:n<11?2:3,Math.max(0,libres.length-1))-deja;
 for(let k=0;k<veut;k++){const but=(k+1)*n/(veut+1);let m=null;for(const p of ex){if(vu.has(p.id))continue;for(const i of libres){if(L.days[i].ids.length||L.days[i].no?.includes(p.id)||!hours(L,p,date(L,i)))continue;const o={...L.days[i],ids:[p.id]};if(!run(L,i,o).ok)continue;const v=score(L,p,i)-Math.abs(i-but)*1.1-(L.days[i-1]?.ids.some(x=>C.B[x].exc)||L.days[i+1]?.ids.some(x=>C.B[x].exc)?4:0);if(v>1&&(!m||v>m.v))m={v,i,p}}}if(!m)break;vu.add(m.p.id);L.days[m.i]={...L.days[m.i],ids:[m.p.id]}}
 const stock=C.p.filter(p=>!p.exc&&!p.man&&p.k!=='e'&&score(L,p,0)>0&&L.days.some((_,i)=>hours(L,p,date(L,i)))).length,j=L.days.map((d,i)=>{const{a,b}=bounds(L,i);return d.ids.some(x=>C.B[x]?.exc)?0:Math.max(.2,Math.min(1,(Math.min(b,18)-a)/8))}),tot=j.reduce((a,b)=>a+b,0)*L.f.pace*1.12;
 return j.map(x=>stock>=tot?9:Math.max(1,Math.round(stock/tot*L.f.pace*x)))}
// Dans un programme tout prêt, seules les durées choisies comptent
const durees=g=>{const r=Object.fromEntries(Object.entries(g).filter(([,x])=>x.d).map(([k,x])=>[k,{d:x.d}]));return Object.keys(r).length?{rg:r}:{}};
// Crée l’étape d’un voyage dans une ville ; garde les lieux bloqués si on repart d’un ancien planning.
function make(city,f,old){const L=use({city,f:{...f},days:[],ver:old?.ver||{},log:old?.log||[],plein:old?.plein||{},hb:{},...(old?.deb&&old.city===city?{deb:{...old.deb}}:{}),...(old?.sl&&old.city===city?{sl:{...old.sl}}:{}),...(old?.rg&&old.city===city?old.mien?{rg:old.rg}:durees(old.rg):{})});
 if(old?.mien)return reporter(L,old.city===city?old:{});
 L.days=Array.from({length:f.n},(_,i)=>{const o=old?.days&&old.city===city?old.days[diffD(old.f.start,addD(f.start,i))]:null,K=o?.lock||[];return{ids:o?o.ids.filter(x=>K.includes(x)):[],eve:o&&K.includes(o.eve)?o.eve:null,rain:false,lock:K}});if(old?.hb)for(const x of placesOf(L))if(old.hb[x])L.hb[x]=old.hb[x];
 const Q=repartir(L),nb=L.days.map((_,i)=>C.P.filter(p=>!(p.man&&p.k==='d')&&hours(L,p,date(L,i))).length);[...L.days.keys()].sort((x,y)=>nb[x]-nb[y]).forEach(i=>fill(L,i,Q[i]));if(f.n>3)egaliser(L);if(f.n>1)echanger(L);boucher(L);return L}
// Le quartier où l’on passe le plus de temps dans une journée
const coeur=d=>{const c={};d.ids.forEach(x=>{const p=C.B[x];if(p&&!p.moi)c[p.z]=(c[p.z]||0)+p.d});return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||(C.B[d.eve]||C.B[d.ids[0]])?.z};
// On échange ou on déplace des étapes entre deux journées tant que l’ensemble y gagne : moins de trajets, des journées plus cohérentes.
function echanger(L){const J=L.days.map((_,i)=>i).filter(i=>!L.days[i].ids.some(x=>C.B[x]?.exc)),R={};J.forEach(i=>R[i]=rate(L,i,L.days[i],coeur(L.days[i])));let mieux=true;
 const pose=(i,o,id)=>{const cl=coeur({...o,ids:id?[...o.ids,id]:o.ids});return id?best(L,i,o,[C.B[id]],cl,'d'):{o,v:rate(L,i,o,cl)}};
 for(let t=0;mieux&&t<4;t++){mieux=false;for(const a of J)for(const b of J){if(b<=a)continue;const ok=(i,id)=>!id||!L.days[i].no?.includes(id)&&hours(L,C.B[id],date(L,i));let g=null;const A=L.days[a],B=L.days[b],la=A.ids.filter(x=>!A.lock?.includes(x)),lb=B.ids.filter(x=>!B.lock?.includes(x));
  for(const x of[...la,null])for(const y of[...lb,null]){if(!x&&!y||!y&&(A.ids.length<(R[a]<-1e8?2:3)||B.ids.length>L.f.pace)||!x&&(B.ids.length<(R[b]<-1e8?2:3)||A.ids.length>L.f.pace)||!ok(b,x)||!ok(a,y))continue;const u=pose(a,{...A,ids:A.ids.filter(i=>i!==x)},y);if(!u||u.v<-1e8)continue;const w=pose(b,{...B,ids:B.ids.filter(i=>i!==y)},x);if(!w)continue;const v=u.v+w.v-R[a]-R[b];if(v>.8&&(!g||v>g.v))g={v,u,w}}
  if(g){L.days[a]=g.u.o;L.days[b]=g.w.o;R[a]=g.u.v;R[b]=g.w.v;mieux=true}}}}
// Après les échanges, il peut rester un long creux en fin d’après-midi : on y glisse une étape courte, sans dépasser ce que le rythme permet.
function boucher(L){const P=+L.f.pace,[plus,court]=BOUCHE[P]||BOUCHE[3],T=TROP[P]||TROP[3];L.days.forEach((d,i)=>{if(d.ids.some(x=>C.B[x]?.exc))return;const{a,b}=bounds(L,i),lim=Math.max(1,Math.round((Math.min(b,18)-a)/8*P))+plus;
  for(let o=L.days[i];o.ids.length<lim;o=L.days[i]){if(!run(L,i,o).out.some(e=>e.free>(T[e.lib]||1.75)+.25&&e.t<19))break;const cl=coeur(o),n=best(L,i,o,pool(L,i,'d').filter(p=>!o.ids.includes(p.id)&&p.id!==o.eve&&p.d<=court&&score(L,p,i)>0),cl,'d');if(!n||n.v<rate(L,i,o,cl)+.5)break;L.days[i]=n.o}})}
// Dernière passe : une journée presque vide reprend une étape aux journées les plus chargées.
function egaliser(L){const jour=d=>d.ids.length&&d.ids.some(x=>C.B[x].exc),plein=i=>{const{a,b}=bounds(L,i);return Math.min(b,18)-a>5};
 for(let t=0;t<14;t++){const J=L.days.map((d,i)=>({d,i,n:d.ids.length})).filter(x=>!jour(x.d)&&plein(x.i)).sort((a,b)=>a.n-b.n),p=J[0];if(!p||p.n>2)return;let m=null;
  for(const r of J.slice(1)){if(r.n<p.n+2||r.n<4)continue;const K=r.d.lock||[];for(const id of r.d.ids){if(K.includes(id)||p.d.no?.includes(id))continue;const reste={...r.d,ids:r.d.ids.filter(x=>x!==id)};if(!run(L,r.i,reste).ok||!hours(L,C.B[id],date(L,p.i)))continue;const b=best(L,p.i,p.d,[C.B[id]],null,'d');if(b&&(!m||b.v>m.v))m={v:b.v,o:b.o,i:r.i,reste}}}
  if(!m)return;L.days[p.i]=m.o;L.days[m.i]=m.reste}}
// Une journée un peu trop longue se contente d’une heure de pause
function runs(L){use(L);return L.days.map((d,i)=>deroule(L,i,d))}
// Dans un planning fait à la main, une journée chargée peut se contenter d’une demi-heure le midi
function deroule(L,i,o){const m=o.mi?.c===sigJ(o)&&o.mi,mL=C.late?13.25:12;let z=null;
 // La pause reste où elle était, quitte à la raccourcir un peu
 if(m)for(const k of m.k>1?[m.k,1]:[m.k]){const r=run(L,i,o,k,m),e=r.out.find(x=>x.lib==='midi');if(e&&avantQui(r,e)===m.av&&e.t>=mL-1&&e.t<=mL+2.5){if(r.ok)return r;z??=r}}
 const n=(()=>{const r=run(L,i,o);if(r.ok)return r;const c=L.mien&&run(L,i,o,.5);if(c&&!c.ok)return c;const q=run(L,i,o,1);return q.ok?q:c||r})();return n.ok?n:z||n}
// Changer une durée ne doit bouger que les heures : la pause de midi garde sa place et sa longueur tant que l'ordre reste le même et qu'elle tombe encore à midi.
// jour.mi = {c: l'ordre du jour, av: l'étape qui suit la pause, k: sa longueur, dj: 1 si c'est une attente qui sert de pause}
const sigJ=o=>o.ids.join()+'|'+(o.eve||''),avantQui=(r,e)=>r.out.slice(r.out.indexOf(e)+1).find(x=>x.p)?.p.id;
function figeMidi(L,i){use(L);const{mi:_,...d}=L.days[i],r=deroule(L,i,L.days[i]),e=r.out.find(x=>x.lib==='midi'),av=e&&avantQui(r,e);L.days[i]=av?{...d,mi:{c:sigJ(d),av,k:r.cx,...(e.dj?{dj:1}:{})}}:d}
// En retard : on décale à partir d’une étape et on enlève ce qui ne rentre plus.
function retard(L,i,id,m){use(L);const d={...L.days[i],late:{id,m}},out=[],from=d.ids.indexOf(id),K=d.lock||[];
 const drop=()=>{const c=d.ids.map((x,k)=>({x,k})).filter(({x,k})=>k>from&&from>=0&&x!==id).sort((a,b)=>(K.includes(a.x)-K.includes(b.x))||poidsA(L,C.B[a.x])-poidsA(L,C.B[b.x]))[0],o=x=>L.rg?.[x]?.o||0;if(c&&!(d.eve&&d.eve!==id&&o(d.eve)<o(c.x))){d.ids=d.ids.filter(x=>x!==c.x);out.push(c.x);return true}if(d.eve&&d.eve!==id){out.push(d.eve);d.eve=null;return true}return false};
 while(!run(L,i,d).ok&&drop());let ok=run(L,i,d).ok;if(!ok&&d.ids.includes(id)){d.ids=d.ids.filter(x=>x!==id);out.push(id);d.late=null;ok=run(L,i,d).ok}L.days[i]=d;return{out,ok}}
// --- Un planning fait à la main (L.mien) : le voyageur a choisi ses activités et leurs jours. On ne retire rien, on n'ajoute rien, on ne change aucun jour : on cherche le meilleur ordre.
// Note d'un ordre : d'abord que tout rentre, puis le moins d'attente et de trajets, et chaque lieu à son bon moment.
function noteOrdre(L,i,o){const r=deroule(L,i,o),b=bounds(L,i).b,iso=date(L,i),S=sun(C,iso),mL=C.late?13.25:12;let v=-r.wait*2-r.mv*.1-r.tard*.05;
 if(!r.ok){const ko=r.out.filter(e=>e.bad);v-=1000*Math.max(.5,ko.length)+/* une heure réservée passe avant tout */ko.filter(e=>rdv(L,e.p.id,iso)).length*4000+ko.reduce((a,e)=>a+poidsA(L,e.p)*3,0)+Math.max(0,r.end-b)*20}
 for(const e of r.out){const p=e.p;if(!p){if(e.lib==='midi'&&e.free<1.2)v-=1.5;continue}const bi=rdv(L,p.id,iso),mo=veutA(L,p,i);
  // Le moment choisi par le voyageur passe avant nos conseils
  if(mo){v+=e.t<mo.a-.09||e.t>mo.b+.09?-60:1;continue}
  if(p.mo&&!bi)v+=auBon(p,e.t,hours(L,p,iso),S)===false?-MANQUE:1;if(p.sun&&e.t<=S.down+.1&&e.t+p.d>=S.down-.1)v+=2;
  if(p.moi&&p.mid&&!bi&&p.id!==o.eve&&(e.t<mL-.5||e.t>mL+2))v-=8;
  // Rien n'interdit de voir un lieu de jour une fois la nuit tombée, mais c'est mieux avant
  if(p.jour&&e.t+p.d>S.down+.6)v-=8;else if(p.k==='d'&&!bi&&e.t+p.d>18.6)v-=3;
  // Un lieu de journée se voit en journée, une sortie du soir se fait le soir
  if(p.id===o.eve?p.k!=='e'&&!(bi>=17)&&!/couchant|soir|nuit/.test(p.mo||''):p.k==='e'&&!bi)v-=6}
 const sp=C.B[o.eve];if(sp&&!sp.eat&&o.ids.length){if(!L.sl?.[iso]?.includes('soir')&&!r.out.some(e=>e.lib==='soir'||e.p?.eat))v-=9;const e=r.out.find(e=>e.p===sp);if(sp.at&&e?.t>sp.at+.05)v-=9}return v}
// Range une journée. Les étapes bloquées gardent leur ordre entre elles. Rend la journée déroulée, avec ok à faux si tout ne rentre pas.
function ranger(L,i){use(L);const d={...L.days[i],late:null},iso=date(L,i),S=sun(C,iso),X=[...new Set([...d.ids,d.eve])].filter(x=>C.B[x]),K=X.filter(x=>d.lock?.includes(x)&&!rdv(L,x,iso)),figee=K.includes(d.eve),
  soirs=figee?[d.eve]:bounds(L,i).b<21?[null]:[null,...X.filter(x=>{const p=C.B[x],h=rdv(L,x,iso);const mo=veutA(L,p,i);return!p.exc&&!K.includes(x)&&(h?h>=17:mo?mo.m==='soir':p.k!=='d'||soirable(p,S))})],
  va=q=>K.every((x,k)=>!k||q.indexOf(x)<0||q.indexOf(K[k-1])<0||q.indexOf(x)>q.indexOf(K[k-1]));let top=null;
 const vu=new Map(),vois=(ids,eve)=>{const c=ids.join()+'|'+eve;if(vu.has(c))return vu.get(c);if(!va(ids))return-1/0;const o={...d,ids,eve},v=noteOrdre(L,i,o);vu.set(c,v);if(!top||v>top.v+1e-9)top={o,v};return v},
  // Tout ce qu'on obtient en bougeant une étape : la glisser ailleurs, l'échanger avec une autre, ou retourner un morceau de la journée
  bouge=(q,x)=>{const s=q.filter(y=>y!==x),k0=q.indexOf(x),r=[];for(let z=0;z<=s.length;z++)if(z!==k0)r.push(s.toSpliced(z,0,x));for(let z=k0+1;z<q.length;z++)r.push(q.with(k0,q[z]).with(z,x),[...q.slice(0,k0),...q.slice(k0,z+1).reverse(),...q.slice(z+1)]);return r},
  mieux=(L_,v,e)=>{let m=null;for(const c of L_){const w=vois(c,e);if(w>v+.01&&(!m||w>m.w))m={c,w}}return m};
 for(const e of soirs){const R=X.filter(x=>x!==e);if(R.length<(soirs.length>3?5:6)){for(const q of perms(R))vois(q,e);continue}
  // Trop d'étapes pour tout essayer : on part de trois bons débuts, et on déplace une étape à la fois tant que ça s'améliore
  const plusPres=(()=>{const q=[];let p=dodo(L,i)||C.c,r=[...R];while(r.length){const x=r.reduce((a,b)=>km(p,C.B[a].p)<=km(p,C.B[b].p)?a:b);q.push(x);p=C.B[x].p;r=r.filter(y=>y!==x)}return q})(),fin=x=>rdv(L,x,iso)||hours(L,C.B[x],iso)?.[1]||30;
  for(let q of[R,plusPres,[...R].sort((a,b)=>fin(a)-fin(b))]){let v=vois(q,e);for(let k=0,b=true;b&&k<6;k++){b=false;for(const x of R){const m=mieux(bouge(q,x),v,e);if(m){q=m.c;v=m.w;b=true}}}}
  // Et depuis l'ordre actuel, le meilleur changement possible à chaque pas : sans ça, une heure notée pouvait laisser la journée dans un mauvais ordre
  for(let q=R,v=vois(q,e),k=0;k<8;k++){const m=mieux(R.flatMap(x=>bouge(q,x)),v,e);if(!m)break;q=m.c;v=m.w}}
 L.days[i]=top?.o||{...d,ids:X,eve:null};return deroule(L,i,L.days[i])}
function rangerTout(L){use(L);return L.days.map((_,i)=>ranger(L,i))}
// Nouvelles dates : chaque jour garde ses activités. Si le séjour glisse en entier, le premier jour reste le premier jour.
// Les activités d'un jour qui n'existe plus attendent dans L.tri.plus, qu'on leur en trouve un autre.
function reporter(L,old){const J=old.days||[],n=L.f.n,g=old.f?diffD(old.f.start,L.f.start):0,commun=Math.min(J.length,g+n)-Math.max(0,g),s=commun*2<Math.min(J.length,n)?0:g,db=old.deb,sb=old.sl;L.mien=1;if(sb){L.sl={};for(let i=0;i<n;i++){const t=sb[addD(old.f.start,i+s)];if(t)L.sl[date(L,i)]=t}}if(db){L.deb={};for(let i=1;i<n;i++){const t=db[addD(old.f.start,i+s)];if(t)L.deb[date(L,i)]=t}}
 L.days=Array.from({length:n},(_,i)=>J[i+s]?{...J[i+s],late:null}:{ids:[],eve:null,rain:false,lock:[]});const la=new Set(placesOf(L)),plus=[...new Set([...(old.tri?.plus||[]),...J.flatMap(d=>[...d.ids,d.eve])])].filter(x=>C.B[x]&&!C.B[x].moi&&!la.has(x));
 if(plus.length)L.tri={plus,moins:[]};L.days.forEach((d,i)=>[...d.ids,d.eve].forEach(x=>{if(old.hb?.[x])L.hb[x]=[date(L,i),old.hb[x][1]]}));rangerTout(L);return L}
const placesOf=L=>L.days.flatMap(d=>[...d.ids,d.eve]).filter(x=>x&&VILLES[L.city].B[x]);
// Temps moyen entre un point et les étapes du planning, en minutes.
const proche=(L,p,ids=placesOf(L))=>ids.length?ids.reduce((s,x)=>s+travel(p,VILLES[L.city].B[x].p,L.f).m,0)/ids.length:0;
// Classe les quartiers : d’abord le temps de trajet, puis la gamme de prix et le bruit si on voyage en famille.
function quartiers(L,ids){use(L);const S=typeof SEJ==='undefined'?{}:SEJ[L.base||L.city]||{};return Object.entries(C.h).map(([k,[n,p]])=>{const s=S[k]||{},m=proche(L,p,ids);return{k,n,p,s,m,v:m+(s.b===undefined?0:Math.max(0,s.b-L.f.bud)*5)+(L.f.who==='famille'&&s.fete?7:0)-(L.f.who==='amis'&&s.fete?3:0)}}).sort((a,b)=>a.v-b.v)}
// Voyage en voiture : une base par nuit, là où elle raccourcit la route du soir et du lendemain matin. On ne change de lit que si on y gagne une demi-heure.
function relais(L,nb){use(L);const out=[],q=Object.entries(C.h),der=d=>d&&(d.eve||d.ids.at(-1)),pre=d=>d&&(d.ids[0]||d.eve);
 for(let i=0;i<nb;i++){const a=C.B[der(L.days[i])]?.p,b=C.B[pre(L.days[i+1])]?.p,c=([,[,p]])=>(a?travel(a,p,L.f).m:0)+(b?travel(p,b,L.f).m:0),m=q.toSorted((x,y)=>c(x)-c(y))[0],z=out.at(-1),k=z&&c([0,C.h[z.q]])<=c(m)+30?z.q:m[0];if(z?.q===k)z.nb++;else out.push({q:k,n:C.h[k][0],p:C.h[k][1],du:i,nb:1})}return out}
// Prix des visites, par adulte
const costs=L=>{use(L);return placesOf(L).reduce((a,x)=>a+C.B[x].c,0)};
// Meilleur ordre pour une journée ; les étapes bloquées gardent leur rang.
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.toSpliced(i,1)).map(p=>[x,...p]));
function ordonner(L,i){const d=L.days[i],K=(d.lock||[]).filter(x=>d.ids.includes(x)&&!rdv(L,x,date(L,i))),c=(d.ids.length<7?perms(d.ids):[d.ids]).filter(q=>K.every(x=>q.indexOf(x)===d.ids.indexOf(x))).map(ids=>({ids,v:rate(L,i,{...d,ids})})).sort((x,y)=>y.v-x.v)[0];if(c?.v>-1e8)d.ids=c.ids}
// Pose un billet à son jour et à son heure, puis range la journée autour. Ce qui ne rentre plus part vers un autre jour quand il y a de la place.
// Rend {j, ok, partis:[[id, jour ou -1]]}, ou null si la date est hors du voyage.
function caleBillet(L,id,iso,t){use(L);const p=C.B[id],j=L.days.findIndex((_,i)=>date(L,i)===iso);if(j<0||!p)return null;
 if(L.mien){const la=L.days[j].ids.includes(id)||L.days[j].eve===id?L.days[j]:null;L.days=L.days.map((d,i)=>{const o={...d,ids:d.ids.filter(x=>x!==id),eve:d.eve===id?null:d.eve,lock:(d.lock||[]).filter(x=>x!==id)};return i===j?{...o,ids:[...o.ids,id],lock:[...o.lock,id]}:o});(L.hb??={})[id]=[iso,t];let r=ranger(L,j);
  // L'étape était déjà ce jour-là et l'ordre d'avant va presque aussi bien : on le garde
  if(la){const o={...la,late:null,lock:L.days[j].lock},q=deroule(L,j,o);if(q.ok&&noteOrdre(L,j,o)>noteOrdre(L,j,L.days[j])-4){L.days[j]=o;r=q}}
  return{j,ok:!r.out.some(e=>e.p?.id===id&&e.bad),partis:[]}}
 const sans=(o,x)=>({...o,ids:o.ids.filter(y=>y!==x),eve:o.eve===x?null:o.eve}),B=bounds(L,j),S=sun(C,iso),soir=B.b>=21&&t>=17&&!p.exc&&(p.k!=='d'||soirable(p,S)||t>=18.5);
 L.days=L.days.map(d=>d.ids.includes(id)||d.eve===id||d.lock?.includes(id)?{...sans(d,id),lock:(d.lock||[]).filter(x=>x!==id)}:d);(L.hb??={})[id]=[iso,t];
 let o={...L.days[j],late:null};const mur=new Set(o.lock||[]),ordre=[...o.ids].filter(x=>mur.has(x)&&!rdv(L,x,iso)),
  // Toutes les façons de ranger la journée avec ce billet ; les étapes bloquées restent dans leur ordre
  formes=o=>{const ex=o.ids.some(x=>C.B[x]?.exc);if(p.exc)return o.ids.length?[]:[{...o,ids:[id]}];const q=[],R=a=>(a.length<7?perms(a):a.includes(id)?a.map((_,k)=>a.filter(x=>x!==id).toSpliced(k,0,id)):[a]).filter(z=>ordre.every((x,k)=>!k||z.indexOf(x)>z.indexOf(ordre[k-1])));if(soir&&!o.eve)for(const ids of R(o.ids))q.push({...o,ids,eve:id});if(!ex&&!(soir&&!o.eve))for(const ids of R([...o.ids,id]))q.push({...o,ids});return q},
  essai=o=>{let m=null;for(const q of formes(o)){const v=rate(L,j,q,coeur(q));if(v>-1e8&&(!m||v>m.v))m={q,v}}return m},partis=[];
 // Impossible même en vidant la journée (avant l'arrivée, après le départ, deux billets en même temps) : on n'enlève rien, on prévient
 const seul=essai([...o.ids,o.eve].reduce((q,x)=>x&&!mur.has(x)?sans(q,x):q,o));let m=essai(o);while(!m&&seul){const libres=[...o.ids,o.eve].filter(x=>x&&!mur.has(x));if(!libres.length)break;let g=null;for(const x of libres){const c=essai(sans(o,x));if(c&&(!g||c.v>g.c.v))g={x,c}}const x=g?.x||libres.sort((a,b)=>C.B[a].w-C.B[b].w)[0];partis.push(x);o=sans(o,x);m=g?.c||null}
 const ok=!!m,fin=m?.q||(soir&&!o.eve?{...o,eve:id}:(()=>{const h=Object.fromEntries(run(L,j,o).out.filter(e=>e.p).map(e=>[e.p.id,e.t])),k=o.ids.findIndex(x=>h[x]>t);return{...o,ids:o.ids.toSpliced(k<0?o.ids.length:k,0,id)}})());
 L.days[j]={...fin,lock:[...new Set([...(o.lock||[]),id])]};
 return{j,ok,partis:partis.map(x=>[x,ailleurs(L,x,j)])}}
// Une étape chassée du jour j : on lui cherche une place un autre jour. Rend ce jour, ou -1.
function ailleurs(L,x,j){const q=C.B[x];let g=null;if(!q.exc)L.days.forEach((d,i)=>{if(i===j||d.no?.includes(x)||d.ids.some(y=>C.B[y]?.exc)||d.ids.length>+L.f.pace||!hours(L,q,date(L,i)))return;const v0=d.ids.length||d.eve?rate(L,i,d,coeur(d)):0;for(const k of q.k==='e'?['e']:q.k==='b'?['d','e']:['d']){if(k==='e'&&(d.eve||bounds(L,i).b<21))continue;const c=best(L,i,d,[q],coeur(d),k);if(c&&(!g||c.v-v0>g.v))g={v:c.v-v0,i,o:c.o}}});if(g)L.days[g.i]=g.o;return g?g.i:-1}
// L'heure où l'on peut sortir a changé : le premier jour avec l'arrivée ou les valises, un autre jour avec l'heure de départ choisie. Si tout ne tient plus, on garde la meilleure combinaison et le reste part vers un autre jour.
// Plus d'une heure de gagnée, ou une journée qui se retrouve vide : on complète.
const caleArrivee=(L,gain=0)=>caleJour(L,0,gain);
// Un ordre qui tient toujours, avec les moments demandés : on n'y touche pas
const ordreTient=(L,i)=>{const r=deroule(L,i,L.days[i]);return r.ok&&r.out.every(e=>{const w=e.p&&veutA(L,e.p,i);return!w||e.t>=w.a-.09&&e.t<=w.b+.09})};
// L'ordre du voyageur ne tient plus : on en cherche un autre, gardé seulement s'il fait tout tenir. Rend vrai si l'ordre a changé.
function rattrape(L,i){use(L);if(ordreTient(L,i))return false;const av=L.days[i],ok=deroule(L,i,av).ok,r=ranger(L,i);if(!r.ok||ok&&!ordreTient(L,i)){L.days[i]=av;return false}return sigJ(L.days[i])!==sigJ(av)}
// Un autre ordre ferait-il tenir cette journée ? Calculé sur une copie, rien ne bouge.
const autreOrdre=(L,i)=>!!L.mien&&!deroule(L,i,L.days[i]).ok&&rattrape({...L,days:[...L.days]},i);
function caleJour(L,i,gain=0){use(L);if(L.mien){if(i)rattrape(L,i);else ranger(L,i);return[]}const d0={...L.days[i],late:null},mur=new Set([...(d0.lock||[]),...[...d0.ids,d0.eve].filter(x=>x&&(C.B[x].moi||estPris(C.B[x])))]),ordre=d0.ids.filter(x=>d0.lock?.includes(x)&&!rdv(L,x,date(L,i))),
  range=o=>{let m=null;for(const ids of o.ids.length<5||o.ids.length===d0.ids.length&&o.ids.length<7?perms(o.ids):[o.ids]){if(ordre.some((x,k)=>k&&ids.indexOf(x)<ids.indexOf(ordre[k-1])))continue;const q={...o,ids},v=rate(L,i,q,coeur(q));if(v>-1e8&&(!m||v>m.v))m={q,v}}return m};
 let m=range(d0);if(!m){const libres=[...d0.ids,d0.eve].filter(x=>x&&!mur.has(x));for(let k=1;k<2**libres.length;k++){const non=new Set(libres.filter((_,i)=>k>>i&1)),c=range({...d0,ids:d0.ids.filter(x=>!non.has(x)),eve:non.has(d0.eve)?null:d0.eve});if(c){c.v-=non.size*2;if(!m||c.v>m.v)m=c}}}
 // L'ordre d'avant tient encore et n'est pas beaucoup moins bon : on n'y touche pas
 if(i&&m){const v=rate(L,i,d0,coeur(d0));if(v>-1e8&&v>m.v-3)m={q:d0,v}}
 if(m)L.days[i]=m.q;const d=L.days[i],reste=new Set([...d.ids,d.eve]),partis=[...d0.ids,d0.eve].filter(x=>x&&!reste.has(x));
 if((gain>1||gain<0&&!d.ids.length)&&!d.ids.some(x=>C.B[x]?.exc)){L.days[i]={...d,lock:[...d.ids,d.eve].filter(Boolean),no:[...(d.no||[]),...partis]};fill(L,i);L.days[i]={...L.days[i],lock:d.lock,...(d.no?{no:d.no}:{no:[]})}}
 return partis.map(x=>[x,ailleurs(L,x,i)])}
// Remet un lieu à son bon moment : ailleurs dans la journée d'abord, sinon un autre jour. Rend le jour choisi, ou -1.
function caler(L,i,id){use(L);const p=C.B[id],bien=(j,o)=>{const r=run(L,j,o),e=r.out.find(e=>e.p?.id===id);return r.ok&&e&&auBon(p,e.t,hours(L,p,date(L,j)),sun(C,date(L,j)))!==false};
 const pl=(j,o)=>{const l=Array.from({length:o.ids.length+1},(_,k)=>({...o,ids:o.ids.toSpliced(k,0,id)}));if(!o.eve&&(p.k==='b'||soirable(p,sun(C,date(L,j)))))l.push({...o,eve:id});if(o.ids.length<6)l.push(...perms([...o.ids,id]).map(ids=>({...o,ids})));return l.filter(q=>(o.lock||[]).filter(x=>o.ids.includes(x)).every(x=>q.ids.indexOf(x)>=0)&&bien(j,q)).map(q=>({q,j,v:rate(L,j,q,coeur(q))})).sort((a,b)=>b.v-a.v)[0]};
 const nu={...L.days[i],ids:L.days[i].ids.filter(x=>x!==id),eve:L.days[i].eve===id?null:L.days[i].eve};let m=pl(i,nu);
 if(!m)for(let j=0;j<L.days.length;j++){if(j===i||L.days[j].ids.some(x=>C.B[x]?.exc)||L.days[j].no?.includes(id)||!hours(L,p,date(L,j)))continue;const c=pl(j,L.days[j]);if(c&&(!m||c.v>m.v))m=c}
 if(!m)return-1;if(m.j!==i)L.days[i]=nu;L.days[m.j]=m.q;return m.j}
// Le logement a changé : mêmes étapes, mais réparties et ordonnées pour partir de là et y revenir.
function suivre(L){use(L);if(L.mien)return rangerTout(L);L.days.forEach((_,i)=>ordonner(L,i));if(L.f.n>1)echanger(L);L.days.forEach((_,i)=>ordonner(L,i))}
// Pas encore de logement : on cherche le quartier le plus pratique pour ce programme, puis on refait les journées autour.
function ancrer(city,f,nb=Math.max(1,f.n-1)){let m=make(city,f),top=null;if(f.n<2||!Object.keys(C.h).length)return m;const vus=new Set();
 for(let k=0;k<(C.car?4:2);k++){const q=quartiers(m)[0],log=C.car?relais(m,nb):[{q:q.k,n:q.n,p:q.p,du:0,nb}],s=log.map(x=>x.q+x.du).join();if(vus.has(s))break;vus.add(s);m=make(city,f,{log});const v=m.days.reduce((a,d,i)=>a+rate(m,i,d,coeur(d)),0);if(!top||v>top.v)top={v,m}}
 return top.m}
function theme(L,d){if(REV.has(d.eve))return'Le grand réveillon';const ex=d.ids.map(x=>C.B[x]).find(p=>p?.exc);if(ex)return ex.tt||ex.n;const z=coeur(d);if(!z)return'Journée libre';const k=L.days.indexOf(d);if(k>0&&d.ids.length&&L.days.slice(0,k).some(x=>x.ids.length&&coeur(x)===z&&!x.ids.some(y=>C.B[y]?.exc)))return d.ids.map(x=>C.B[x]).filter(Boolean).sort((a,b)=>b.w-a.w)[0].n;return C.z[z]}
const price=p=>p.moi?'ton étape':p.c?(p.id==='nye'?'dès ':p.pv||p.id==='ww'?'':'env. ')+(p.id==='ww'?'jusqu\'à ':'')+money(p.c,C.cur)+eu(p.c):'gratuit';
if(typeof module!=='undefined')module.exports={VILLES,ville,make,runs,run,use,retard,sun,date,placesOf,costs,hours,T,addD,lab,fmt,fill,theme,best,rate,pool,money,travel,nuit,dodo,bounds,repartir,proche,quartiers,relais,suivre,ancrer,ordonner,auBon,creneau,caler,rdv,caleBillet,caleJour,perms,ranger,rangerTout,fenA,veutA,poidsA,PARTS};
