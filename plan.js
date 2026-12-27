// Carte interactive : MapLibre GL, avec les tuiles vectorielles OpenStreetMap rangées dans tuiles/.
// Si le navigateur ne sait pas l’afficher, on retombe sur la carte dessinée de carte.js.
const ML_V='5.24.2',ML_U=`https://cdn.jsdelivr.net/npm/maplibre-gl@${ML_V}/dist/maplibre-gl`;
const BLOCS={};
const bloc=n=>BLOCS[n]??=fetch(`tuiles/${n}.json`).then(r=>{if(!r.ok)throw Error('tuile '+n);return r.json()}).catch(e=>{delete BLOCS[n];throw e});
async function tuile(id,z,x,y){const b=await bloc(id);let t=b.t;
 const l={11:'c',12:'d',13:'a',14:'b'}[z],n=l&&[1,2,4,5,6].map(s=>`${l}${x>>s}-${y>>s}`).find(q=>q in b.m);if(n)t=await bloc(id+'-g'+b.m[n])
 let s=t[`${z}/${x}/${y}`];const k=b.i?.[`${z}/${x}/${y}`];if(!s&&k!==undefined)s=(await bloc(id+'-p'+k))[`${z}/${x}/${y}`];if(!s)throw Error('hors zone');
 return new Response(new Blob([octets(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
let mlP=null;
const chargeML=()=>mlP??=new Promise((ok,ko)=>{if(typeof DecompressionStream==='undefined'||!document.createElement('canvas').getContext('webgl2'))return ko(Error('webgl'));
 const c=document.createElement('link');c.rel='stylesheet';c.href=ML_U+'.css';document.head.prepend(c);const s=document.createElement('script');s.src=ML_U+'.js';s.onload=()=>ok(window.maplibregl);s.onerror=()=>ko(Error('réseau'));document.head.append(s)})
 .then(async g=>{g.addProtocol('vt',async r=>{const[id,z,x,y]=r.url.slice(5).split('/');return{data:await tuile(id,+z,+x,+y)}});await Promise.race([document.fonts.load('600 16px "Schibsted Grotesk"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});return g});
const sombre=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
const TEINTES={clair:{sol:'#f5f4f1',bati:'#e9e6e0',bord:'#dbd7cf',parc:'#cde6c2',bois:'#bfdcb3',sable:'#f3e9cc',glace:'#e8f1f5',eau:'#a6d2e8',rue:'#ffffff',gaine:'#dcd8d0',axe:'#fbe2a0',axeg:'#e8c46f',rail:'#c4c0b8',txt:'#565d62',txt2:'#3b4146',eaut:'#3f7c98',vertt:'#4c7d43',metro:'#2467b3',halo:'#ffffff',rouge:'#e8480a',encre:'#15182d',papier:'#ffffff'},
 nuit:{sol:'#1e2124',bati:'#282c30',bord:'#33383d',parc:'#22362a',bois:'#1e3025',sable:'#34312a',glace:'#33404a',eau:'#16303f',rue:'#3b4147',gaine:'#1a1d1f',axe:'#5d533a',axeg:'#2a2619',rail:'#454b50',txt:'#a4acb2',txt2:'#d5dadd',eaut:'#6fa9c4',vertt:'#83b079',metro:'#7fb2ec',halo:'#1a1d1f',rouge:'#ff8a4d',encre:'#f2f2f0',papier:'#1a1d1f'}};
const ZMIN={islande:5,marrakech:8};
// Une excursion ou une ville étendue : on laisse la carte reculer davantage
const zmin=(id,centre,pts)=>Math.min(ZMIN[id]||9.5,pts.some(p=>km(p.p,centre)>22)?id?.startsWith('w-')?8:7:9.5);
const VIDE={type:'FeatureCollection',features:[]};
function styleCarte(id,nuit){const c=TEINTES[nuit?'nuit':'clair'],z=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a],est=(...k)=>['match',['get','c'],k,true,false],F=['Schibsted Grotesk','system-ui','sans-serif'],L=[{id:'sol',type:'background',paint:{'background-color':c.sol}}],S={route:{type:'geojson',data:VIDE}},v=(o,l,type,r)=>L.push({id:o,type,source:'v','source-layer':l,...r}),tunnel=['==',['get','b'],1];
 if(id){S.v={type:'vector',tiles:[`vt://${id}/{z}/{x}/{y}`],minzoom:id==='islande'?5:id.startsWith('w-')?8:7,maxzoom:id.startsWith('w-')?13:14,attribution:'<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>'};
  v('vert','landcover','fill',{filter:est('grass','wood','sand','ice'),paint:{'fill-color':['match',['get','c'],'wood',c.bois,'sand',c.sable,'ice',c.glace,c.parc]}});
  v('sols','landuse','fill',{paint:{'fill-color':['match',['get','c'],['cemetery','zoo','pitch'],c.parc,c.bati],'fill-opacity':.7}});
  v('eau','water','fill',{paint:{'fill-color':c.eau}});
  v('riv','waterway','line',{paint:{'line-color':c.eau,'line-width':z(9,.6,14,2.5,17,8)}});
  v('piste','aeroway','line',{filter:est('runway','taxiway'),paint:{'line-color':c.bord,'line-width':['match',['get','c'],'runway',5,1.5]}});
  v('bati','building','fill',{minzoom:14,paint:{'fill-color':c.bati,'fill-outline-color':c.bord,'fill-opacity':['interpolate',['linear'],['zoom'],14,0,14.6,1]}});
  v('tunnel','transportation','line',{minzoom:13,filter:['all',tunnel,est('motorway','trunk','primary','secondary')],paint:{'line-color':c.bord,'line-width':z(13,1.5,17,9),'line-dasharray':[2,1.5]}});
  v('rail','transportation','line',{minzoom:11,filter:['all',['!',tunnel],est('rail','transit')],paint:{'line-color':c.rail,'line-width':z(11,.6,17,2.4)}});
  v('sentier','transportation','line',{minzoom:14,filter:['all',['!',tunnel],['==',['geometry-type'],'LineString'],est('path')],paint:{'line-color':nuit?c.rue:c.gaine,'line-width':z(14,.7,18,3),'line-dasharray':[2,1.4]}});
  const R=[['service',['service','track'],14,[14,.6,17,5]],['petite',['minor','busway','bus_guideway'],12.5,[12.5,.5,14,2,17,11,19,30]],['tert',['tertiary'],11,[11,.6,14,3.6,17,14,19,36]],['sec',['secondary'],9,[9,.6,12,1.6,14,4.8,17,17,19,42]],['prim',['primary'],7,[7,.6,11,1.6,14,6,17,19,19,46]],['auto',['motorway','trunk'],5,[5,.7,11,2.4,14,7,17,21,19,50]]],plus=w=>w.map((x,i)=>i%2?x+Math.min(2,.5+x*.18):x);
  for(const[n,k,mz,w]of R)if(n!=='service')v('g-'+n,'transportation','line',{minzoom:mz,filter:['all',['!',tunnel],['==',['geometry-type'],'LineString'],est(...k)],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':n==='auto'||n==='prim'?c.axeg:c.gaine,'line-width':z(...plus(w))}});
  for(const[n,k,mz,w]of R)v('r-'+n,'transportation','line',{minzoom:mz,filter:['all',['!',tunnel],['==',['geometry-type'],'LineString'],est(...k)],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':n==='auto'||n==='prim'?c.axe:c.rue,'line-width':z(...w)}});
  L.push({id:'bati3',type:'fill-extrusion',source:'v','source-layer':'building',minzoom:14,layout:{visibility:'none'},paint:{'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','h'],5],0,nuit?'#2c3136':'#ece9e3',60,nuit?'#3b4249':'#dcd6cb',220,nuit?'#4b545c':'#c9c2b5'],'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,15,['coalesce',['get','h'],5]],'fill-extrusion-base':['interpolate',['linear'],['zoom'],14,0,15,['coalesce',['get','m'],0]],'fill-extrusion-opacity':.86}})}
 // Le parcours : trait plein pour les transports, pointillés pour la marche
 const p=(o,f,paint)=>L.push({id:o,type:'line',source:'route',filter:f,layout:{'line-cap':'round','line-join':'round'},paint});
 p('t-ombre',['!=',['get','m'],'lit'],{'line-color':c.papier,'line-width':9,'line-opacity':.95});
 p('t-lit',['==',['get','m'],'lit'],{'line-color':c.encre,'line-width':3,'line-dasharray':[.1,2.2]});
 p('t-pied',['==',['get','m'],'pied'],{'line-color':c.rouge,'line-width':5,'line-dasharray':[.1,1.7]});
 p('t-bus',['==',['get','m'],'bus'],{'line-color':c.rouge,'line-width':4.5});
 if(id){const T=(o,l,r,paint)=>L.push({id:o,type:'symbol',source:'v','source-layer':l,...r,layout:{'text-font':F,'text-padding':4,...r.layout},paint:{'text-color':c.txt,'text-halo-color':c.halo,'text-halo-width':1.6,...paint}}),nom=['get','n'];
  T('n-rue','transportation_name',{minzoom:13.6,filter:['!',est('path','service','rail')],layout:{'text-field':nom,'symbol-placement':'line','text-size':['interpolate',['linear'],['zoom'],13.6,11,17,14],'symbol-spacing':320}});
  for(const[o,g,pl]of[['n-eau','Point','point'],['n-fleuve','LineString','line']])T(o,'water_name',{filter:['==',['geometry-type'],g],layout:{'text-field':nom,'text-size':13,'text-max-width':7,'symbol-placement':pl}},{'text-color':c.eaut,'text-halo-color':g==='Point'?c.halo:c.eau,'text-halo-width':1});
  L.push({id:'pt-metro',type:'circle',source:'v','source-layer':'poi',minzoom:13,filter:est('metro','gare'),paint:{'circle-radius':z(13,2.6,17,5.5),'circle-color':c.metro,'circle-stroke-color':c.halo,'circle-stroke-width':1.5}});
  T('n-metro','poi',{minzoom:13.7,filter:est('metro','gare'),layout:{'text-field':nom,'text-size':12,'text-anchor':'top','text-offset':[0,.55],'text-max-width':8,'text-optional':true}},{'text-color':c.metro});
  T('n-parc','poi',{minzoom:13,filter:est('parc'),layout:{'text-field':nom,'text-size':12,'text-max-width':7,'symbol-sort-key':['get','r']}},{'text-color':c.vertt});
  T('n-lieu','poi',{minzoom:15,filter:est('lieu'),layout:{'text-field':nom,'text-size':12,'text-max-width':8,'symbol-sort-key':['get','r']}});
  T('n-quart','place',{minzoom:11.5,maxzoom:16,filter:est('suburb','quarter','neighbourhood'),layout:{'text-field':nom,'text-size':['interpolate',['linear'],['zoom'],11.5,11.5,15,15],'text-max-width':7,'symbol-sort-key':['get','r']}},{'text-color':c.txt2});
  T('n-ville','place',{maxzoom:14,filter:est('city','town','village','island'),layout:{'text-field':nom,'text-size':['match',['get','c'],'city',18,'town',14,12.5],'text-max-width':7,'symbol-sort-key':['get','r']}},{'text-color':c.txt2})}
 return{version:8,light:{anchor:'viewport',color:'#ffffff',intensity:nuit?.25:.16},sources:S,layers:L}}
// Un arc léger entre deux points, plus lisible qu’une ligne droite
const arc=(a,b,n=22)=>{const dx=b[1]-a[1],k=Math.cos(a[0]*Math.PI/180),dy=(b[0]-a[0])/k,f=.13,cx=(a[1]+b[1])/2-dy*f,cy=(a[0]+b[0])/2+dx*f*k;return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[1]+2*u*t*cx+t*t*b[1],u*u*a[0]+2*u*t*cy+t*t*b[0]]})};
const LIT_S='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20"/></svg>';
class Plan{
 constructor(el,o={}){this.el=el;this.o=o;this.mk=[];this.pk=[];this.vol=0;const th=()=>{if(this.map&&this.args){this.nuit=!this.o.clair&&sombre();this.map.setStyle(styleCarte(this.id,this.nuit),{diff:false});this.map.once('style.load',()=>{this.trace(1);this.relief()})}};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',th);new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
 // pts : {p,n,id,ph,m,t} (m : façon d’y venir, 'pied' ou 'bus'). hos : où on dort, au départ puis au retour.
 async set(id,centre,pts,hos,o={}){const jeton=this.jeton=Symbol();this.args=[id,centre,pts,hos,o];
  if(!this.repli)try{const g=await chargeML();if(this.jeton!==jeton)return;await this.pose(g,id,centre,pts,(hos||[]).filter(Boolean),o);return}catch(e){console.warn('Carte simple :',e?.message);if(this.map){this.map.remove();this.map=null}this.mk=[];this.pk=[];this.el.replaceChildren();this.el.append(document.createElement('canvas'))}
  if(this.jeton!==jeton)return;this.repli??=Object.assign(new Carte(this.el.querySelector('canvas'),this.o),{pick:this.pick_});this.repli.set(id,centre,pts,hos,o)}
 async pose(g,id,centre,pts,hos,o){this.g=g;const neuf=!this.map,autre=this.id!==id;this.id=id;this.nuit=!this.o.clair&&sombre();this.arr();
  if(neuf){this.map=new g.Map({container:this.el,style:styleCarte(id,this.nuit),center:[centre[1],centre[0]],zoom:12,minZoom:zmin(id,centre,pts),maxZoom:id?.startsWith('w-')?17:18.4,attributionControl:false,interactive:this.o.fixe!==1,cooperativeGestures:!this.o.full&&this.o.fixe!==1,pitchWithRotate:!!this.o.full,dragRotate:!!this.o.full,fadeDuration:calm()?0:200,locale:{'CooperativeGesturesHandler.WindowsHelpText':'Ctrl + molette pour zoomer sur la carte','CooperativeGesturesHandler.MacHelpText':'⌘ + défilement pour zoomer sur la carte','CooperativeGesturesHandler.MobileHelpText':'Deux doigts pour déplacer la carte','AttributionControl.ToggleAttribution':'Sources de la carte','Map.Title':'Carte'}});
   if(!this.o.fixe)this.map.addControl(new g.AttributionControl({compact:true}),'bottom-right');if(!this.o.full)this.map.touchZoomRotate.disableRotation();this.map.on('error',e=>{if(!e.sourceId)console.warn('Carte :',e.error?.message)});this.map.on('zoom',()=>this.ecarte());this.map.on('click',e=>{if(this.pick_){const f=this.pick_;this.pick=null;f([e.lngLat.lat,e.lngLat.lng])}});
   await new Promise(r=>{this.map.once('style.load',r);setTimeout(r,4000)});this.el.querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show')}
  else if(autre){this.map.setMaxBounds(null);this.map.setMinZoom(zmin(id,centre,pts));this.map.setMaxZoom(id?.startsWith('w-')?17:18.4);this.map.setStyle(styleCarte(id,this.nuit),{diff:false});await new Promise(r=>{this.map.once('style.load',r);setTimeout(r,4000)})}
  if(this.args[2]!==pts)return;if(!neuf&&!autre)this.map.setMinZoom(zmin(id,centre,pts));if(this.o.pose===undefined)this.pick=this.pick_;this.relief();// On ne sort pas de la zone couverte, sauf pour suivre une excursion.
  if(id&&neuf||autre)this.bb=null;const borne=()=>{if(!this.map||!this.bb||this.id!==id)return;const[a,c,d,e]=this.bb,mx=(e-d)*.55,my=(c-a)*.55,B=[[d-mx,a-my],[e+mx,c+my]];for(const{p}of[...this.args[2],...(this.args[4]?.phares||[])]){const loin=km(p,centre)>22?.45:0;B[0][0]=Math.min(B[0][0],p[1]-loin);B[0][1]=Math.min(B[0][1],p[0]-loin);B[1][0]=Math.max(B[1][0],p[1]+loin);B[1][1]=Math.max(B[1][1],p[0]+loin)}this.map.setMaxBounds(B)};
  if(this.bb)borne();else if(id)bloc(id).then(b=>{if(this.id===id&&b.bb){this.bb=b.bb;borne();if(pts.some(p=>km(p.p,centre)>22)&&this.args[2]===pts)this.cadre(0)}}).catch(()=>{});
  // Tracé
  const S=[],lien=(a,b,m)=>a&&b&&km(a,b)>.02&&S.push({m,l:arc(a,b)});if(o.star)pts.forEach(p=>lien(hos[0],p.p,'bus'));else if(!o.libre)pts.forEach((p,i)=>i&&lien(pts[i-1].p,p.p,p.m||(km(pts[i-1].p,p.p)<1.6?'pied':'bus')));this.seg=S;this.star=o.star;
  this.lits=!o.star&&!o.libre&&pts.length?[[hos[0],pts[0].p],[pts.at(-1).p,hos.at(-1)]].filter(([a,b])=>a&&b&&km(a,b)>.02).map(([a,b])=>arc(a,b)):[];
  // Repères
  const vieux=new Map([...this.mk,...this.pk].map(m=>[m.cle,m]));this.mk=[];this.pk=[];const garde=new Set(),ajoute=(cle,p,cl,html,x,ou=this.mk)=>{let m=vieux.get(cle);if(m)garde.add(cle);else{const e=document.createElement(x?.id&&!this.o.fixe?'button':'div');e.className='pin '+cl;if(e.type)e.type='button';e.innerHTML='<span>'+html+'</span>';m={cle,el:e,m:new g.Marker({element:e}).setLngLat([p[1],p[0]]).addTo(this.map)};if(x?.id){e.dataset.pid=x.id;if(e.type){e.setAttribute('aria-label',x.nom||'Étape');e.onclick=ev=>{ev.stopPropagation();(ou===this.pk&&this.o.onPhare||this.o.onPoint)?.(x.id)}}e.onpointerenter=()=>{this.survol(x.id);this.o.onHover?.(x.id)};e.onpointerleave=()=>{this.survol(null);this.o.onHover?.(null)}}}m.p=p;m.ecart=[0,0];ou.push(m);return m};
  const lits=[...new Map(hos.map(p=>[p.join(),p])).values()];lits.forEach(p=>ajoute('l'+p,p,'lit',LIT_S));
  pts.forEach((p,i)=>{if(p.lit){p.mk=null;return}const src=p.ph&&typeof PH!=='undefined'&&PH[p.ph]?mini(p.ph):'';if(p.la){p.mk=ajoute('la-'+p.id,p.p,'la',src?`<img src="${src}" alt="" style="object-position:${PH[p.ph].pos||'50% 50%'}">`:'',p);return}p.mk=ajoute(`${p.n||'r'}-${p.id||p.p}`,p.p,p.n?src?'photo':'num':'pt',p.n?(src?`<img src="${src}" alt="" style="object-position:${PH[p.ph].pos||'50% 50%'}">`:'')+`<b>${p.n}</b>`:'',p)});
  // Les grands lieux de la ville, en photo : on montre ceux qui tiennent sans se marcher dessus, les plus connus d’abord
  const pris=new Set(pts.map(p=>p.id));for(const p of o.phares||[])if(!pris.has(p.id))ajoute(`ph-${p.id}-${p.j||''}${p.sel||''}`,p.p,p.sel?'phare sel':'phare',`<i></i><img src="${mini(p.id)}" alt=""><b>${p.nom}${p.j?`<small>${p.j}</small>`:''}</b>`,{id:p.id,nom:p.nom+(p.j?', prévu '+p.j:'')},this.pk);
  for(const[k,m]of vieux)if(!garde.has(k))m.m.remove();
  // Cadrage
  this.args[4]=o;if(!o.garde||neuf||autre)this.cadre(!neuf&&!autre&&!calm()?o.dur||750:0);this.ecarte();if(this.moiP)this.moi(this.moiP);
  if(o.anim&&!calm()){this.mk.forEach(m=>m.el.classList.toggle('att',m.el.classList.contains('lit')?false:!garde.has(m.cle)));const n=this.vol,t0=performance.now()+(neuf||autre?250:420),D=o.trace||Math.min(1900,600+pts.length*190);let av=0;const pas=t=>{if(n!==this.vol||!this.map)return;const u=Math.max(0,Math.min(1,(t-t0)/D)),e=u<.5?2*u*u:1-(-2*u+2)**2/2;if(t-av>28||u===1){av=t;this.trace(e)}if(u<1)requestAnimationFrame(pas)};this.trace(0);requestAnimationFrame(pas)}
  else{this.mk.forEach(m=>m.el.classList.remove('att'));this.trace(1)}}
 arr(){this.vol++}
 // Prête à être regardée : fond chargé, ou carte simple
 async pret(){while(!this.map&&!this.repli)await new Promise(r=>setTimeout(r,60));if(this.map&&!this.map.loaded())await new Promise(r=>this.map.once('idle',r))}
 cadre(duration){const[id,centre,pts,hos,o]=this.args,B=new this.g.LngLatBounds(),V=this.large&&o?.phares||[];this.map.setMinZoom(zmin(id,centre,[...pts,...V]));const mi=V.length?[0,1].map(k=>V.map(p=>p.p[k]).sort((a,b)=>a-b)[V.length>>1]):0,E=V.slice(0,16).sort((a,b)=>km(a.p,mi)-km(b.p,mi));const l=[...(V.length?E.slice(0,Math.ceil(E.length*(km(E.at(E.length>>1).p,mi)>12?1:.6))):pts).map(p=>p.p),...(hos||[]).filter(Boolean)];if(!l.length)l.push(centre);l.forEach(p=>B.extend([p[1],p[0]]));const w=this.el.clientWidth,hh=this.el.clientHeight,b=o?.marge||{top:Math.min(70,hh*.18),bottom:Math.min(56,hh*.14),left:Math.min(56,w*.13),right:Math.min(64,w*.15)};this.map.resize();this.map.fitBounds(B,{padding:b,maxZoom:o?.zmax||(this.o.full?15.6:15.2),duration,essential:false,...(this.trois?{pitch:55,bearing:-18}:{pitch:0,bearing:0})})}
 // Écarte les repères qui se chevauchent
 ecarte(){if(this.eR||!this.map)return;this.eR=requestAnimationFrame(()=>{this.eR=0;if(!this.map)return;const P=this.mk.map(m=>{const q=this.map.project([m.p[1],m.p[0]]);return{m,x:q.x,y:q.y,a:q.x,b:q.y,r:m.el.classList.contains('photo')?24:m.el.classList.contains('num')?17:m.el.classList.contains('pt')||m.el.classList.contains('la')?0:15}});for(let n=0;n<24;n++)for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const u=P[i],v=P[j],mn=(u.r+v.r)*.94;if(!u.r||!v.r)continue;let dx=u.x-v.x,dy=u.y-v.y,l=Math.hypot(dx,dy);if(l<mn){if(l<.1){dx=1;dy=.5;l=1.12}const s=(mn-l)/2/l;u.x+=dx*s;u.y+=dy*s;v.x-=dx*s;v.y-=dy*s}}
  for(const p of P)p.m.m.setOffset([Math.round(p.x-p.a),Math.round(p.y-p.b)]);this.tri(P)})}
 // Grands lieux : d’abord les photos, par ordre d’importance, puis les noms là où il reste de la place
 // Quand la place est prise, la photo se décale et un trait la relie à son vrai emplacement.
 tri(P){if(!this.pk.length)return;const petit=this.el.clientWidth<600,[nb,anneaux]=petit?[this.large?14:10,[42,56,72]]:this.o.full?[18,[42,56,72,90]]:[9,[42,56,72]],R=P.flatMap(p=>p.m.el.classList.contains('la')?[[p.x-46,p.y-100,p.x+46,p.y+6]]:p.r?[[p.x-p.r,p.y-p.r-6,p.x+p.r+6,p.y+p.r]]:[]),vide=a=>!R.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]),
   photo=(x,y)=>[x-25,y-25,x+25,y+25],nom=(m,x,y)=>{const b=m.nom??=m.el.querySelector('b'),w=(m.lw??=b.offsetWidth)/2+3,h=m.lh??=b.offsetHeight;return[x-w,y+25.5,x+w,y+26+h]},tour=anneaux.flatMap(r=>Array.from({length:12},(_,k)=>{const a=-Math.PI/2+(k%2?-1:1)*Math.ceil(k/2)*Math.PI/6;return[Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r)]})),suite=[];
  this.pk.forEach((m,n)=>{const q=this.map.project([m.p[1],m.p[0]]),ou=[[0,0],...(n<nb?[...(m.d?[m.d]:[]),...tour]:[])],va=d=>vide(photo(q.x+d[0],q.y+d[1])),
    // Les plus connus gardent leur nom : on leur cherche d’abord une place où il tient aussi
    d=n<7&&ou.find(d=>va(d)&&vide(nom(m,q.x+d[0],q.y+d[1])))||ou.find(va);m.el.classList.toggle('vu',!!d);m.el.classList.remove('nomme');m.d=d||null;if(!d)return;
   const x=q.x+d[0],y=q.y+d[1],a=nom(m,x,y);R.push(photo(x,y));if(n<7&&vide(a)){R.push(a);m.el.classList.add('nomme')}else suite.push([m,a]);
   m.m.setOffset(d);const i=m.trait??=m.el.querySelector('i');i.style.width=Math.hypot(...d)+'px';i.style.rotate=Math.atan2(-d[1],-d[0])+'rad';i.hidden=!d[0]&&!d[1]});
  for(const[m,a]of suite)if(vide(a)){R.push(a);m.el.classList.add('nomme')}}
 // Toute la ville, ou seulement la journée
 ville(on){this.large=on;if(this.map)this.cadre(calm()?0:900)}
 trace(e){const S=this.seg||[],F=[],tot=S.length||1,f=(l,m)=>F.push({type:'Feature',properties:{m},geometry:{type:'LineString',coordinates:l}});S.forEach((s,i)=>{const u=this.star?Math.min(1,Math.max(0,e*(1+tot*.12)-i*.12)):Math.min(1,Math.max(0,e*tot-i));if(!u)return;if(u===1)return f(s.l,s.m);const k=u*(s.l.length-1),a=Math.floor(k),q=s.l[a],r=s.l[a+1]||q;f([...s.l.slice(0,a+1),[q[0]+(r[0]-q[0])*(k-a),q[1]+(r[1]-q[1])*(k-a)]],s.m)});if(e===1)(this.lits||[]).forEach(l=>f(l,'lit'));
  this.map?.getSource('route')?.setData({type:'FeatureCollection',features:F});const pts=this.args?.[2]||[];pts.forEach((p,i)=>{if(p.mk?.el.classList.contains('att')&&(e===1||(pts.length<2?e>.1:e>=(i-.08)/(pts.length-1))))p.mk.el.classList.remove('att')})}
 relief(){if(!this.map?.getLayer('bati3'))return;this.map.setLayoutProperty('bati3','visibility',this.trois?'visible':'none');this.map.setPaintProperty('bati','fill-opacity',this.trois?.35:['interpolate',['linear'],['zoom'],14,0,14.6,1])}
 enRelief(on){this.trois=on;if(!this.map)return;this.relief();if(!on)return this.cadre(calm()?0:900);const p=this.args?.[2]?.find(p=>p.n)?.p;this.map.easeTo({pitch:55,bearing:-18,...(this.map.getZoom()<14.6&&this.id!=='islande'?{zoom:15.2,...(p?{center:[p[1],p[0]]}:{})}:{}),duration:calm()?0:1400})}
 zoom(f){if(this.map)this.map.easeTo({zoom:this.map.getZoom()+Math.log2(f)*1.4,duration:calm()?0:320});else this.repli?.zoom(f)}
 // Le point « où je suis ». vers : la prochaine étape, à garder dans le cadre avec lui.
 moi(p,vers){this.moiP=p;if(!this.map)return this.repli?.moi(p);if(!p){this.mm?.remove();this.mm=null;return}
  if(!this.mm){const e=document.createElement('div');e.className='pin moi_';e.setAttribute('role','img');e.setAttribute('aria-label','Tu es ici');e.innerHTML='<span></span>';this.mm=new this.g.Marker({element:e}).setLngLat([p[1],p[0]]).addTo(this.map)}else this.mm.setLngLat([p[1],p[0]]);
  if(vers){const B=new this.g.LngLatBounds();[p,vers].forEach(q=>B.extend([q[1],q[0]]));const w=this.el.clientWidth,k=this.el.clientHeight;this.map.fitBounds(B,{padding:{top:Math.min(90,k*.2),bottom:Math.min(130,k*.28),left:Math.min(64,w*.16),right:Math.min(72,w*.18)},maxZoom:16,duration:calm()?0:900})}}
 survol(id){if(!this.map)return this.repli?.survol(id);[...this.mk,...this.pk].forEach(m=>m.el.classList.toggle('vise',!!id&&m.el.dataset.pid===id))}
 set pick(f){this.pick_=f;if(this.repli)this.repli.pick=f;if(this.map)this.map.getCanvas().style.cursor=f?'crosshair':''}
 get pick(){return this.pick_}
}
