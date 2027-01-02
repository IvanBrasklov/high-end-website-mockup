{
const $=s=>document.querySelector(s);

/* opened from a folder instead of a web server: point "/services" at services.html */
if(location.protocol==='file:')document.querySelectorAll('a[href^="/"]').forEach(a=>{
 const [path,hash]=a.getAttribute('href').split('#');
 a.setAttribute('href',(path==='/'?'index':path.slice(1))+'.html'+(hash?'#'+hash:''));
});


/* floating shapes */
{
const P={
 ring:'<circle cx="50" cy="50" r="38" fill="none" stroke="C" stroke-width="7"/>',
 sq:'<rect x="20" y="20" width="60" height="60" rx="8" fill="none" stroke="C" stroke-width="7"/>',
 tri:'<path d="M50 14L87 80H13Z" fill="none" stroke="C" stroke-width="7" stroke-linejoin="round"/>',
 plus:'<path d="M50 18V82M18 50H82" stroke="C" stroke-width="11" stroke-linecap="round"/>',
 line:'<path d="M8 50H92" stroke="C" stroke-width="7" stroke-linecap="round"/>',
 arc:'<path d="M12 62A38 38 0 0 1 88 62" fill="none" stroke="C" stroke-width="9" stroke-linecap="round"/>',
 wave:'<path d="M4 50Q19 22 34 50T64 50T94 50" fill="none" stroke="C" stroke-width="7" stroke-linecap="round"/>',
 dot:'<circle cx="50" cy="50" r="22" fill="C"/>',
 grid:[0,1,2,3].map(i=>[0,1,2,3].map(j=>`<circle cx="${14+i*24}" cy="${14+j*24}" r="5" fill="C"/>`).join('')).join(''),
 hex:'<path d="M50 10L85 30V70L50 90L15 70V30Z" fill="none" stroke="C" stroke-width="7" stroke-linejoin="round"/>'
};
const kinds=Object.keys(P),brand=['#316AF9','#FF25A4','#FF954F','url(#sg)'];
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
document.querySelectorAll('.band').forEach((sec,si)=>{
 const dark=sec.matches('.hero,.dark,.trio,.phero,footer'),grad=sec.matches('.about');
 const cols=grad?['#ffffff','#000E17']:brand;
 const n=sec.matches('.hero')?6:8;
 let h='';
 for(let k=0;k<n;k++){
  const kind=kinds[Math.floor(rnd()*kinds.length)],c=cols[Math.floor(rnd()*cols.length)];
  const edge=k%2?86+rnd()*12:-4+rnd()*14, mid=k===n-1;
  const x=mid?30+rnd()*40:edge, y=4+rnd()*86, sz=Math.round(36+rnd()*(kind==='grid'||kind==='wave'?90:70));
  const o=(grad?.3:dark?.65:.55)*(mid?.6:1);
  h+=`<span class="shp" aria-hidden="true" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${sz}px;height:${sz}px;--o:${o.toFixed(2)};--d:${(9+rnd()*10).toFixed(1)}s;--r:${(16+rnd()*30).toFixed(1)}s;--dir:${rnd()<.5?'normal':'reverse'};--x:${Math.round(rnd()*60-30)}px;--y:${Math.round(rnd()*60-30)}px"><svg viewBox="0 0 100 100">${P[kind].replaceAll('C',c)}</svg></span>`;
 }
 sec.insertAdjacentHTML('afterbegin',h);
});
}

/* header: a bar appears behind the logo and Menu button once you scroll */
const root=document.documentElement;
const bar=()=>root.classList.toggle('scrolled',scrollY>24);
addEventListener('scroll',bar,{passive:true});bar();

/* split text: headings rise letter by letter, intro text word by word, once each, as they come into view.
   The plain text goes back in afterwards, so copying, searching, translating and resizing work as normal. */
if(root.classList.contains('anim')){
const SPLIT=':is(main h1,main h2,main .lead):not(.legal h2,.ty h1,.ty .lead)';
const texts=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())if(w.currentNode.data.trim())a.push(w.currentNode);return a};
const play=el=>{
 if(el.classList.contains('st-on'))return;
 const big=el.matches('h1,h2'),plain=[...el.childNodes],copy=el.cloneNode(true),range=document.createRange(),size=new Map();
 const from=texts(el),to=texts(copy),make=t=>document.createElement(t);let n=0;  // <st-...> tags, so the page's own span styles don't touch them
 from.forEach((node,k)=>{
  const em=parseFloat(getComputedStyle(node.parentNode).fontSize),out=document.createDocumentFragment();let line,top;
  const box=(a,b)=>{range.setStart(node,a);range.setEnd(node,b);return range.getClientRects()[0]};
  /* a word may break after a hyphen, dash or slash, the same as plain text */
  for(const m of node.data.matchAll(/\s+|[^\s\-–—/]+[\-–—/]*|[\-–—/]+/g)){
   if(!m[0].trim()){(line||out).append(m[0]);continue}
   /* each line stays together, so the text can't wrap differently while it moves */
   const y=box(m.index,m.index+1).top;
   if(!line||Math.abs(y-top)>em/2){
    const gap=line?.lastChild;if(gap?.nodeType===3)out.append(gap);  // the space between two lines sits outside them
    line=make('st-l');top=y;out.append(line);
   }
   const w=make('st-w');line.append(w);
   if(!big){w.textContent=m[0];w.style.setProperty('--i',n++);continue}
   let at=m.index;
   for(const ch of m[0]){
    /* each letter keeps the exact width it has in the plain text, so nothing shifts when that comes back */
    const c=make('st-c');c.textContent=ch;c.style.width=box(at,at+=ch.length).width/em+'em';c.style.setProperty('--i',n++);w.append(c);
   }
  }
  size.set(to[k],out);
 });
 size.forEach((out,node)=>node.replaceWith(out));
 const step=big?Math.min(26,620/n):Math.min(18,480/n),wait=parseFloat(getComputedStyle(el).getPropertyValue('--st-d'))||0;
 if(big)el.setAttribute('aria-label',el.innerText.replace(/\s+/g,' ').trim());  // read out as words, not letters
 el.style.setProperty('--st',step+'ms');
 el.replaceChildren(...copy.childNodes);
 el.classList.add('st-on');
 setTimeout(()=>{el.replaceChildren(...plain);if(big)el.removeAttribute('aria-label');el.style.removeProperty('--st')},wait+n*step+950);
};
window.ivSplit=play;  // js/promo.js uses it for the popups
const all=document.querySelectorAll(SPLIT);
all.forEach(el=>el.classList.add('st-wait'));
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);play(e.target)}}),{rootMargin:'0px 0px -8%'});
/* letter widths need the real font, but don't wait long for it */
Promise.race([document.fonts.load('800 1em Archivo').catch(()=>{}),new Promise(r=>setTimeout(r,700))]).then(()=>all.forEach(el=>seen.observe(el)));
}

