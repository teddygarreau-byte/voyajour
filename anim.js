// Mouvement : un seul jeu de durées et de courbes. Rien ne dépend d'une animation pour être visible.
const RM=matchMedia('(prefers-reduced-motion:reduce)');
const calm=()=>RM.matches||document.hidden;
const EASE='cubic-bezier(.2,.8,.2,1)',SPRING='cubic-bezier(.3,1.35,.5,1)';
const move=(el,frames,o={})=>calm()||!el?.animate?null:el.animate(frames,{duration:420,easing:EASE,fill:'backwards',...o});

// Passe d'un écran à l'autre. « from » (une photo cliquée) se transforme en « to() » si le navigateur sait le faire.
let vtOn=null;
function passe(fn,from,to){if(calm()||!document.startViewTransition){fn();return Promise.resolve()}
 vtOn?.skipTransition();if(from?.isConnected)from.style.viewTransitionName='photo';let b=null;
 const t=vtOn=document.startViewTransition(()=>{if(from)from.style.viewTransitionName='';fn();b=to?.();if(b)b.style.viewTransitionName='photo'});
 t.ready.catch(()=>{});return t.finished.catch(()=>{}).then(()=>{if(b)b.style.viewTransitionName='';if(vtOn===t)vtOn=null})}

// Redessine une liste : ce qui reste glisse à sa nouvelle place, ce qui arrive monte en fondu.
function glisse(root,sel,render,o={}){if(calm()){render();return}
 const key=e=>e.dataset.key,old=new Map([...root.querySelectorAll(sel)].map(e=>[key(e),e.getBoundingClientRect()]));render();let n=0;
 for(const e of root.querySelectorAll(sel)){const a=old.get(key(e)),b=e.getBoundingClientRect();if(b.top>innerHeight*1.6)continue;
  if(a){const x=a.left-b.left,y=a.top-b.top;if(Math.abs(x)+Math.abs(y)>2)move(e,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:480})}
  else move(e,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{delay:Math.min(n++,8)*(o.pas||40),duration:380})}}
// Fait entrer une série d'éléments, dans le sens de la navigation (dx) ou depuis le bas.
function entre(els,{dx=0,dy=18,pas=45,duration=460,delay=0}={}){if(calm())return;[...els].slice(0,14).forEach((e,i)=>move(e,[{opacity:0,transform:`translate(${dx}px,${dx?0:dy}px)`},{opacity:1,transform:'none'}],{delay:delay+i*pas,duration}))}
// Un nombre qui file jusqu'à sa valeur. Le texte final est toujours posé, même si l'animation est coupée.
function compte(el,to,f=String){if(!el)return;const from=+el.dataset.v||0;el.dataset.v=to;el.textContent=f(to);if(calm()||from===to)return;const t0=performance.now(),D=700;(function go(t){if(+el.dataset.v!==to)return;const u=Math.min(1,Math.max(0,(t-t0)/D)),e=1-(1-u)**3;el.textContent=f(Math.round(from+(to-from)*e));if(u<1)requestAnimationFrame(go);else el.textContent=f(to)})(t0)}
// Lance fn une fois, quand l'élément est bien à l'écran.
function vu(el,fn,seuil=.45){if(!el)return;if(!('IntersectionObserver'in window))return fn();const io=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){io.disconnect();fn()}},{threshold:seuil});io.observe(el)}
// Le trait rouge sous l'onglet actif.
function trait(bar,on){let i=bar.querySelector('.trait');if(!i){i=document.createElement('i');i.className='trait';i.setAttribute('aria-hidden','true');bar.append(i)}if(!on){i.style.opacity=0;return}const pos=[on.offsetLeft,on.offsetWidth],av=bar._t,mets=([x,w])=>{i.style.width=w+'px';i.style.transform=`translateX(${x}px)`};bar._t=pos;i.style.opacity=1;if(!i.style.width){i.style.transition='none';mets(av||pos);i.offsetWidth;i.style.transition=''}mets(pos)}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
