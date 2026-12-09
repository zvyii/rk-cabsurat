/* RK Self Drive Car — shared script for every page (English / ગુજરાતી / हिन्दी) */
{
document.documentElement.classList.add('html-js');
const B=document.body.dataset.base||'', PAGE=document.body.dataset.page||'';
const OWNER='917211170079', OWNER_TXT='72111 70079';
/* SMS gateway (optional): your own backend URL. The page POSTs {to, message, owner, ownerMessage}. Never put an SMS API key in this file. */
const SMS_ENDPOINT='';
const CARS=window.RK_CARS||[], PLACES=window.RK_PLACES||{}, DICT=window.I18N||{en:{}};
const CATS=['All','Hatchback','Sedan','SUV','MUV'];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const byId=id=>CARS.find(c=>c.id===id);

/* ---------- language ---------- */
let LANG=store.get('rk_lang','en');if(!DICT[LANG])LANG='en';
const t=(k,v)=>{let s=(DICT[LANG]&&DICT[LANG][k])??DICT.en[k]??k;if(v)s=s.replace(/\{(\w+)\}/g,(m,x)=>v[x]??m);return s};
const LOC=()=>({en:'en-IN',gu:'gu-IN',hi:'hi-IN'}[LANG]||'en-IN');
const hooks=[];const onLang=f=>{hooks.push(f);f()};
function applyLang(){
 document.documentElement.lang=LANG;
 $$('[data-i18n]').forEach(e=>{e.innerHTML=t(e.dataset.i18n)});
 $$('[data-i18n-ph]').forEach(e=>{e.placeholder=t(e.dataset.i18nPh)});
 $$('[data-i18n-v]').forEach(e=>{e.textContent=t(e.dataset.i18nV,{n:e.dataset.n,car:e.dataset.car})});
 $$('[data-lang]').forEach(b=>{b.classList.toggle('on',b.dataset.lang===LANG);b.setAttribute('aria-pressed',b.dataset.lang===LANG)});
 const tk=document.body.dataset.title;document.title=(tk?t(tk):document.body.dataset.tname||'')+' | RK Self Drive Car, Surat';
}
function setLang(l){if(!DICT[l]||l===LANG){$$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===LANG));return}LANG=l;store.set('rk_lang',l);applyLang();hooks.forEach(f=>f());fill();reveal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b){e.preventDefault();setLang(b.dataset.lang)}});
applyLang();

/* ---------- photos ----------
   Order for every picture: 1) your own file in images/ (cars: images/<car-id>.jpg, places: images/places/<place-id>.jpg)
   2) the lead photo of the matching Wikipedia article (free licence, credited on credits.html)  3) extra Wikimedia Commons photos.
   If none can load, a drawn car (or a coloured card with the place name) is shown. */
