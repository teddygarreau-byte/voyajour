// La journée en images : un seul parcours de grandes photos, posé sur la couleur du ciel à chaque heure.
// En descendant, un petit soleil avance le long de la barre des jours, et devient la lune une fois la nuit tombée.
const lueur=(t,{up,down})=>{const x=t+24<=down+.5?t+24:t;return x<up-.5||x>down+.5?'nuit':x<up+1.25?'aube':x>down-1.75?'dore':x<(up+down)/2-1?'matin':'midi'};
// De 0 (à l'horizon) à 1 (au plus haut), pour le soleil le jour et la lune la nuit
const hauteur=(t,{up,down})=>{const nuit=t<up-.5||t>down+.5,a=nuit?((t-down+24)%24)/(24-down+up):(t-up)/(down-up);return Math.sin(Math.PI*Math.min(1,Math.max(0,a)))};
const Scene={S:null,L:[],k:-1,
 // S : lever et coucher du soleil ce jour-là ; sud : l'hémisphère, pour la lune
 monte(S,sud){this.S=S;this.L=[...$('tl').children].filter(e=>e.dataset.t);const A=$('cad'),B=$('cours').firstElementChild;$('cours').hidden=!this.L.length;if(!this.L.length)return;
  for(const x of[A,B])if(!x.firstChild||x.dataset.sud!==String(sud)){x.dataset.sud=sud;put(x,astre(sud))}
  const h=e=>+e.dataset.t,t=h(this.L[0]),m=this.L[0].dataset.lu,s=$('scene');this.bornes=[t,h(this.L.at(-1))];s.style.setProperty('--sol',`var(--${m})`);s.classList.toggle('nuit',m==='nuit');A.style.setProperty('--y',(1-hauteur(t%24,S)).toFixed(3));regle(A,{t:t%24,k:m});this.k=-1;this.mesure()},
 mesure(){const T=$('tl');if(!T.offsetParent||!this.L.length)return;const y=innerHeight*.45;let k=0;while(k+1<this.L.length&&this.L[k+1].getBoundingClientRect().top<=y)k++;this.va(k)},
 va(k){if(k===this.k||!this.L[k])return;this.k=k;const e=this.L[k],t=+e.dataset.t,m=e.dataset.lu,[a,b]=this.bornes,B=$('cours');$('days').style.setProperty('--teinte',`var(--${m})`);$('days').classList.toggle('nuit',m==='nuit');
  B.style.setProperty('--x',Math.min(1,Math.max(0,(t-a)/(b-a||1))).toFixed(3));regle(B.firstElementChild,{t:t%24,k:m})}};
{let im=0;const suis=()=>{cancelAnimationFrame(im);im=requestAnimationFrame(()=>Scene.mesure())};addEventListener('scroll',suis,{passive:true});addEventListener('resize',suis)}
// Le bouton Carte flottant laisse la place au titre de la journée
new IntersectionObserver(([e])=>document.body.classList.toggle('surscene',e.isIntersecting&&e.boundingClientRect.top>-120),{threshold:[0,.2,.4,.6,.8,1]}).observe($('scene'));
