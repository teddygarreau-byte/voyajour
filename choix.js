// Sélecteurs maison : dates du séjour et voyageurs.
const MAXJ=10;
const MC=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const jm=(iso,an)=>{const d=dt(iso),j=d.getUTCDate();return`${j===1?'1er':j} ${MC[d.getUTCMonth()]}${an?' '+d.getUTCFullYear():''}`};
const plage=(a,n)=>{const b=addD(a,n-1);return n<2?jm(a):a.slice(0,7)===b.slice(0,7)?`${+a.slice(8)===1?'1er':+a.slice(8)} au ${jm(b)}`:`${jm(a)} au ${jm(b)}`};
const nj=n=>n>1?n+' jours':'1 jour';

// Calendrier : un clic pour le départ, un clic pour le retour. fin(a,n) est appelé dès que les deux sont choisis.
class Calendrier{
 constructor(hote,{mois=2,change,min=today()}={}){this.h=hote;this.nb=mois;this.change=change;this.min=min;hote.classList.add('cdr');
  hote.innerHTML=`<div class="ct"><button type="button" class="b fl" data-m="-1" aria-label="Mois précédent"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><button type="button" class="b fl" data-m="1" aria-label="Mois suivant"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div><div class="ms"></div><div class="cb"><p role="status"></p><div class="pasj" role="group" aria-label="Durée du séjour"><button type="button" class="b fl" data-j="-1" aria-label="Un jour de moins">−</button><b></b><button type="button" class="b fl" data-j="1" aria-label="Un jour de plus">+</button></div></div>`;
  this.ms=hote.querySelector('.ms');this.p=hote.querySelector('.cb p');this.nbj=hote.querySelector('.pasj b');
  hote.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m)this.tourne(+b.dataset.m);else if(b.dataset.j)this.duree(this.n+ +b.dataset.j);else if(b.dataset.d)this.choisit(b.dataset.d)});
  hote.addEventListener('pointerover',e=>{const d=e.target.closest('[data-d]')?.dataset.d;if(!this.fini&&d&&e.pointerType!=='touch'){this.surv=d;this.teinte()}});
  hote.addEventListener('focusin',e=>{const d=e.target.dataset?.d;if(!this.fini&&d){this.surv=d;this.teinte()}});
  hote.addEventListener('keydown',e=>{const d=e.target.dataset?.d;if(!d)return;const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:1-dow(d),End:7-dow(d)}[e.key];let c=k!==undefined?addD(d,k):e.key==='PageDown'?addD(d,28):e.key==='PageUp'?addD(d,-28):null;if(!c)return;e.preventDefault();if(c<this.min)c=this.min;this.vers(c)})}
 pose(a,n){this.choisi=true;this.a=a;this.n=n;this.fini=true;this.surv=null;this.vue=a.slice(0,7)+'-01';this.dessine()}
 // Tant qu'aucune date n'est choisie, on ouvre sur le mois en cours
 montre(nb){this.nb=nb;this.vue=(this.choisi?this.a:this.min).slice(0,7)+'-01';this.dessine()}
 mPlus(m,k){const d=dt(m);d.setUTCMonth(d.getUTCMonth()+k);return isoOf(d)}
 tourne(k){const v=this.mPlus(this.vue,k);if(v<this.min.slice(0,7)+'-01'||v>this.mPlus(this.min.slice(0,7)+'-01',24))return;this.vue=v;this.dessine();entre(this.ms.children,{dx:k*34,pas:0,duration:300})}
 vers(d){const der=this.mPlus(this.vue,this.nb);if(d<this.vue)this.tourne(-1);else if(d>=der)this.tourne(1);const b=this.ms.querySelector(`[data-d="${d}"]`);if(b){this.ms.querySelectorAll('[tabindex="0"]').forEach(x=>x.tabIndex=-1);b.tabIndex=0;b.focus()}}
 dessine(){const foc=this.h.contains(document.activeElement)&&document.activeElement.dataset.d,un=[];for(let i=0;i<this.nb;i++){const m=this.mPlus(this.vue,i),y=+m.slice(0,4),q=+m.slice(5,7)-1,nb=new Date(Date.UTC(y,q+1,0)).getUTCDate(),dec=dow(m)-1,lun=addD(this.min,1-dow(this.min)),saut=lun>m&&this.a>=lun?Math.max(0,Math.min(nb,diffD(m,lun))):0;// les semaines passées ne servent à rien
   un.push(`<div class="mo" role="group" aria-label="${MOIS[q]} ${y}"><h4>${cap(MOIS[q])} ${y}</h4><div class="gr"><i>lun.</i><i>mar.</i><i>mer.</i><i>jeu.</i><i>ven.</i><i>sam.</i><i>dim.</i>${Array.from({length:nb-saut},(_,j)=>{j+=saut;const d=`${m.slice(0,8)}${String(j+1).padStart(2,'0')}`;return`<button type="button" data-d="${d}" tabindex="-1" ${j>saut?'':`style="grid-column:${saut?1:dec+1}"`} ${d<this.min?'disabled':''} aria-label="${lab(d)} ${y}"><span>${j+1}</span></button>`}).join('')}</div></div>`)}
  this.ms.innerHTML=un.join('');const c=this.ms.querySelector(`[data-d="${foc||this.a}"]:not(:disabled)`)||this.ms.querySelector('[data-d]:not(:disabled)');if(c)c.tabIndex=0;this.h.querySelector('[data-m="-1"]').disabled=this.vue<=this.min;this.teinte()}
 teinte(){let a=this.a,b=this.fini?addD(a,this.n-1):this.surv&&this.surv>=a?this.surv:a;const lim=addD(a,MAXJ-1),trop=!this.fini&&b>lim;if(trop)b=lim;const t=today();
  for(const x of this.ms.querySelectorAll('[data-d]')){const d=x.dataset.d,s=d===a,f=d===b;x.className=(s?'deb ':'')+(f?'fin ':'')+(d>a&&d<b?'mil ':'')+(s&&f?'seul ':'')+(d===t?'auj ':'')+(!this.fini&&d>lim?'loin':'');s||f?x.setAttribute('aria-pressed','true'):x.removeAttribute('aria-pressed')}
  const n=diffD(a,b)+1;this.nbj.textContent=nj(n);this.p.textContent=this.fini?n>1?`${cap(lab(a))} au ${lab(b)}`:cap(lab(a)):trop?`${MAXJ} jours maximum par ville`:'Choisis maintenant ta date de retour';const[m,p]=this.h.querySelectorAll('[data-j]');m.disabled=!this.fini||this.n<=1;p.disabled=this.fini&&this.n>=MAXJ}
 choisit(d){if(this.fini||d<this.a){this.a=d;this.n=1;this.fini=false;this.surv=null;this.teinte();return}
  this.n=Math.min(MAXJ,diffD(this.a,d)+1);this.fini=true;this.teinte();this.change?.(this.a,this.n,true)}
 duree(n){if(n<1||n>MAXJ)return;this.n=n;this.fini=true;this.teinte();this.change?.(this.a,n,false)}
 termine(){if(!this.fini){this.fini=true;this.teinte();this.change?.(this.a,this.n,false)}}
}

