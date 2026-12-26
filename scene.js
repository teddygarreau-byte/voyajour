// La journée en images : chaque visite est une grande photo, le ciel prend la lumière de l'heure et l'astre traverse la scène.
// Au doigt, c'est la photo devant soi qui donne l'heure ; à la souris, celle qu'on survole.
const lueur=(t,{up,down})=>{const x=t+24<=down+.5?t+24:t;return x<up-.5||x>down+.5?'nuit':x<up+1.25?'aube':x>down-1.75?'dore':x<(up+down)/2-1?'matin':'midi'};
// De 0 (à l'horizon) à 1 (au plus haut), pour le soleil le jour et la lune la nuit
const hauteur=(t,{up,down})=>{const nuit=t<up-.5||t>down+.5,a=nuit?((t-down+24)%24)/(24-down+up):(t-up)/(down-up);return Math.sin(Math.PI*Math.min(1,Math.max(0,a)))};
const Scene={S:null,L:[],k:-1,
 // r : la journée calculée ; dep, fin : départ du matin et retour du soir, s'il y en a
 cartes(r,{pas_,dep,fin}){const X=[];let mv=null,n=0;
  for(const o of r.out){if(o.tr){mv=o.tr;continue}if(o.late)continue;
   if(o.p){X.push({c:'fv',t:o.t,p:o.p,mv,n:++n,x:pas_(o.t,o.p.d)});mv=null}
   else if(o.free&&!o.fin){X.push({c:'fr',t:o.t,d:o.free,lit:o.lit===0&&o.lib==='soir',mv});mv=null}
   else if(o.home)mv=o.home.m?o.home:null}
  if(!X.length)return'';
  const lien=m=>m&&m.m?h`<span class="mv_">${icMv(m.h)}${m.m<60?Math.round(m.m)+' min':dur(m.m/60)}</span>`:'',
   bord=(b,m)=>b?h`<div class="fl_" data-t="${b.t}"><span class="fi">${ic(b.i)}</span>${lien(m)}<span class="lg_"><b>${fmt(b.t)}</b><span>${b.a}</span>${b.n?h`<small>${b.n}</small>`:''}</span></div>`:'';
  return h`${bord(dep)}${X.map(x=>x.c==='fv'?h`<button type="button" class="fv ${x.x}" data-saut="${x.p.id}" data-t="${x.t}" aria-label="${fmt(x.t)}, ${x.p.n}, ${dur(x.p.d)}. Voir le détail"><span class="fi">${ph(x.p.id)?img(x.p.id,{lazy:x.n>3}):h`<em>${x.p.n}</em>`}<i>${x.n}</i></span>${lien(x.mv)}<span class="lg_"><b>${fmt(x.t)}</b><span>${x.p.n}</span><small>${dur(x.p.d)}</small></span></button>`:h`<div class="fr" data-t="${x.t}"><span class="fi">${x.lit?ic('lit'):''}<b>${dur(Math.round(x.d*12)/12)}</b><span>de temps libre</span></span>${lien(x.mv)}<span class="lg_"><b>${fmt(x.t)}</b></span></div>`)}${bord(fin,mv)}`},
 monte(S,vedette,sud){this.S=S;const F=$('frise'),A=$('cad');this.L=[...F.children];if(!A.firstChild||A.dataset.sud!==String(sud)){A.dataset.sud=sud;put(A,astre(sud))}
  this.bornes=[+this.L[0]?.dataset.t||0,+this.L.at(-1)?.dataset.t||1];this.repos=Math.max(0,this.L.findIndex(e=>e.dataset.saut===vedette));this.k=-1;this.mesure()},
 mesure(){const F=$('frise');if(!F.offsetParent||!this.L.length)return;this.defile=F.scrollWidth>F.clientWidth+8;$('scene').classList.toggle('defile',this.defile);const m=F.scrollWidth-F.clientWidth;$('fprev').disabled=F.scrollLeft<6;$('fnext').disabled=F.scrollLeft>m-6;
  this.va(this.defile?this.devant():this.repos)},
 devant(){const F=$('frise'),m=F.scrollWidth-F.clientWidth,p=m>0?F.scrollLeft/m:0,x=F.getBoundingClientRect().left+p*F.clientWidth,V=this.L.map((e,i)=>({i,b:e.getBoundingClientRect(),v:e.matches('.fv')})),q=V.findIndex(v=>v.b.right>=x);if(p<.02)return V.find(v=>v.v)?.i??0;return q<0?V.length-1:q},
 va(k){if(k===this.k||!this.L[k])return;this.k=k;const e=this.L[k],t=+e.dataset.t,m=lueur(t%24,this.S),s=$('scene'),A=$('cad'),[a,b]=this.bornes;s.style.setProperty('--sol',`var(--${m})`);s.classList.toggle('nuit',m==='nuit');$('days').style.setProperty('--teinte',`var(--${m})`);$('days').classList.toggle('nuit',m==='nuit');this.L.forEach((x,i)=>x.classList.toggle('la',i===k));
  A.style.setProperty('--x',Math.min(1,Math.max(0,(t-a)/(b-a||1))).toFixed(3));A.style.setProperty('--y',(1-hauteur(t%24,this.S)).toFixed(3));regle(A,{t:t%24,k:m})}};
{const F=$('frise');let im=0;F.addEventListener('scroll',()=>{cancelAnimationFrame(im);im=requestAnimationFrame(()=>Scene.mesure())},{passive:true});
 const vise=e=>{if(e.pointerType==='touch')return;const i=Scene.L.indexOf(e.target.closest('#frise>*'));if(i>=0)Scene.va(i)};F.addEventListener('pointerover',vise);F.addEventListener('focusin',vise);F.addEventListener('pointerleave',()=>Scene.mesure());
 addEventListener('resize',()=>Scene.mesure());for(const[b,s]of[['fprev',-1],['fnext',1]])$(b).onclick=()=>F.scrollBy({left:s*F.clientWidth*.7,behavior:calm()?'instant':'smooth'})}
// Le bouton Carte flottant laisse la place aux grandes photos : il arrive dès que la légende de la journée est passée
new IntersectionObserver(([e])=>document.body.classList.toggle('surscene',e.isIntersecting&&e.boundingClientRect.top>-120),{threshold:[0,.2,.4,.6,.8,1]}).observe($('scene'));
