/* January 2027 promotion: the popup, the exit popup (both in src/promo.html) and the end of the January hero.
   Popup: opens 7 seconds into a visit. Once it has been shown or closed it stays away for 3 hours.
   Exit popup: on computers, when the mouse leaves through the top of the window. At most once every 3 hours.
   Everything switches itself off at the date in data-until. */
{
const DELAY=7,HOURS=3;
const LAST='ivf-jan27',EXIT='ivf-jan27-exit',START='ivf-visit',OFFER='ivf-offer';
const get=(s,k)=>{try{return window[s].getItem(k)}catch(e){return null}};
const put=(s,k,v)=>{try{window[s].setItem(k,v);return true}catch(e){return false}};
const root=document.documentElement,tpl=document.getElementById('promo');

/* the visit starts on the first page, so moving to another page doesn't restart the 7 seconds */
const start=Number(get('sessionStorage',START))||Date.now();put('sessionStorage',START,String(start));

if(tpl){
 const until=Date.parse(tpl.dataset.until),live=()=>Date.now()<until;
 const ago=k=>Date.now()-Number(get('localStorage',k)),rested=k=>ago(k)>=HOURS*36e5;
 const seen=k=>put('localStorage',k,String(Date.now()));
 const busy=()=>document.hidden||root.classList.contains('menu-open');
 const taken=()=>get('sessionStorage',OFFER);  // already clicked an offer button: leave them in peace
 let box=null,style=null,timer;
 const drop=()=>{box?.remove();box=null};
 /* the blob: three layers that keep changing shape while the two behind circle the pink one, always on opposite sides.
    Visitors who ask for less motion keep the still version from src/promo.html */
 const LAYERS=[{size:92,wave:6,orbit:9,from:1.9},{size:92,wave:6,orbit:9,from:4.1},{size:93,wave:3.5,orbit:1.5,from:.6}];  // orange, blue, pink
 const wobble=svg=>{
  if(!root.classList.contains('anim'))return;
  const paths=[...svg.querySelectorAll('use')].map(u=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('fill',u.getAttribute('fill'));u.replaceWith(p);return p});
  const N=12,draw=ms=>{
   if(!svg.isConnected)return;
   const t=ms/1000;
   paths.forEach((p,k)=>{
    const {size,wave,orbit,from}=LAYERS[k],cx=100+orbit*Math.cos(from+t*.85),cy=100+orbit*Math.sin(from+t*.85);
    const pt=Array.from({length:N},(_,i)=>{const a=i/N*Math.PI*2,r=size+wave*(.6*Math.sin(2*a+t*1.1+from)+.4*Math.sin(3*a-t*.8+from*2));return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
    const at=i=>pt[(i+N)%N],f=v=>v.toFixed(2);
    /* a smooth closed curve through the points */
    p.setAttribute('d','M'+pt[0].map(f)+pt.map((a,i)=>{const z=at(i-1),b=at(i+1),c=at(i+2);return'C'+[a[0]+(b[0]-z[0])/6,a[1]+(b[1]-z[1])/6,b[0]-(c[0]-a[0])/6,b[1]-(c[1]-a[1])/6,b[0],b[1]].map(f)}).join('')+'Z');
   });
   requestAnimationFrame(draw);
  };
  draw(performance.now());
 };
 const show=(sel,...keys)=>{
  /* if the browser can't remember that it was shown, don't risk showing it on every page */
  if(box||!live()||taken()||!keys.map(seen).every(Boolean))return;
  if(!style){style=document.importNode(tpl.content.querySelector('style'),true);document.head.append(style)}
  box=document.importNode(tpl.content.querySelector(sel),true);
  const el=box;document.body.append(el);
  if(location.protocol==='file:')el.querySelector('[data-offer]').href='contact.html#n-web';
  el.querySelectorAll('[data-close],[target=_blank]').forEach(b=>b.addEventListener('click',()=>el.close()));
  el.addEventListener('click',e=>{if(e.target===el)el.close()});  // a click on the dark background
  el.addEventListener('close',()=>{keys.forEach(seen);drop()});  // the 3 hours count from closing it
  wobble(el.querySelector('.pm-blob svg'));
  el.showModal();
  window.ivSplit?.(el.querySelector('h2'));
 };

 /* any offer button, in the hero or a popup */
 document.addEventListener('click',e=>{if(live()&&e.target.closest?.('[data-offer]'))put('sessionStorage',OFFER,String(until))});

 /* the popup: not while the menu is open or the visitor is in another tab, then it tries again in a second */
 const turn=()=>{
  if(!live()||!rested(LAST))return;
  if(busy()||box){timer=setTimeout(turn,1000);return}
  show('.pm:not(.px)',LAST);
 };

 /* the exit popup: not in the first 3 seconds, nor right after the other popup was closed. It counts as the popup too, so the two never follow each other */
 const desk=matchMedia('(hover:hover) and (pointer:fine) and (min-width:1000px) and (min-height:600px)');
 const leaving=e=>{
  if(e.relatedTarget||e.clientY>10||!desk.matches||busy()||!rested(EXIT))return;
  if(Date.now()-start<3000||ago(LAST)<5000)return;
  show('.px',EXIT,LAST);
 };

 /* off at the deadline, even on a page that was left open. In steps of an hour at most: browsers can't time a whole month */
 const watch=()=>{
  if(live()){setTimeout(watch,Math.min(until-Date.now(),36e5));return}
  clearTimeout(timer);document.removeEventListener('mouseout',leaving);drop();tpl.remove();root.classList.remove('jan');
 };

 if(live()&&!taken()&&window.HTMLDialogElement){
  if(rested(LAST))timer=setTimeout(turn,Math.max(start+DELAY*1000-Date.now(),1000));
  if(rested(EXIT)){
   document.addEventListener('mouseout',leaving);
   if(desk.matches)setTimeout(()=>{new Image().src=tpl.content.querySelector('.px-p').getAttribute('src')},2500);  // ready for when it opens
  }
 }
 watch();
}

/* contact page: someone who came from an offer button gets the offer filled in, so the enquiry says so */
const msg=document.getElementById('f-msg');
if(msg&&!msg.value&&Date.now()<Number(get('sessionStorage',OFFER)))msg.value="I'd like the January offer: 3 months' hosting free with a new website.";
}