const WM={
 'maruti-swift':['Suzuki SWIFT HYBRID MZ 2WD (5AA-ZCEDS-VBZB-ZN).jpg'],
 'hyundai-i20':['2020 Hyundai i20 1.5 Asta (O) Diesel (India) front view.png'],
 'maruti-baleno':['2022 Maruti Suzuki Baleno Alpha (India) front view.jpg','2022 Maruti Suzuki Baleno Alpha (India) rear view.jpg'],
 'maruti-dzire':['Suzuki Dzire II 1.2 GLX Hybrid Magma Gray Metallic 01.jpg'],
 'honda-city':['Honda City 1.5 S 2022.jpg'],
 'maruti-ertiga':['Suzuki Ertiga 1.5 GL 2022.jpg'],
 'kia-carens':['2022 Kia Carens 1.4 Luxury Plus (India) front view.png'],
 'mahindra-thar':['Mahindra Thar Photoshoot At Perupalem Beach (West Godavari District,AP,India ) Djdavid.jpg'],
 'mahindra-scorpio-n':['2024 Mahindra Scorpio Z8L front.jpg'],
 'toyota-innova-crysta':['2021 Toyota Kijang Innova 2.0 Venturer (Indonesia) front view 02.jpg'],
 'mahindra-xuv700':['2021 Mahindra XUV700 2.2 AX7 (India) front view.png'],
 'toyota-fortuner':['Toyota Fortuner (AN160) Front.jpg']
};
const WIKI={};CARS.forEach(c=>WIKI[c.id]=c.w);
const wmName=f=>encodeURIComponent(f.replace(/ /g,'_'));
const wmURL=f=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+wmName(f)+'?width=960';
const keyTitle=k=>{const [ty,id]=k.split(':');return ty==='car'?WIKI[id]:PLACES[id]};
function probe(u){return new Promise(r=>{const im=new Image();im.onload=()=>r(im.naturalWidth>40);im.onerror=()=>r(false);im.src=u})}
async function wikiLoad(){
 const titles=[...new Set([...Object.values(WIKI),...Object.values(PLACES)])];
 const cache=store.get('rk_wiki_v1',null);
 if(cache&&Date.now()-cache.t<3*864e5&&titles.every(x=>x in cache.m))return cache.m;
 const m={};let ok=false;
 for(let i=0;i<titles.length;i+=45){const part=titles.slice(i,i+45);
  try{const r=await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=1100&pilimit=50&titles='+encodeURIComponent(part.join('|')));
   const j=await r.json(),q=j.query||{},fwd={},byT={};ok=true;
   (q.normalized||[]).forEach(n=>fwd[n.from]=n.to);(q.redirects||[]).forEach(n=>fwd[n.from]=n.to);
   Object.values(q.pages||{}).forEach(p=>{if(p.thumbnail)byT[p.title]={s:p.thumbnail.source,f:p.pageimage}});
   part.forEach(x=>{let y=x,g=0;while(fwd[y]&&g++<4)y=fwd[y];m[x]=byT[y]||null});
  }catch(e){}
 }
 if(ok)store.set('rk_wiki_v1',{t:Date.now(),m});
 return m;
}
let WP=null;const RES={};
function resolve(k){
 if(RES[k])return RES[k];
 return RES[k]=(async()=>{
  const [ty,id]=k.split(':');
  const local=`${B}images/${ty==='car'?'':'places/'}${id}.jpg`;
  if(await probe(local))return{s:local};
  WP=WP||wikiLoad();const m=await WP,w=m[keyTitle(k)];
  if(w&&await probe(w.s))return w;
  if(ty==='car')for(const f of (WM[id]||[])){const u=wmURL(f);if(await probe(u))return{s:u,f}}
  return null})();
}
/* simple drawn car, coloured like the real one, shown until (or instead of) a photo */
function carSVG(col){
 const light=/^#(?:[ef]|d[89a-f])/i.test(col);
 return `<svg viewBox="0 0 320 140" aria-hidden="true"><ellipse cx="160" cy="122" rx="140" ry="9" fill="#143f6b" opacity=".12"/>
 <path d="M16 104c-2-18 4-30 22-34l58-8c22-22 44-34 74-34h40c26 0 48 14 70 36l22 4c14 3 20 14 18 36z" fill="${col}" stroke="${light?'#9aa6b5':'#0003'}" stroke-width="2"/>
 <path d="M106 64c18-17 36-26 60-26h12v28zM190 38h20c18 0 34 10 48 28h-68z" fill="#1d2a3a" opacity=".82"/>
 <path d="M30 86h22M280 82h14" stroke="#ffd27a" stroke-width="6" stroke-linecap="round"/>
 <path d="M24 98h272" stroke="#0002" stroke-width="2"/>
 <g fill="#1b1f27"><circle cx="82" cy="106" r="20"/><circle cx="240" cy="106" r="20"/></g><g fill="#c9ced6"><circle cx="82" cy="106" r="9"/><circle cx="240" cy="106" r="9"/></g></svg>`;
}
const ph=(k,label,cls)=>{const [ty,id]=k.split(':');const c=ty==='car'?byId(id):null;
 const inner=c?`<span class="cdraw">${carSVG(c.c)}</span>`:`<span class="pdraw">${esc(label)}</span>`;
 return `<div class="pimg ${cls||''}" data-photo="${k}" data-alt="${esc(label)}">${inner}</div>`};
function fill(root){(root||document).querySelectorAll('[data-photo]:not([data-f])').forEach(el=>{el.dataset.f=1;
 const [ty,id]=el.dataset.photo.split(':'),sp=el.querySelector(':scope>span');
 if(sp&&!sp.children.length&&!sp.textContent.trim()){const c=byId(id);if(ty==='car'&&c){sp.className='cdraw';sp.innerHTML=carSVG(c.c)}}
 else if(sp&&ty==='place'&&!sp.classList.contains('pdraw'))sp.classList.add('pdraw');
 resolve(el.dataset.photo).then(r=>{if(!r)return;
 const im=new Image();im.alt=el.dataset.alt||'';im.decoding='async';im.onload=()=>{el.classList.add('has');im.classList.add('on')};im.src=r.s;el.appendChild(im)})})}
const fileLink=f=>'https://en.wikipedia.org/wiki/File:'+wmName(f);

