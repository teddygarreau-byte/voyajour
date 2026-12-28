// La création peut s'arrêter en route : on revient en arrière sans rien perdre, et une page rechargée reprend au même endroit.
const PAS_=['dormir','horaires','facon','envies'],CB='viree-brouillon';
const litB=()=>{try{const b=JSON.parse(localStorage.getItem(CB));if(b?.v!==1)return null;if(b.w?.[1]<today()||diffD(b.t,today())>21){oublieB();return null}return b}catch{return null}};
const oublieB=()=>{try{localStorage.removeItem(CB)}catch{}};
// Ce qu'on a commencé à répondre. Les villes écrites à la demande ne sont pas gardées : leur guide n'existe pas encore.
function garde(pas){try{const p=PD?.id&&!PD.leg?PD:null,w=[$('where').value.trim(),$('when').value,+$('long').value,$('with').value];if(PD&&!p||!p&&!w[0])return;const av=p?null:litB()?.p;
 localStorage.setItem(CB,JSON.stringify({v:1,t:today(),w,c:calH.choisi?1:0,...(av?{p:av}:{}),...(p?{p:{id:p.id,a:p.name,f:p.f,log:p.log,votes:p.votes||{},di,fin:!$('rf').hidden,pas:pas||(PAS_.includes(view)?view:'dormir')}}:{})}))}catch{}}
// Au chargement, la recherche retrouve ce qui y était écrit
function remetW(){const b=litB(),w=b?.w;if(!w||!w[0]||!QUI[w[3]])return;$('where').value=w[0];$('when').value=w[1];$('long').value=w[2];$('with').value=w[3];const r=document.querySelector(`#popqui input[value="${w[3]}"]`);if(r)r.checked=true;calH.pose(w[1],w[2]);calH.choisi=!!b.c;majBarre()}
// On rouvre la création là où elle en était. Rend false s'il n'y a rien à reprendre.
async function repriseB(){const b=litB(),p=b?.p;if(!p)return false;try{const id=p.id,w=match(b.w[0])===id&&QUI[b.w[3]]?{start:b.w[1],n:b.w[2],who:b.w[3]}:{};await loadVille(id);PD={id,name:VILLES[id].n,f:times({...defF(),flou:0,...p.f,...w},id,p.log),log:p.log,votes:p.votes||{}};deck();di=Math.min(+p.di||0,DK.length);if(p.fin)rythme(1);else cards();return PD.f.start>=today()}catch{PD=null;return false}}
// On change une date ou un voyageur sans changer de ville : le logement, les horaires et les envies déjà donnés restent
function reprendChoix(p,av){if(!av||!p.id||av.id!==p.id||av.leg)return false;const g=av.f;p.log=av.log;p.votes=av.votes;for(const k of['pace','bud','acc'])p.f[k]=g[k];if(!g.flou){for(const k of['arrM','arrT','depM','depT','aA','aD','sac','ci'])p.f[k]=g[k];delete p.f.flou}p.f=times(p.f,p.id,p.log);return true}
let ROUV=0,avR=0;
function retourPas(){const p=PD;if(!p)return location.hash='accueil';
 if(view==='envies'){if(anim)return;if(!$('rf').hidden){di=Math.min(avR,DK.length-1);titresE();cards();garde();return entre([$('stack')],{dx:-34,pas:0,duration:300})}if(di>0){di--;cards();garde();return entre([$('stack')],{dx:-34,pas:0,duration:300})}return location.hash=p.id?'facon':'horaires'}
 if(view==='facon')return location.hash='horaires';
 if(view==='horaires'&&p.f.n>1)return location.hash='dormir';
 ROUV=1;location.hash='accueil'}
// Première étape : on retrouve la recherche telle qu'on l'a laissée
const rouvreB=()=>{ROUV=0;setTimeout(()=>{if(view&&view!=='accueil')return;if(tel())Assist.ouvre(3);else{$('gobox').scrollIntoView({block:'center',behavior:'instant'});$('bdat').focus({preventScroll:true})}},80)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-retour],[data-oublie],[data-finir]');if(!b)return;if('retour'in b.dataset)return retourPas();if('oublie'in b.dataset){oublieB();PD=null;return repriseAccueil()}location.hash=litB()?.p?.pas||'dormir'});
