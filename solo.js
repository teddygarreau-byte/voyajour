// Le site hors de claude.ai : tout se passe dans le navigateur, sans compte. SOLO est défini dans services.js.
// --- Photos du carnet : gardées sur l’appareil (IndexedDB)
const BLOB={},urlPhoto=id=>SOLO?BLOB[id]||'':'/_blob/'+id;
if(SOLO){
 SV.dl={async save({filename,data}){const u=URL.createObjectURL(new Blob([data],{type:{html:'text/html',ics:'text/calendar'}[filename.split('.').pop()]||'application/octet-stream'})),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}};
 ready.dl=Promise.resolve(SV.dl);
 ready.as=Promise.race([new Promise(ok=>setTimeout(()=>ok(null),1500)),new Promise(ok=>{let r;try{r=indexedDB.open('voyajour',1)}catch{return ok(null)}r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onerror=()=>ok(null);r.onsuccess=()=>{const b=r.result,st=m=>b.transaction('photos',m).objectStore('photos'),c=st('readonly').openCursor();c.onerror=()=>ok(null);
  c.onsuccess=()=>{const x=c.result;if(x){BLOB[x.key]=URL.createObjectURL(x.value);return x.continue()}ok({upload:f=>new Promise((oui,non)=>{const id='ph'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),q=st('readwrite').put(f,id);q.onerror=()=>non(q.error);q.onsuccess=()=>{BLOB[id]=URL.createObjectURL(f);oui({id})}}),range:g=>{for(const k in BLOB)if(!g.has(k)){st('readwrite').delete(k);URL.revokeObjectURL(BLOB[k]);delete BLOB[k]}}})}}})]).then(a=>SV.as=a);
}

