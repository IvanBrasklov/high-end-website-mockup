{
const $=s=>document.querySelector(s);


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

/* 3D floating shapes on the work cards */
{
const cards=document.querySelectorAll('.wg a');
if(cards.length){
const f=(c,st,x='')=>`<i class="${c}" style="${st}"${x}></i>`;
const sq=(w,h,l,t,tr,c='')=>f(c,`width:${w}px;height:${h}px;left:${l}px;top:${t}px;transform:${tr}`);
const S={
 cube:()=>['rotateY(0)','rotateY(90deg)','rotateY(180deg)','rotateY(270deg)','rotateX(90deg)','rotateX(-90deg)'].map(r=>sq(84,84,0,0,r+' translateZ(42px)')).join(''),
 globe:()=>[0,36,72,108,144].map(a=>sq(84,84,0,0,`rotateY(${a}deg)`,'ln')).join('')+sq(84,84,0,0,'rotateX(90deg)','ln')+[0,60,120].map(a=>sq(30,30,27,27,`rotateY(${a}deg)`,'core')).join(''),
 pyramid:()=>sq(84,84,0,0,'translateY(39px) rotateX(90deg)')+[0,90,180,270].map(a=>f('tri',`width:84px;height:88.6px;left:0;top:-7.6px;transform-origin:50% 100%;transform:rotateY(${a}deg) translateZ(42px) rotateX(28.3deg)`)).join(''),
 hex:()=>[0,60,120,180,240,300].map(a=>sq(42,70,21,7,`rotateY(${a}deg) translateZ(36.4px)`)).join('')+sq(84,72.7,0,5.6,'translateY(-35px) rotateX(90deg)','hx')+sq(84,72.7,0,5.6,'translateY(35px) rotateX(90deg)','hx'),
 orbit:()=>[0,60,120].map(a=>sq(38,38,23,23,`rotateY(${a}deg)`,'core')).join('')+[0,60,120].map(a=>sq(84,84,0,0,`rotateY(${a}deg) rotateX(76deg)`,'ln')).join(''),
 diamond:()=>[0,90,180,270].map(a=>f('tri',`width:84px;height:59.4px;left:0;top:-17.4px;transform-origin:50% 100%;transform:rotateY(${a}deg) translateZ(42px) rotateX(45deg)`)).join('')+[0,90,180,270].map(a=>f('tri',`width:84px;height:59.4px;left:0;top:42px;transform-origin:50% 0;clip-path:polygon(0 0,100% 0,50% 100%);transform:rotateY(${a}deg) translateZ(42px) rotateX(-45deg)`)).join(''),
 layers:()=>[-30,0,30].map((y,k)=>sq(64-k*0,64,10,10,`translateY(${y}px) rotateX(90deg) rotateZ(${k*15}deg)`)).join('')
};
const order=['cube','globe','pyramid','hex','orbit','diamond','layers','orbit'];
cards.forEach((a,k)=>{
 const kind=order[k%order.length];
 a.insertAdjacentHTML('afterbegin',`<span class="s3w" aria-hidden="true" style="--bd:${(5.5+(k%3)*.9).toFixed(1)}s;--bdl:${(-k*.7).toFixed(1)}s;--sd:${12+(k%4)*3}s"><span class="s3f"><span class="s3">${S[kind]()}</span></span></span>`);
});
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 cards.forEach(a=>{
  a.addEventListener('pointermove',e=>{
   const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   a.classList.add('tilt');
   a.style.setProperty('--ry',((x-.5)*18).toFixed(2)+'deg');
   a.style.setProperty('--rx',(-(y-.5)*16).toFixed(2)+'deg');
   a.style.setProperty('--mx',(x*100).toFixed(1)+'%');
   a.style.setProperty('--my',(y*100).toFixed(1)+'%');
  });
  a.addEventListener('pointerleave',()=>{a.classList.remove('tilt');a.style.setProperty('--rx','0deg');a.style.setProperty('--ry','0deg')});
 });
}
}
}