async function carPhotos(c){
 const out=[],seen=new Set(),add=p=>{const k=p.f?wmName(p.f).toLowerCase():p.s;if(seen.has(k))return;seen.add(k);out.push(p)};
 const r=await resolve('car:'+c.id);if(r)add(r);
 try{
  const u='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&generator=images&gimlimit=80&prop=imageinfo&iiprop=url%7Csize%7Cmime&iiurlwidth=1200&titles='+encodeURIComponent(WIKI[c.id]);
  const j=await (await fetch(u)).json();
  Object.values((j.query||{}).pages||{}).filter(p=>p.imageinfo&&/jpe?g|png|webp/.test(p.imageinfo[0].mime||'')&&p.imageinfo[0].width>=640&&!/logo|icon|emblem|badge|map|flag|chart|diagram|crash|ncap|engine|wordmark|commons|wiki|signature|graph/i.test(p.title))
  .map(p=>{const f=p.title.replace(/^File:/,''),y=+((f.match(/(?:19|20)\d\d/)||[0])[0]);let sc=0;if(/india/i.test(f))sc+=3;if(y>=2020)sc+=2;else if(y>=2016)sc+=1;else if(y&&y<2012)sc-=3;if(/interior|dashboard|cabin|seats?\b|boot|trunk/i.test(f))sc-=1;if(/rear/i.test(f))sc-=.5;return{s:p.imageinfo[0].thumburl||p.imageinfo[0].url,f,sc}})
  .sort((a,b)=>b.sc-a.sc).forEach(p=>{if(out.length<5)add(p)});
 }catch(e){}
 for(const f of (WM[c.id]||[])){if(out.length>=5)break;const u=wmURL(f);if(seen.has(wmName(f).toLowerCase()))continue;if(await probe(u))add({s:u,f})}
 return out;
}
function lightbox(list,start,alt){
 let lb=$('#lb');
 if(!lb){document.body.insertAdjacentHTML('beforeend',`<div id="lb" class="lb" role="dialog" aria-modal="true" aria-label="Car photos"><button class="lbx" aria-label="Close">×</button><button class="lbp" aria-label="Previous photo">‹</button><div class="lbs"></div><button class="lbn" aria-label="Next photo">›</button><div class="lbc"></div></div>`);lb=$('#lb');
  const s=lb.querySelector('.lbs'),upd=()=>{const i=Math.round(s.scrollLeft/s.clientWidth);lb.querySelector('.lbc').textContent=`${i+1} / ${s.children.length}`};
  const close=()=>{lb.classList.remove('on');document.body.style.overflow=''};
  s.addEventListener('scroll',upd,{passive:true});lb._upd=upd;
  lb.querySelector('.lbx').addEventListener('click',close);
  lb.querySelector('.lbp').addEventListener('click',()=>s.scrollBy({left:-s.clientWidth,behavior:'smooth'}));
  lb.querySelector('.lbn').addEventListener('click',()=>s.scrollBy({left:s.clientWidth,behavior:'smooth'}));
  lb.addEventListener('click',e=>{if(e.target.classList.contains('lbslide'))close()});
  document.addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')s.scrollBy({left:-s.clientWidth,behavior:'smooth'});if(e.key==='ArrowRight')s.scrollBy({left:s.clientWidth,behavior:'smooth'})});
 }
 const s=lb.querySelector('.lbs');s.innerHTML=list.map((p,i)=>`<div class="lbslide"><img src="${esc(p.s)}" alt="${esc(alt)} photo ${i+1}"></div>`).join('');
 lb.classList.toggle('one',list.length<2);lb.classList.add('on');document.body.style.overflow='hidden';
 requestAnimationFrame(()=>{s.scrollLeft=s.clientWidth*start;lb._upd();lb.querySelector('.lbx').focus()});
}