/* full-screen menu */
const menu=$('#menu'),sheet=$('#sheet');
if(menu&&sheet){
const nav=$('#nav'),inner=sheet.querySelector('.in'),rest=document.querySelectorAll('main,footer,.wa,header>.logo');
let open=false;
/* where the circle starts (the middle of the button) and how big it must get to reach the far corner */
const measure=()=>{
 const b=menu.getBoundingClientRect(),w=sheet.offsetWidth,h=sheet.offsetHeight,x=b.left+b.width/2-sheet.offsetLeft,y=b.top+b.height/2-sheet.offsetTop;
 const set=(k,v)=>sheet.style.setProperty(k,Math.round(v)+'px');
 set('--x',x);set('--y',y);set('--r',Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+4);
 /* offsets, not scrollHeight: they ignore the entrance animation */
 sheet.classList.toggle('fits',[...inner.children].every(el=>el.offsetTop+el.offsetHeight<=inner.clientHeight));
};
const setMenu=o=>{
 if(o===open)return;
 open=o;if(o){measure();inner.scrollTop=0;root.classList.toggle('gutter',innerWidth>root.clientWidth)}  // gutter: keep the scrollbar's space so nothing shifts
 root.classList.toggle('menu-open',o);
 rest.forEach(el=>{el.inert=o});
 menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
 if(!o)nav.classList.remove('going'),nav.querySelector('.go')?.classList.remove('go');
};
measure();addEventListener('resize',measure);
menu.addEventListener('click',()=>setMenu(!open));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){setMenu(false);menu.focus()}});
/* coming back with the Back button: the browser may bring the page back with its menu still open */
addEventListener('pageshow',e=>{if(e.persisted)setMenu(false)});