// --- Météo : Open-Meteo, au centre de la ville, 16 jours au plus
const CIEL_=[[0,'grand soleil'],[2,'quelques nuages'],[3,'couvert'],[48,'brouillard'],[57,'bruine'],[67,'pluie'],[77,'neige'],[82,'averses'],[86,'averses de neige'],[99,'orages']];
async function meteoSolo(L){use(L);const ds=L.days.map((_,i)=>date(L,i)),q=new URLSearchParams({latitude:C.c[0].toFixed(2),longitude:C.c[1].toFixed(2),daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',timezone:C.tz,forecast_days:16});
 let r;try{const x=await fetch('https://api.open-meteo.com/v1/forecast?'+q,{signal:AbortSignal.timeout(12e3)});if(!x.ok)throw 0;r=(await x.json()).daily}catch{throw{msg:'La météo ne répond pas. Vérifie ta connexion et réessaie.'}}
 const m={};(r?.time||[]).forEach((d,i)=>{if(ds.includes(d)&&Number.isFinite(r.temperature_2m_max[i]))m[d]={min:Math.round(r.temperature_2m_min[i]),max:Math.round(r.temperature_2m_max[i]),p:r.precipitation_probability_max[i]??0,t:CIEL_.find(c=>r.weather_code[i]<=c[0])?.[1]||''}});return{j:m,url:'https://open-meteo.com/',vu:today()}}

// --- Adresse absente de nos listes : on la cherche dans OpenStreetMap, une seule fois, quand on valide
async function localiserSolo(c,q,signal){const p=c.c,d=c.car?2.5:.5,u=new URLSearchParams({q:slug(q).includes(slug(c.n))?q:`${q}, ${c.n}`,format:'jsonv2',limit:1,addressdetails:1,'accept-language':'fr',...(p?{viewbox:[p[1]-d,p[0]+d,p[1]+d,p[0]-d].join(','),bounded:1}:{})});
 let x;try{const r=await fetch('https://nominatim.openstreetmap.org/search?'+u,{signal});if(!r.ok)throw 0;x=(await r.json())[0]}catch(e){if(signal?.aborted)throw e;throw{msg:'La recherche d’adresse ne répond pas.'}}
 if(!x)return null;const a=x.address||{},rue=[a.house_number,a.road].filter(Boolean).join(' '),quart=a.suburb||a.neighbourhood||a.quarter||a.city_district||'',n=str(x.name,60)||rue||str(q,60),ap=a.house_number||/tourism|building|amenity/.test(x.category)?'':a.road?'r':'q';
 return{n,adr:str([rue===n?'':rue,quart].filter(Boolean).join(', '),90),p:[+(+x.lat).toFixed(5),+(+x.lon).toFixed(5)],u:'',...(ap?{ap}:{})}}

// --- Partage : le voyage tient dans le lien. Ni notes, ni dépenses, ni numéros de réservation.
const b64=a=>{let s='';for(const c of a)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const passeF=(a,F)=>new Response(new Blob([a]).stream().pipeThrough(new F('deflate-raw')));
async function lienDe(t,lettre='p'){const o={v:1,n:t.nom,l:t.legs.map(l=>({c:l.city,f:l.f,d:l.days.map(d=>({i:d.ids,...(d.eve?{e:d.eve}:{}),...(d.lock?.length?{k:d.lock}:{}),...(d.rain?{r:1}:{})})),...(l.hb&&Object.keys(l.hb).length?{b:l.hb}:{}),g:(l.log||[]).map(({n,adr,p,u,hot,q,c,ap,du,nb,ci,co})=>({n,adr,p,u,hot,q,c,ap,du,nb,ci,co}))}))};
 return`${SITE}#${lettre}.${b64(new Uint8Array(await passeF(new TextEncoder().encode(JSON.stringify(o)),CompressionStream).arrayBuffer()))}`}
// Un lien vient de n’importe qui : on ne reprend que ce qu’on connaît, valeur par valeur.
async function lireLien(s,charge,times,newId){if(s.length>3e4)throw 0;const o=JSON.parse((await passeF(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),DecompressionStream).text()).slice(0,4e5)),legs=[],un=(v,a,d)=>a.includes(v)?v:d,hr=(v,d)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:d;
 for(const x of(Array.isArray(o.l)?o.l:[]).slice(0,8)){const city=dests().map(d=>d.v||d.k).find(k=>k===x.c),f=x.f||{};if(!city||!/^20\d\d-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(f.start)||isNaN(dt(f.start)))continue;await charge(city);const v=VILLES[city],ok=k=>typeof k==='string'&&!!v.B[k],n=num(f.n,1,30,3)|0;
  const F=times({start:f.start,n,who:un(f.who,['solo','couple','amis','famille'],'couple'),hotel:pt(f.hotel)||(v.h[f.hotel]?f.hotel:''),arrM:un(f.arrM,['ville','train','avion','voiture'],'ville'),arrT:hr(f.arrT,'10:00'),depM:un(f.depM,['ville','train','avion','voiture'],'ville'),depT:hr(f.depT,'18:00'),pace:un(+f.pace,[2,3,4],3),bud:un(+f.bud,[0,1,2],1),tags:(Array.isArray(f.tags)?f.tags:[]).filter(k=>T[k]),acc:f.acc?1:0,...(aero(city,f.aA)?{aA:f.aA}:{}),...(aero(city,f.aD)?{aD:f.aD}:{})});
  const days=Array.from({length:n},(_,i)=>{const d=x.d?.[i]||{},ids=[...new Set((Array.isArray(d.i)?d.i:[]).filter(ok))].slice(0,9);return{ids,eve:ok(d.e)?d.e:null,...(Array.isArray(d.k)?{lock:d.k.filter(ok)}:{}),...(d.r?{rain:true}:{})}});
  const log=(Array.isArray(x.g)?x.g:[]).slice(0,12).map(g=>({id:newId(),n:str(g.n,60)||'Logement',adr:str(g.adr,90),p:pt(g.p),u:url(g.u),du:num(g.du,0,30,0)|0,nb:num(g.nb,1,30,1)|0,...(g.hot?{hot:1}:{}),...(v.h[g.q]?{q:g.q}:{}),...(g.c?{c:1}:{}),...(['q','s','r','m'].includes(g.ap)?{ap:g.ap}:{}),...(g.ci?{ci:hr(g.ci,'15:00')}:{}),...(g.co?{co:hr(g.co,'11:00')}:{})})).filter(g=>g.p);
  times(F,city,log);const hb={};if(x.b&&typeof x.b==='object')for(const[k,q]of Object.entries(x.b).slice(0,40))if(ok(k)&&Array.isArray(q)&&/^20\d\d-\d\d-\d\d$/.test(q[0])&&q[1]>0&&q[1]<29&&days.some(d=>d.lock?.includes(k)))hb[k]=[q[0],+q[1]];
  legs.push({city,f:F,days,ver:{},log,hb})}
 if(!legs.length)throw 0;return{id:newId(),nom:str(o.n,60)||VILLES[legs[0].city].n,legs,done:[...new Set(legs.flatMap(l=>Object.keys(l.hb).map(k=>'b-'+k)))],gens:['Moi'],exp:{},notes:{},photos:[],maj:Date.now()}}