/* ---------- helpers ---------- */
const pad=n=>String(n).padStart(2,'0');
const dLocal=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dtLocal=d=>`${dLocal(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmt=(d,loc)=>d.toLocaleString(loc||LOC(),{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const fmtD=d=>d.toLocaleDateString(LOC(),{day:'numeric',month:'short'});
const days=n=>n===1?t('bill.1d'):t('bill.nd',{n});
let wish=store.get('rk_wish',[]), bookings=store.get('rk_bookings',[]);
function toast(m){const e=$('#toast');if(!e)return;e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2400)}
function badge(){const n=wish.length+bookings.length;$$('.wCount').forEach(e=>{e.textContent=n;e.classList.toggle('on',n>0)})}
const I={seat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>',fuel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M3 22h12M15 10h2a2 2 0 0 1 2 2v6a2 2 0 0 0 4 0V9l-3-3"/><path d="M6 6h6v4H6z"/></svg>',gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v10M18 7v5H6M12 12v5"/></svg>',heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg>',check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>'};
const WA_ICON='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.5.3-.7.3-1.3.2-1.5l-.8-.3zM12 2a10 10 0 0 0-8.6 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2z"/></svg>';
const url=c=>`${B}cars/${c.id}.html`;
const meta=c=>`${t('c.seater',{n:c.seats})} · ${t('cat.'+c.cat)} · ${t('fuel.'+c.fuel)} · ${t('tr.'+c.tr)}`;
/* WhatsApp messages to the owner stay in English so they are easy to read at the counter */
function waCar(c,o){o=o||{};const L=[`🚗 *Self-drive enquiry — RK Self Drive Car*`,``,`Hello! I want to rent this car:`,``,`🚘 Car: ${c.n} (${c.seats} seater, ${c.tr==='auto'?'Automatic':'Manual'})`];
 if(o.from&&o.to)L.push(`📅 Dates: ${o.from} to ${o.to} (${o.days} day${o.days>1?'s':''})`);else L.push(`📅 Dates: please share availability`);
 L.push(``,`Please share the rent and deposit. Thank you!`);return `https://wa.me/${OWNER}?text=${encodeURIComponent(L.join('\n'))}`}
function card(c){return `<article class="card rv">
 <div class="ph"><a href="${url(c)}" class="pl" aria-label="${esc(c.n)}">${ph('car:'+c.id,c.n)}</a>
 <span class="tag">${t('tag.'+c.tag)}</span><span class="seatb">${I.seat}${t('c.seater',{n:c.seats})}</span>
 <button class="heart ${wish.includes(c.id)?'on':''}" data-w="${c.id}" aria-label="${t('c.save')} ${esc(c.n)}">${I.heart}</button></div>
 <div class="cb"><div><h3><a href="${url(c)}">${esc(c.n)}</a></h3><div class="cat">${t('c.seater',{n:c.seats})} · ${t('cat.'+c.cat)} · ${t('tr.'+c.tr)}</div></div>
 <div class="specs"><span>${I.seat}${t('c.seats',{n:c.seats})}</span><span>${I.fuel}${t('fuel.'+c.fuel)}</span><span>${I.gear}${t('tr.'+c.tr)}</span></div>
 <div class="pr"><b>${t('price.req')}</b></div>
 <div class="acts"><a class="btn bl" href="${url(c)}">${t('c.details')}</a><a class="btn bo" href="${B}booking.html#${c.id}">${t('c.book')}</a><a class="btn bg wab" href="${waCar(c)}" aria-label="${t('c.waBook')}" title="${t('c.waBook')}">${WA_ICON}</a></div></div></article>`}
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
function reveal(){$$('.rv:not(.in)').forEach(el=>io.observe(el))}

/* ---------- shared UI ---------- */
document.addEventListener('click',e=>{
 const w=e.target.closest('[data-w]');if(w){e.preventDefault();const id=w.dataset.w;wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];store.set('rk_wish',wish);$$(`[data-w="${id}"]`).forEach(b=>b.classList.toggle('on',wish.includes(id)));toast(t(wish.includes(id)?'toast.saved':'toast.removed'));badge();if(PAGE==='saved')savedPage()}
 if(e.target.closest('[data-menu]')){$('#drawer').classList.add('on');document.body.style.overflow='hidden'}
 if(e.target.closest('[data-close]')){$('#drawer').classList.remove('on');document.body.style.overflow=''}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#drawer')){$('#drawer').classList.remove('on');document.body.style.overflow=''}});
const yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
const mqIn=$('#mqIn');if(mqIn)onLang(()=>{const m=t('mq').split('|');mqIn.innerHTML=[...m,...m].map(x=>`<span>${esc(x)}</span>`).join('')});
onLang(()=>$$('[data-cars]').forEach(el=>{el.innerHTML=el.dataset.cars.split(',').map(byId).filter(Boolean).map(card).join('')}));
badge();

/* ---------- auto slider ---------- */
$$('.slider').forEach(sl=>{
 const tr=sl.querySelector('.slides'),n=tr.children.length,dots=sl.querySelector('.sdots');let i=0,hold=false;
 dots.innerHTML=Array.from({length:n},(_,j)=>`<button aria-label="Slide ${j+1}" class="${j?'':'on'}" data-s="${j}"></button>`).join('');
 const go=j=>{i=(j+n)%n;tr.scrollTo({left:tr.clientWidth*i,behavior:'smooth'})};
 const syncS=()=>{i=Math.round(tr.scrollLeft/tr.clientWidth);dots.querySelectorAll('button').forEach((d,j)=>d.classList.toggle('on',j===i));[...tr.children].forEach((s,j)=>s.classList.toggle('cur',j===i))};
 tr.addEventListener('scroll',syncS,{passive:true});syncS();
 dots.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)go(+b.dataset.s)});
 sl.querySelector('.sprev').addEventListener('click',()=>go(i-1));sl.querySelector('.snext').addEventListener('click',()=>go(i+1));
 sl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(i-1);if(e.key==='ArrowRight')go(i+1)});
 ['mouseenter','touchstart','focusin'].forEach(ev=>sl.addEventListener(ev,()=>hold=true,{passive:true}));
 ['mouseleave','touchend','focusout'].forEach(ev=>sl.addEventListener(ev,()=>{setTimeout(()=>hold=false,2500)},{passive:true}));
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!hold&&!document.hidden)go(i+1)},4500);
});