/* a tap keeps the menu up while the next page loads, so the old page doesn't flash by */
let swiped=false;
sheet.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation()}},true);
sheet.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||a.protocol==='mailto:')return;
 if(a.target==='_blank'){setMenu(false);return}
 if(a.pathname===location.pathname){e.preventDefault();setMenu(false);scrollTo({top:0});return}
 if(nav.contains(a)){nav.classList.add('going');a.classList.add('go')}
});

/* the glow follows a finger or the mouse; on touch, a swipe up or down pulls the menu away */
let from=null,dy=0;
sheet.addEventListener('pointerdown',e=>{swiped=false;from=e.pointerType==='touch'&&e.isPrimary&&sheet.classList.contains('fits')?{x:e.clientX,y:e.clientY}:null});
sheet.addEventListener('pointermove',e=>{
 sheet.style.setProperty('--gx',e.clientX+'px');sheet.style.setProperty('--gy',e.clientY+'px');
 if(!from)return;
 dy=e.clientY-from.y;
 if(!swiped&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(e.clientX-from.x)){swiped=true;sheet.setPointerCapture(e.pointerId);sheet.style.transition='none'}
 if(swiped)sheet.style.transform=`translateY(${dy*.6}px) scale(${1-Math.min(Math.abs(dy),400)/2600})`;
});
const drop=e=>{if(from&&swiped){sheet.style.transition=sheet.style.transform='';if(e.type==='pointerup'&&Math.abs(dy)>80)setMenu(false)}from=null};
sheet.addEventListener('pointerup',drop);sheet.addEventListener('pointercancel',drop);
}

/* website preview */
if($('#chips')){
const trades=[
 {k:'Startup',n:'Delroy',u:'delroy.co.za',c:'#316AF9',c2:'#1d3fa8',h:'Launch with a site that looks ready.',p:'A sharp first impression for early customers, partners and investors, with sign-ups built in.',s:['Product','How it works','Pricing','Sign up','Contact'],al:'Reach',a:'Nationwide and online'},
 {k:'Small business',n:'Delroy',u:'delroy.co.za',c:'#FF25A4',c2:'#b3126f',h:'Easy to find. Easy to choose.',p:'Your services, your story and a quick way to get in touch, all in one professional place.',s:['Services','About us','Our work','Reviews','Contact'],al:'Areas we cover',a:'Cape Town and surrounds'},
 {k:'Growing company',n:'Delroy',u:'delroy.co.za',c:'#FF954F',c2:'#c4581b',h:'Ready for the next stage of growth.',p:'More pages, more services and campaigns that bring in steady enquiries as you expand.',s:['Services','Locations','Case studies','Careers','Get a quote'],al:'Locations',a:'Johannesburg, Pretoria, Durban'},
 {k:'Established business',n:'Delroy',u:'delroy.co.za',c:'#2a3f6b',c2:'#000E17',h:'A presence that matches your reputation.',p:'A polished, well-structured website with integrations, reporting and dependable ongoing support.',s:['Divisions','Services','Insights','Careers','Contact'],al:'Offices',a:'Cape Town, Johannesburg, Durban'}
];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chips=$('#chips'),site=$('#site'),url=$('#url');
chips.innerHTML=trades.map((t,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}">${t.k}</button>`).join('');
const show=i=>{const t=trades[i];
 site.style.setProperty('--c',t.c);site.style.setProperty('--c2',t.c2);url.textContent=t.u;
 site.innerHTML=`<div class="sn"><i></i>${esc(t.n)}<small><span>Services</span><span>Our work</span><span>Contact</span></small></div>
 <div class="hz"><h4>${esc(t.h)}</h4><p>${esc(t.p)}</p><div class="b"><span>Request a quote</span><span>WhatsApp us</span></div>
 <svg viewBox="0 0 100 100"><path d="M10 90V50L50 15l40 35v40z" fill="#fff"/></svg></div>
 <div class="cols"><div><h5>Services</h5><div class="sv">${t.s.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>
 <div><h5>${esc(t.al)}</h5><div class="ar">${esc(t.a)}</div></div></div>`;
 chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==i));
};
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
show(0);
}

/* pricing: the packages are in the page itself (built from src/pricing.json); this only switches tabs */
if($('#tabs')){
const tabs=[...document.querySelectorAll('#tabs button')];
const tab=b=>tabs.forEach(t=>{const on=t===b;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on});
tabs.forEach((b,i)=>{
 b.addEventListener('click',()=>tab(b));
 b.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const n=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];n.focus();tab(n)});
});
}

