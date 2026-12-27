// La journée en images : un seul parcours de grandes photos, posé sur la couleur du ciel à chaque heure.
// Le soleil du bandeau est réglé sur la première heure de la journée ; il ne bouge pas au défilement.
const lueur=(t,{up,down})=>{const x=t+24<=down+.5?t+24:t;return x<up-.5||x>down+.5?'nuit':x<up+1.25?'aube':x>down-1.75?'dore':x<(up+down)/2-1?'matin':'midi'};
// De 0 (à l'horizon) à 1 (au plus haut), pour le soleil le jour et la lune la nuit
const hauteur=(t,{up,down})=>{const nuit=t<up-.5||t>down+.5,a=nuit?((t-down+24)%24)/(24-down+up):(t-up)/(down-up);return Math.sin(Math.PI*Math.min(1,Math.max(0,a)))};
// S : lever et coucher du soleil ce jour-là ; sud : l'hémisphère, pour la lune
const Scene={monte(S,sud){const e=[...$('tl').children].find(e=>e.dataset.t);if(!e)return;const A=$('cad'),s=$('scene'),t=+e.dataset.t%24,m=e.dataset.lu;
 if(!A.firstChild||A.dataset.sud!==String(sud)){A.dataset.sud=sud;put(A,astre(sud))}
 s.style.setProperty('--sol',`var(--${m})`);s.classList.toggle('nuit',m==='nuit');A.style.setProperty('--y',(1-hauteur(t,S)).toFixed(3));regle(A,{t,k:m})}};
// Le bouton Carte flottant laisse la place au titre de la journée
new IntersectionObserver(([e])=>document.body.classList.toggle('surscene',e.isIntersecting&&e.boundingClientRect.top>-120),{threshold:[0,.2,.4,.6,.8,1]}).observe($('scene'));