/* ---------- home ---------- */
if(PAGE==='home'){
 let wi=0,ci=0,del=false;const ty=$('#typed');
 const words=()=>t('typer').split('|');
 hooks.push(()=>{wi=0;ci=0;del=false});
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)onLang(()=>{ty.textContent=words()[0]});
 else (function type(){const W=words(),w=W[wi%W.length];ci+=del?-1:1;ty.textContent=[...w].slice(0,ci).join('');let d=del?30:65;if(!del&&ci>=[...w].length){del=true;d=1700}else if(del&&ci<=0){del=false;wi=(wi+1)%W.length;d=300}setTimeout(type,d)})();
 const now=new Date(),a=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),b=new Date(now.getFullYear(),now.getMonth(),now.getDate()+2);
 $('#fFrom').value=dLocal(a);$('#fFrom').min=dLocal(now);$('#fTo').value=dLocal(b);$('#fTo').min=dLocal(now);
 $('#finder').addEventListener('submit',e=>{e.preventDefault();store.set('rk_pre',{from:$('#fFrom').value,to:$('#fTo').value});const c=$('#fType').value;location.href=`cars.html${c==='All'?'':'#'+c.toLowerCase()}`});
}

/* ---------- cars list ---------- */
if(PAGE==='cars'){
 let cat='All',q='',sort='pop',seat=0,auto=false;
 const fromHash=()=>{const h=location.hash.slice(1).toLowerCase();cat=CATS.find(c=>c.toLowerCase()===h)||'All'};
 const chips=()=>{$('#chips').innerHTML=CATS.map(c=>`<button class="chip ${c===cat?'on':''}" data-c="${c}">${t('cat.'+c)}</button>`).join('')};
 const render=()=>{let L=CARS.filter(c=>(cat==='All'||c.cat===cat)&&(c.n+' '+c.cat+' '+c.fuel+' '+t('cat.'+c.cat)).toLowerCase().includes(q)&&c.seats>=seat&&(!auto||c.tr==='auto'));
  if(sort==='az')L=[...L].sort((a,b)=>a.n.localeCompare(b.n));if(sort==='seat')L=[...L].sort((a,b)=>b.seats-a.seats);
  $('#count').textContent=L.length===1?t('cars.count1'):t('cars.count',{n:L.length});
  $('#grid').innerHTML=L.length?L.map(card).join(''):`<div class="empty">${t('cars.empty')} <button class="btn bl" id="reset" style="margin-top:12px">${t('cars.clear')}</button></div>`;
  fill();reveal()};
 fromHash();onLang(()=>{chips();render()});
 window.addEventListener('hashchange',()=>{fromHash();chips();render()});
 $('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;history.replaceState(null,'',cat==='All'?location.pathname:'#'+cat.toLowerCase());chips();render()});
 $('#q').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render()});
 $('#sort').addEventListener('change',e=>{sort=e.target.value;render()});
 $('#seat').addEventListener('change',e=>{seat=+e.target.value;render()});
 $('#auto').addEventListener('change',e=>{auto=e.target.checked;render()});
 document.addEventListener('click',e=>{if(e.target.closest('#reset')){cat='All';q='';seat=0;auto=false;$('#q').value='';$('#seat').value='0';$('#auto').checked=false;chips();render()}});
}