/* menu */
const menu=$('#menu'),nav=$('#nav');
if(menu&&nav){
const root=document.documentElement;
const setMenu=o=>{
 nav.classList.toggle('open',o);root.classList.toggle('menu-open',o);
 menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
 if(o){nav.querySelector('a')?.focus({preventScroll:true})}
};
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
/* if the window grows to desktop width while open, reset */
matchMedia('(min-width:1181px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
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

/* pricing */
if($('#tabs')){
const P={
 'Websites':{n:'Prices are once-off. Domain, hosting, premium plugins, paid stock, extra copywriting, photography, translations and complex integrations are quoted separately.',
  c:[['Simple Start','From R2,000','once-off','From a single landing page up to 5 core pages. Mobile-friendly, services, about and contact pages, WhatsApp and call links, enquiry form, basic search setup and analytics.'],
     ['Business Presence','R10,000–R18,000','once-off','Typically 6–10 pages with tailored design, service pages, a work gallery or testimonials, easy editing where suitable, search foundations and enquiry tracking.',1],
     ['Business Plus','R22,000+','once-off','Larger sites with multiple service areas, advanced forms, booking, integrations, online shop or custom features. Scoped proposal.']]},
 'Website care':{n:'What\'s covered depends on your platform (Webflow, WordPress or custom). Third-party hosting and licence costs are itemised.',
  c:[['Care Basic','R650–R950','per month','Routine checks, platform updates where applicable, uptime checks, backups where supported and up to 30 minutes of small content updates.'],
     ['Care Plus','R1,250–R1,850','per month','Everything in Basic, plus up to 90 minutes of content updates, form checks and a monthly summary.',1],
     ['Care Priority','R2,500–R3,500','per month','Up to 3 hours of agreed updates, priority support, a monthly review and coordination of routine website tasks.']]},
 'Get found locally':{n:'Google controls profile verification. We never promise first-page rankings.',
  c:[['Google Business Profile','From R800','once-off','Profile review, categories, service information, description, contact details and setup guidance.'],
     ['Local Visibility','R1,800–R3,500','per month','Profile updates, local search tasks, service-area guidance, review response guidance and a monthly summary.',1],
     ['SEO Growth','R4,500–R8,500','per month','Technical and on-page priorities, keyword and competitor research, agreed content work and reporting.'],
     ['SEO audit','R2,000–R4,500','once-off','A review of technical health, page content and search visibility, with prioritised recommendations.']]},
 'Advertising':{n:'Your ad budget is paid by you directly to Google or Meta and isn\'t part of our fee. We get written approval for budgets and changes.',
  c:[['Google Ads setup','From R1,000','once-off','Account and campaign structure, keywords, ads and conversion tracking where feasible.'],
     ['Google Ads management','R3,500–R7,500','per month','Management of agreed campaigns, optimisation and reporting.',1],
     ['Meta Ads management','R3,000–R6,500','per month','Facebook and Instagram campaigns, managed and reported.'],
     ['Multi-channel','Custom quote','','Scoped by channels, number of campaigns, creative volume and reporting needs.']]},
 'Automation':{n:'Messaging integrations are set up only where they comply with platform rules and POPIA.',
  c:[['Enquiry alerts','From R1,500','once-off','A website enquiry sends an email or approved message straight to you.'],
     ['CRM starter','R4,500–R9,500','once-off','Enquiries organised in a simple pipeline, so follow-ups are less likely to be missed.',1],
     ['Booking and follow-up','R5,000–R12,000','once-off','A customer requests a booking and gets an agreed confirmation or follow-up.'],
     ['Custom automation','Scoped quote','','Multiple systems, AI assistants or internal workflows.']]},
 'Bundles':{n:'Bundles have a stated minimum term. Setup fees and ownership terms are confirmed in writing.',
  c:[['Be Seen','From R1,850','per month','You already have a good website and need your Google profile and online details kept current.'],
     ['Look Professional','From R950','per month + setup','A simple website on a monthly subscription with care included.',1],
     ['Get More Enquiries','From R5,500','per month','Local search, landing-page improvements and agreed lead tracking.'],
     ['Grow with Ads','From R7,500','per month + ad spend','Managed paid campaigns with conversion tracking.']]}
};
const tabs=$('#tabs'),pg=$('#pg'),pn=$('#pnote span'),keys=Object.keys(P);
tabs.innerHTML=keys.map((k,i)=>`<button role="tab" id="tab-${i}" aria-selected="${i===0}" data-k="${k}">${k}</button>`).join('');
const tab=k=>{const d=P[k];
 pg.innerHTML=d.c.map(([n,a,per,desc,hl])=>`<div class="pc${hl?' hl':''}"><div class="pn">${n}${hl?'<em>Popular choice</em>':''}</div><div class="amt">${a}</div>${per?`<div class="per">${per}</div>`:''}<p class="d">${desc}</p></div>`).join('');
 pn.textContent=d.n;
 tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));
};
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)tab(b.dataset.k)});
tabs.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=[...tabs.children],i=bs.indexOf(document.activeElement),n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();tab(n.dataset.k)});
tab(keys[0]);
}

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
  location.href='thank-you.html';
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
}

/* thank-you page */
if($('#ty-name')){
 let d={};try{d=JSON.parse(sessionStorage.getItem('ivf-thanks')||'{}')}catch(err){}
 if(d.name)$('#ty-name').textContent=', '+d.name;
 if(d.wa&&/^https:\/\/wa\.me\//.test(d.wa))$('#ty-wa').href=d.wa;
}
}