// Petites fenêtres accrochées à la barre de recherche ; sur téléphone, elles montent du bas de l’écran.
const Volets={actif:null,
 ouvre(b,c){if(this.actif?.b===b)return this.ferme();this.ferme();const bas=matchMedia('(max-width:760px)').matches,bar=b.closest('.bar');c.hidden=false;b.setAttribute('aria-expanded','true');this.actif={b,c,bas,home:c.parentElement};
  if(bas){const d=document.getElementById('dpop');d.querySelector('.dc').append(c);d.showModal()}
  else{const r=bar.getBoundingClientRect(),H=c.offsetHeight+16,haut=r.top-8>H;c.classList.toggle('haut',haut);const x=b.parentElement.offsetLeft,L=c.offsetWidth;c.style.left=Math.max(0,Math.min(x-6,bar.clientWidth-L))+'px';const q=c.getBoundingClientRect(),dy=q.top<8?q.top-12:q.bottom>innerHeight?q.bottom-innerHeight+12:0;if(dy)scrollBy({top:dy,behavior:calm()?'instant':'smooth'})}
  if(!bas)move(c,[{opacity:0,transform:`translateY(${c.classList.contains('haut')?14:-14}px) scale(.985)`},{opacity:1,transform:'none'}],{duration:260});(c.querySelector('[tabindex="0"],input:checked')||c.querySelector('button,input'))?.focus({preventScroll:true})},
 ferme(retour){const a=this.actif;if(!a)return;this.actif=null;a.b.setAttribute('aria-expanded','false');a.c.dispatchEvent(new Event('volet-ferme'));if(a.bas){const d=document.getElementById('dpop');if(d.open)d.close();a.home.append(a.c)}a.c.hidden=true;if(retour)a.b.focus({preventScroll:true})}};
document.addEventListener('pointerdown',e=>{const a=Volets.actif;if(a&&!a.bas&&!a.c.contains(e.target)&&!a.b.contains(e.target))Volets.ferme()});
document.addEventListener('keydown',e=>{const a=Volets.actif;if(e.key==='Escape'&&a&&!a.bas){e.stopPropagation();Volets.ferme(true)}});

// Le site est pensé pour le téléphone d'abord : au-delà de cette largeur, il s'étale.
const tel=()=>matchMedia('(max-width:760px)').matches;