/* ---------- car detail ---------- */
if(PAGE==='car'){
 const c=byId(document.body.dataset.car),gal=$('#gal');
 gal.innerHTML=`<div>${ph('car:'+c.id,c.n)}</div>`;
 let cur=[];
 const draw=list=>{cur=list;gal.innerHTML=list.map((p,i)=>`<div class="pimg has zoomable" data-i="${i}"><img class="on" src="${esc(p.s)}" alt="${esc(c.n)} photo ${i+1}"></div>`).join('');
  $('#galDots').innerHTML=list.length>1?list.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join(''):'';
  $('#thumbs').style.gridTemplateColumns=`repeat(${Math.max(list.length,3)},1fr)`;
  $('#thumbs').innerHTML=list.length>1?list.map((p,i)=>`<button class="${i?'':'on'}" data-t="${i}" aria-label="Photo ${i+1}"><img src="${esc(p.s)}" alt=""></button>`).join(''):'';
  $('#gcount').textContent=`1 / ${list.length}`;$('#gcount').hidden=false;gal.scrollLeft=0};
 carPhotos(c).then(list=>{if(list.length)draw(list)});
 gal.addEventListener('click',e=>{const d=e.target.closest('[data-i]');if(d&&cur.length)lightbox(cur,+d.dataset.i,c.n)});
 const sync=()=>{const i=Math.round(gal.scrollLeft/gal.clientWidth);$$('#thumbs button').forEach((b,j)=>b.classList.toggle('on',j===i));$$('#galDots i').forEach((b,j)=>b.classList.toggle('on',j===i));if(cur.length)$('#gcount').textContent=`${i+1} / ${cur.length}`};
 gal.addEventListener('scroll',sync,{passive:true});
 $('#thumbs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)gal.scrollTo({left:gal.clientWidth*+b.dataset.t,behavior:'smooth'})});
 $('#prev').addEventListener('click',()=>gal.scrollBy({left:-gal.clientWidth,behavior:'smooth'}));
 $('#next').addEventListener('click',()=>gal.scrollBy({left:gal.clientWidth,behavior:'smooth'}));
 const now=new Date(),pre=store.get('rk_pre',{}),a=pre.from||dLocal(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)),b=pre.to||dLocal(new Date(now.getFullYear(),now.getMonth(),now.getDate()+2));
 $('#cFrom').value=a;$('#cTo').value=b;$('#cFrom').min=$('#cTo').min=dLocal(now);
 const calc=()=>{const f=new Date($('#cFrom').value+'T10:00'),to=new Date($('#cTo').value+'T10:00'),d=Math.max(1,Math.round((to-f)/86400000)||1);
  $('#cBill').innerHTML=`<div><span>${t('bill.days')}</span><span>${days(d)}</span></div><div><span>${t('bill.type')}</span><span>${t('cp.selfonly')}</span></div><div class="t"><span>${t('bill.rent')}</span><span>${t('price.req')}</span></div>`;
  store.set('rk_pre',{from:$('#cFrom').value,to:$('#cTo').value});
  const wl=$('#waCar');if(wl)wl.href=waCar(c,{from:f.toLocaleDateString('en-IN',{day:'numeric',month:'short'}),to:to.toLocaleDateString('en-IN',{day:'numeric',month:'short'}),days:d})};
 ['cFrom','cTo'].forEach(i=>$('#'+i).addEventListener('input',calc));onLang(calc);
 const sim=CARS.filter(x=>x.id!==c.id&&(x.cat===c.cat||x.seats===c.seats)).slice(0,4);
 onLang(()=>{$('#similar').innerHTML=sim.map(card).join('')});
}