/* dropdowns: a styled list in front of each form select. The select stays in the page and holds the value. */
document.querySelectorAll('form select').forEach(sel=>{
 const id=sel.id,lab=document.querySelector(`label[for="${id}"]`),opts=[...sel.options];
 const dd=document.createElement('div');dd.className='dd';
 dd.innerHTML=`<button type="button" class="dd-btn" id="${id}-btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button><ul class="dd-list" id="${id}-list" role="listbox" hidden>${opts.map((o,i)=>`<li role="option" id="${id}-o${i}"><span></span><svg aria-hidden="true"><use href="#i-check"/></svg></li>`).join('')}</ul>`;
 const btn=dd.firstChild,list=dd.lastChild,items=[...list.children];
 items.forEach((li,i)=>{li.firstChild.textContent=opts[i].text});
 if(lab){lab.id=id+'-lab';lab.htmlFor=btn.id;btn.setAttribute('aria-labelledby',lab.id);list.setAttribute('aria-labelledby',lab.id);
  lab.addEventListener('click',e=>{e.preventDefault();btn.focus()})}
 sel.hidden=true;sel.after(dd);
 let at=0,typed='',timer;
 const isOpen=()=>!list.hidden;
 const sync=()=>{btn.firstChild.textContent=opts[sel.selectedIndex]?.text||'';items.forEach((li,i)=>li.setAttribute('aria-selected',i===sel.selectedIndex))};
 const move=(i,scroll=true)=>{at=Math.max(0,Math.min(items.length-1,i));items.forEach((li,k)=>li.classList.toggle('on',k===at));btn.setAttribute('aria-activedescendant',items[at].id);if(scroll)items[at].scrollIntoView({block:'nearest',behavior:'instant'})};
 const open=()=>{if(isOpen())return;
  list.hidden=false;list.style.maxHeight='';
  const r=btn.getBoundingClientRect(),below=innerHeight-r.bottom-20,above=r.top-92,full=list.offsetHeight,up=full>below&&above>below,room=up?above:below,row=items[0].offsetHeight;  // 92 = header + gap
  list.classList.toggle('up',up);
  if(full>room)list.style.maxHeight=(Math.max(2,Math.floor(room/row-.7))+.6)*row+'px';  // cut mid-row so it's clear the list scrolls
  btn.setAttribute('aria-expanded','true');btn.focus({preventScroll:true});move(sel.selectedIndex)};
 const close=()=>{list.hidden=true;btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-activedescendant')};
 const pick=i=>{if(i!==sel.selectedIndex){sel.selectedIndex=i;['input','change'].forEach(t=>sel.dispatchEvent(new Event(t,{bubbles:true})))}sync();close()};
 const find=ch=>{clearTimeout(timer);timer=setTimeout(()=>{typed=''},600);typed+=ch.toLowerCase();
  const same=[...typed].every(c=>c===typed[0]),q=same?typed[0]:typed,from=same?at+1:at;
  for(let k=0;k<items.length;k++){const i=(from+k)%items.length;if(opts[i].text.toLowerCase().startsWith(q)){move(i);return}}};
 btn.addEventListener('click',()=>isOpen()?close():open());
 btn.addEventListener('keydown',e=>{const k=e.key;
  if(e.ctrlKey||e.metaKey)return;
  const char=k.length===1&&(k!==' '||typed);
  if(!isOpen()){
   if(['ArrowDown','ArrowUp','Enter',' '].includes(k)&&!char){e.preventDefault();open()}
   else if(k==='Home'||k==='End'){e.preventDefault();open();move(k==='Home'?0:items.length-1)}
   else if(char){e.preventDefault();open();find(k)}
   return}
  if(k==='Tab'){pick(at);return}
  if(char){e.preventDefault();find(k);return}
  const act={ArrowDown:()=>move(at+1),ArrowUp:()=>e.altKey?pick(at):move(at-1),Home:()=>move(0),End:()=>move(items.length-1),Enter:()=>pick(at),' ':()=>pick(at),Escape:close}[k];
  if(act){e.preventDefault();act()}});
 btn.addEventListener('blur',close);
 list.addEventListener('mousedown',e=>e.preventDefault());  // keep focus on the button
 list.addEventListener('pointermove',e=>{const i=items.indexOf(e.target.closest('li'));if(i>=0&&i!==at)move(i,false)});
 list.addEventListener('click',e=>{const i=items.indexOf(e.target.closest('li'));if(i>=0)pick(i)});
 document.addEventListener('pointerdown',e=>{if(isOpen()&&!dd.contains(e.target))close()});
 sel.addEventListener('change',sync);addEventListener('pageshow',sync);  // pageshow: the browser may restore a value on back
 sync();
});

/* form */
if($('#form')){
// Automatic WhatsApp alerts via CallMeBot: paste your CallMeBot API key between the quotes.
const CALLMEBOT_KEY='';
const notifyWhatsApp=text=>{if(!CALLMEBOT_KEY)return Promise.resolve(false);
 return fetch('https://api.callmebot.com/whatsapp.php?phone=27659676396&apikey='+encodeURIComponent(CALLMEBOT_KEY)+'&text='+encodeURIComponent(text),{mode:'no-cors'}).then(()=>true,()=>false)};
const form=$('#form'),msg=$('#fmsg'),go=$('#f-go'),goTxt=go.innerHTML;
form.addEventListener('submit',async e=>{e.preventDefault();
 const g=id=>document.getElementById(id).value.trim();
 const miss=['f-name','f-biz','f-email'].filter(id=>!g(id));
 if(miss.length){msg.className='fmsg';msg.textContent='Please add your name, business name and email.';document.getElementById(miss[0]).focus();return}
 const needs=[...form.querySelectorAll('input[name=need]:checked')].map(x=>x.value).join(', ');
 const rows=[['Name',g('f-name')],['Business',g('f-biz')],['Email',g('f-email')],['Phone/WhatsApp',g('f-tel')],['Website',g('f-web')],['Area',g('f-area')],['Needs help with',needs],['Budget',g('f-budget')],['Message',g('f-msg')]].filter(x=>x[1]);
 const text=rows.map(x=>x[0]+': '+x[1]).join('\n');
 const body='Hi Iverflow, I\'d like a free website check.\n\n'+text;
 $('#s-wa').href='https://wa.me/27659676396?text='+encodeURIComponent(body);
 $('#s-mail').href='mailto:iverny26@gmail.com?subject='+encodeURIComponent('Free website check: '+g('f-biz'))+'&body='+encodeURIComponent(body);
 go.disabled=true;go.textContent='Sending…';
 const wa=notifyWhatsApp('New website enquiry\n\n'+text);
 let sent=false;
 try{
  const data=Object.fromEntries(rows);
  Object.assign(data,{_subject:'New free website check: '+g('f-biz'),_replyto:g('f-email'),_template:'table',_captcha:'false'});
  const res=await fetch('https://formsubmit.co/ajax/iverny26@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
  const j=await res.json().catch(()=>({}));
  // FormSubmit answers "needs activation" to the first submission: it has still emailed the activation link.
  sent=res.ok&&(String(j.success)==='true'||/activat/i.test(j.message||''));
 }catch(err){}
 await wa;
 if(sent){
  try{sessionStorage.setItem('ivf-thanks',JSON.stringify({name:g('f-name').split(' ')[0],wa:$('#s-wa').href}))}catch(err){}
  location.href='/thank-you';
  return;
 }
 go.disabled=false;go.innerHTML=goTxt;
 $('#send').hidden=false;
 msg.className='fmsg ok';
 msg.textContent=location.protocol==='file:'
  ?'This form only sends from the live website. For now, send your request on WhatsApp or by email below.'
  :'Thanks, '+g('f-name')+'. We couldn\'t send it automatically just now, so please send it on WhatsApp or by email below.';
 $('#s-wa').focus();
});
form.addEventListener('input',()=>{$('#send').hidden=true});
/* from a service card, such as /contact#n-web: tick that service and show the form from the top */
const need=location.hash&&document.getElementById(location.hash.slice(1));
if(need&&need.name==='need'){
 need.checked=true;
 const show=()=>form.scrollIntoView({behavior:'instant',block:'start'});
 if(document.readyState==='complete')show();else addEventListener('load',show);
}
}

/* thank-you page */
if($('#ty-name')){
 let d={};try{d=JSON.parse(sessionStorage.getItem('ivf-thanks')||'{}')}catch(err){}
 if(d.name)$('#ty-name').textContent=', '+d.name;
 if(d.wa&&/^https:\/\/wa\.me\//.test(d.wa))$('#ty-wa').href=d.wa;
}
}