/* ---------- booking ---------- */
function bookingPage(){
 const now=new Date(),pre=store.get('rk_pre',{});
 const a=pre.from?new Date(pre.from+'T10:00'):new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,10),b=pre.to?new Date(pre.to+'T10:00'):new Date(a.getTime()+86400000);
 let sel=byId(location.hash.slice(1))?location.hash.slice(1):'maruti-swift';
 const opts=()=>{const v=$('#bCar').value||sel;$('#bCar').innerHTML=CATS.slice(1).map(g=>`<optgroup label="${esc(t('cat.'+g))}">${CARS.filter(c=>c.cat===g).map(c=>`<option value="${c.id}" ${c.id===v?'selected':''}>${esc(c.n)} · ${t('c.seater',{n:c.seats})}</option>`).join('')}</optgroup>`).join('')};
 $('#bFrom').value=dtLocal(a);$('#bTo').value=dtLocal(b);$('#bFrom').min=dtLocal(now);
 const calc=()=>{const c=byId($('#bCar').value),f=new Date($('#bFrom').value),to=new Date($('#bTo').value),d=Math.max(1,Math.ceil((to-f)/86400000)||1);return{c,f,t:to,days:d}};
 let shown='';
 const bill=()=>{if(!$('#bCar'))return;const x=calc();if(shown!==x.c.id){shown=x.c.id;$('#sumImg').innerHTML=ph('car:'+x.c.id,x.c.n);fill($('#sumImg'))}$('#sumName').textContent=x.c.n;$('#sumMeta').textContent=meta(x.c);
  $('#bill').innerHTML=`<div><span>${t('bill.car')}</span><span>${esc(x.c.n)}</span></div><div><span>${t('bill.days')}</span><span>${days(x.days)}</span></div><div><span>${t('bill.type')}</span><span>${t('cp.selfonly')}</span></div><div class="t"><span>${t('bill.rent')}</span><span>${t('price.req')}</span></div>`;
  $$('.stp')[1].classList.toggle('on',!!$('#bName').value&&$('#bMob').value.length===10)};
 onLang(()=>{if($('#bCar')){opts();bill()}});
 ['bCar','bFrom','bTo','bName','bMob'].forEach(i=>$('#'+i).addEventListener('input',bill));
 $('#bCar').addEventListener('change',()=>{history.replaceState(null,'','#'+$('#bCar').value);bill()});
 $('#bMob').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,10));
 $('#bf').addEventListener('submit',e=>{e.preventDefault();
  const n=$('#bName').value.trim(),m=$('#bMob').value.trim(),x=calc();
  if(n.length<2){toast(t('bk.e.name'));$('#bName').focus();return}
  if(!/^[6-9]\d{9}$/.test(m)){toast(t('bk.e.mob'));$('#bMob').focus();return}
  if(!(x.t>x.f)){toast(t('bk.e.time'));$('#bTo').focus();return}
  const id='RK'+String(Date.now()).slice(-6),loc=$('#bLoc').value,note=$('#bNote').value.trim();
  bookings.unshift({id,n,m,car:x.c.id,cn:x.c.n,from:x.f.getTime(),to:x.t.getTime(),days:x.days,loc,at:Date.now()});store.set('rk_bookings',bookings);badge();
  const msg=[`🚗 *New Self-Drive Booking Request — RK Self Drive Car*`,``,`Hello! I want to rent a car. My details:`,``,`🆔 Request ID: ${id}`,`👤 Name: ${n}`,`📱 Mobile: +91 ${m}`,`🚘 Car: ${x.c.n} (${x.c.seats} seater)`,`📅 Pick-up: ${fmt(x.f,'en-IN')}`,`📅 Return: ${fmt(x.t,'en-IN')}`,`⏱️ ${x.days} day${x.days>1?'s':''}`,`📍 Pick-up: ${loc}`,...(note?[`📝 Note: ${note}`]:[]),``,`Please confirm availability, rent and deposit. Thank you!`].join('\n');
  const waLink=`https://wa.me/${OWNER}?text=${encodeURIComponent(msg)}`;
  let waOpened=false;try{waOpened=!!window.open(waLink,'_blank')}catch(err){}
  if(SMS_ENDPOINT){const cmsg=`Hi ${n}, thank you for choosing RK Self Drive Car! Request ${id}: ${x.c.n}, ${fmt(x.f,'en-IN')} to ${fmt(x.t,'en-IN')}. We will call you to confirm. Help: ${OWNER_TXT}`;fetch(SMS_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:'91'+m,message:cmsg,owner:OWNER,ownerMessage:msg})}).catch(()=>{})}
  $$('.stp').forEach(s=>s.classList.add('on'));
  $('#bookMain').innerHTML=`<div class="panel" style="text-align:center;max-width:620px;margin:0 auto"><div class="tick">${I.check}</div><h2 style="font-size:32px">${esc(t('bk.thanks',{name:n}))}</h2><p class="lead" style="margin:10px auto 0">${t(waOpened?'bk.open':'bk.ready',{id:esc(id)})}</p>
   <div style="border-radius:18px;overflow:hidden;margin:20px 0;aspect-ratio:17/10;position:relative">${ph('car:'+x.c.id,x.c.n)}</div>
   <div class="bill" style="text-align:left"><div><span>${t('bill.car')}</span><span>${esc(x.c.n)}</span></div><div><span>${t('cp.from')}</span><span>${fmt(x.f)}</span></div><div><span>${t('cp.to')}</span><span>${fmt(x.t)}</span></div><div><span>${t('bk.loclbl')}</span><span>${esc(loc)}</span></div><div><span>${t('bk.moblbl')}</span><span>+91 ${esc(m)}</span></div><div class="t"><span>${t('bill.rent')}</span><span>${t('price.req')}</span></div></div>
   <div class="col"><a class="btn bg" href="${waLink}">${WA_ICON} ${t(waOpened?'bk.waAgain':'bk.waSend')}</a><a class="btn bb" href="sms:+${OWNER}?body=${encodeURIComponent(msg)}">${t('bk.sms')}</a><a class="btn bl" href="tel:+${OWNER}">${t('call.num')}</a><a class="btn bl" href="saved.html">${t('bk.view')}</a></div>
   <p class="small">${t('bk.sent')}</p></div>`;
  fill($('#bookMain'));scrollTo({top:0,behavior:'smooth'});
 });
}
if(PAGE==='booking')bookingPage();

/* ---------- saved & bookings ---------- */
function savedPage(){
 const W=CARS.filter(c=>wish.includes(c.id));
 $('#bkList').innerHTML=bookings.length?bookings.map(b=>{const c=byId(b.car)||CARS[0];return`<div class="li"><a class="mini" href="cars/${c.id}.html">${ph('car:'+c.id,c.n)}</a><div style="flex:1"><b>${esc(b.cn)}</b><small>${esc(b.id)} · ${fmt(new Date(b.from))} → ${fmt(new Date(b.to))}</small><br><small>${esc(b.loc||'')}</small></div><b style="white-space:nowrap;color:var(--blue2)">${days(b.days||1)}</b></div>`}).join('')+`<button class="btn bl" id="clr">${t('sv.clear')}</button>`:`<div class="panel" style="text-align:center"><p class="lead" style="margin:0 auto 14px">${t('sv.none')}</p><a class="btn bo" href="cars.html">${t('sv.browse')}</a></div>`;
 $('#wGrid').innerHTML=W.length?W.map(card).join(''):`<div class="empty">${t('sv.wnone')}<br><a class="btn bl" style="margin-top:12px" href="cars.html">${t('sv.browse')}</a></div>`;
 fill();reveal();
 const cl=$('#clr');if(cl)cl.addEventListener('click',()=>{bookings=[];store.set('rk_bookings',[]);badge();savedPage()});
}
if(PAGE==='saved')onLang(savedPage);

/* ---------- contact ---------- */
if(PAGE==='contact'){
 $('#cMob').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,10));
 $('#cf').addEventListener('submit',e=>{e.preventDefault();const n=$('#cName').value.trim(),m=$('#cMob').value.trim(),s=$('#cSub').selectedOptions[0],tx=$('#cMsg').value.trim();
  if(n.length<2){toast(t('ct.e.name'));return}if(!/^[6-9]\d{9}$/.test(m)){toast(t('bk.e.mob'));return}
  const subj=(DICT.en[s.dataset.i18n]||s.value);
  const msg=[`💬 *New Enquiry — RK Self Drive Car*`,``,`📌 Subject: ${subj}`,`👤 Name: ${n}`,`📱 Mobile: +91 ${m}`,...(tx?[`📝 ${tx}`]:[]),``,`Please call me back. Thank you!`].join('\n');let op=false;try{op=!!window.open(`https://wa.me/${OWNER}?text=${encodeURIComponent(msg)}`,'_blank')}catch(err){}
  $('#cOut').innerHTML=`<div class="panel" style="margin-top:14px;text-align:center"><div class="tick" style="width:64px;height:64px">${I.check}</div><b>${esc(t('ct.ready',{name:n}))}</b><p class="small">${t(op?'ct.opening':'ct.tap')}</p><div class="col"><a class="btn bg" href="https://wa.me/${OWNER}?text=${encodeURIComponent(msg)}">${WA_ICON} WhatsApp</a><a class="btn bb" href="sms:+${OWNER}?body=${encodeURIComponent(msg)}">${t('bk.sms')}</a></div></div>`});
}

/* ---------- photo credits ---------- */
if(PAGE==='credits'){
 const rows=[...CARS.map(c=>['car:'+c.id,c.n,`cars/${c.id}.html`]),...Object.keys(PLACES).map(k=>['place:'+k,PLACES[k],'trips.html#'+k])];
 Promise.all(rows.map(r=>resolve(r[0]))).then(rs=>{const out=rows.map((r,i)=>[r,rs[i]]).filter(x=>x[1]&&x[1].f);
  onLang(()=>{$('#credits').innerHTML=out.length?out.map(([r,p])=>`<tr><td><a href="${r[2]}">${esc(r[1])}</a></td><td style="overflow-wrap:anywhere"><a href="${fileLink(p.f)}">${esc(p.f)}</a></td></tr>`).join(''):`<tr><td colspan="2">${t('cr.none')}</td></tr>`})});
}

fill();reveal();
}
