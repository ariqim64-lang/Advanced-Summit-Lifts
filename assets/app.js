(()=>{'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)], en=document.documentElement.lang==='en', tr=(ar,eng)=>en?eng:ar, lang=en?'en':'ar', catalog=window.SUMMIT, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wa=m=>'https://wa.me/966549498219?text='+encodeURIComponent(m);
const theme=$('#theme');function updateTheme(){theme.textContent=document.documentElement.dataset.theme==='light'?'☾':'☀';theme.setAttribute('aria-pressed',String(document.documentElement.dataset.theme==='light'));} updateTheme(); theme.addEventListener('click',()=>{const v=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=v;try{localStorage.setItem('summit-theme',v)}catch{}updateTheme()});
const drawer=$('#drawer'),backdrop=$('.drawer-backdrop'),menu=$('.menu-toggle');let prevFocus;
function openDrawer(){prevFocus=document.activeElement;drawer.removeAttribute('inert');drawer.classList.add('open');backdrop.hidden=false;document.body.classList.add('drawer-open');menu.setAttribute('aria-expanded','true');$('.drawer-close').focus()}
function closeDrawer(){drawer.classList.remove('open');drawer.setAttribute('inert','');backdrop.hidden=true;document.body.classList.remove('drawer-open');menu.setAttribute('aria-expanded','false');if(prevFocus)prevFocus.focus()}
menu.addEventListener('click',()=>drawer.classList.contains('open')?closeDrawer():openDrawer());$('.drawer-close').addEventListener('click',closeDrawer);backdrop.addEventListener('click',closeDrawer);
window.addEventListener('resize',()=>{if(window.innerWidth>1250&&drawer.classList.contains('open'))closeDrawer()});
$$('.nav-expand').forEach(b=>b.addEventListener('click',()=>{const panel=b.closest('.nav-group').querySelector('.submenu');panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));b.textContent=panel.hidden?'⌄':'⌃'}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(drawer.classList.contains('open'))closeDrawer();$$('#nav .submenu').forEach(p=>{p.hidden=true;const b=p.parentElement.querySelector('.nav-expand');b.setAttribute('aria-expanded','false');b.textContent='⌄'})}if(e.key==='Tab'&&drawer.classList.contains('open')){const focusable=$$('a,button',drawer).filter(el=>el.getClientRects().length);if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();focusable[0].focus()}}});
document.addEventListener('click',e=>{if(!e.target.closest('#nav .nav-group'))$$('#nav .submenu').forEach(p=>{p.hidden=true;const b=p.parentElement.querySelector('.nav-expand');b.setAttribute('aria-expanded','false');b.textContent='⌄'})});
$('.up').addEventListener('click',()=>window.scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
// A city is carried only in the links of the current visit, never stored globally.
const cityNames={riyadh:['الرياض','Riyadh'],jeddah:['جدة','Jeddah'],dammam:['الدمام','Dammam'],makkah:['مكة المكرمة','Makkah'],tabuk:['تبوك','Tabuk'],jazan:['جازان','Jazan'],abha:['أبها','Abha'],yanbu:['ينبع','Yanbu'],rabigh:['رابغ','Rabigh']};
const cityQuery=new URLSearchParams(location.search).get('city');
const cityFromPath=location.pathname.match(/(?:^|\/)\s*(?:en-)?city-([a-z]+)(?:-(?:scissor|boom|forklift|scissor-platform|articulating-boom))?\.html$/);
const cityPair=Object.values(cityNames).find(pair=>pair.includes(cityQuery))||(cityFromPath&&cityNames[cityFromPath[1]]);
if(cityPair){
 const city=cityPair[en?1:0], main=$('main');
 const equipmentPath=/^(?:en-)?(?:scissor-platform|articulating-boom|scissor|boom|forklift)(?:-\d+(?:m|t))?\.html$/;
 $$('a[href]',main).forEach(a=>{
  const href=a.getAttribute('href');
  if(href.startsWith('https://wa.me/966549498219?')){
   const u=new URL(href),message=u.searchParams.get('text');
   if(message&&!cityPair.some(name=>message.includes(name))){u.searchParams.set('text',message+'\n'+tr('المدينة: ','City: ')+city);a.href=u.href;}
  }else{
   const u=new URL(href,location.href),file=u.pathname.split('/').pop();
   if(u.origin===location.origin&&(equipmentPath.test(file)||/^(?:en-)?order\.html$/.test(file))){u.searchParams.set('city',city);a.href=u.href;}
  }
 });
 $$('.equipment-card',main).forEach(card=>{
  const details=$('a.card-details',card),heading=$('h3',card);if(!details||!heading)return;
  const file=new URL(details.href,location.href).pathname.split('/').pop();
  if(equipmentPath.test(file)&&/-\d+(?:m|t)\.html$/.test(file))heading.textContent+=tr(' في ',' in ')+city;
 });
 // Keep city context when the visitor switches language on an equipment page.
 if(equipmentPath.test(location.pathname.split('/').pop())) $$('a.lang[href]').forEach(a=>{
  const raw=a.getAttribute('href');if(!raw)return;
  const u=new URL(raw,location.href);u.searchParams.set('city',cityPair[en?0:1]);a.href=u.href;
 });
}
// Every company WhatsApp action reflects its own card or the current page.
const pageFile=location.pathname.split('/').pop()||'index.html';
const equipmentMatch=pageFile.match(/^(?:en-)?(scissor-platform|articulating-boom|scissor|boom|forklift)(?:-(\d+)(?:m|t))?\.html$/);
const serviceMatch=pageFile.match(/^(?:en-)?city-[a-z]+-(scissor-platform|articulating-boom|scissor|boom|forklift)\.html$/);
const originalWhatsApp=new WeakMap();
function refreshWhatsApp(){
 const params=new URLSearchParams(location.search),quote=$('#quote-form');
 const currentType=quote?$('#type').value:(equipmentMatch?.[1]||serviceMatch?.[1]);
 const currentSize=quote?$('#size').value:equipmentMatch?.[2];
 const currentCity=quote?$('#city').value:(cityPair?cityPair[en?1:0]:'');
 $$('a[href^="https://wa.me/966549498219"]').forEach(a=>{
  if(!originalWhatsApp.has(a))originalWhatsApp.set(a,a.href);
  const card=a.closest('.equipment-card'),order=card&&$$('a[href]',card).find(link=>/order\.html\?/.test(link.getAttribute('href')));
  const cardParams=order?new URL(order.href,location.href).searchParams:null;
  const type=catalog.types.find(t=>t.id===(cardParams?.get('type')||currentType));
  const size=cardParams?.get('size')||currentSize,city=cardParams?.get('city')||currentCity;
  if(!type&&!city){a.href=originalWhatsApp.get(a);return;}
  const lines=[tr('السلام عليكم ورحمة الله وبركاته،','Hello,'),tr('تواصلت معكم عبر الموقع الإلكتروني لمؤسسة رافعات القمة المتقدمة، وأرغب في الاستفسار عن ','I am contacting you through the Advanced Summit Lifts Establishment website to inquire about ')+(type?tr('تأجير ','renting ')+type[lang]:tr('خدمات تأجير معدات الرفع والنقل والمناولة','lifting and material handling equipment rental'))+'.'];
  if(type&&size&&type.sizes.map(String).includes(String(size)))lines.push((type.id==='forklift'?tr('الحمولة المطلوبة: ','Requested capacity: '):tr('المقاس المطلوب: ','Requested size: '))+size+' '+(en?type.unitEn:type.unitAr)+'.');
  if(city)lines.push(tr('المدينة: ','City: ')+city);
  lines.push(tr('أرجو التكرم بتزويدي بتفاصيل الأسعار والتوفر وخيارات التأجير وإمكانية التوصيل إلى موقع المشروع.','I would appreciate details about availability, rental rates, flexible rental periods and delivery to the project site.'),tr('شاكرين لكم حسن تعاونكم، ونتطلع إلى التعامل معكم.','Thank you for your assistance. I look forward to working with you.'));
  a.href=wa(lines.join('\n'));
 });
}
queueMicrotask(refreshWhatsApp);
const quoteForLinks=$('#quote-form');if(quoteForLinks){quoteForLinks.addEventListener('input',refreshWhatsApp);quoteForLinks.addEventListener('change',refreshWhatsApp);}
// Every detail card uses its existing details link; other controls remain independent.
const detailLinks=new Map();
$$('main article').forEach(card=>{const link=$$('a[href]',card).find(a=>['التفاصيل','عرض التفاصيل','Details','View details','Explore'].includes(a.textContent.trim()));if(link){detailLinks.set(card,link);card.classList.add('detail-card')}});
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const target=e.target;if(!(target instanceof Element)||target.closest('a,button,input,select,textarea,label,summary,[role="button"],[contenteditable="true"]'))return;const card=target.closest('.detail-card');const link=detailLinks.get(card);if(!link||window.getSelection()?.toString())return;link.click()});

if(matchMedia('(pointer:fine)').matches&&!reduce)$$('.feature,.equipment-card,.info-card,.hero').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);el.style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`)}));
if('IntersectionObserver'in window&&!reduce){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');io.unobserve(e.target)}}),{threshold:.12});$$('.revealable').forEach(el=>io.observe(el));const bg=new IntersectionObserver(entries=>entries.forEach(e=>e.target.style.animationPlayState=e.isIntersecting?'running':'paused'));$$('.hero-bg,.gold-divider').forEach(el=>bg.observe(el));const counter=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;counter.unobserve(e.target);const el=e.target,end=Number(el.dataset.count),start=performance.now();function step(now){const f=Math.min((now-start)/1050,1);el.textContent=Math.round(end*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(step)}requestAnimationFrame(step)}),{threshold:.5});$$('[data-count]').forEach(el=>counter.observe(el))}
$$('dialog .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
const lightbox=$('#lightbox'),lightImg=$('img',lightbox),lightCap=$('p',lightbox);let images=[],imgIndex=0;function showImg(){const b=images[imgIndex];lightImg.src=b.dataset.lightbox;lightImg.alt=b.dataset.caption||'';lightCap.textContent=b.dataset.caption||''}$$('[data-lightbox]').forEach(b=>b.addEventListener('click',()=>{images=$$('[data-lightbox]').filter(x=>x.getClientRects().length&&Boolean(x.closest('.cert'))===Boolean(b.closest('.cert')));imgIndex=images.indexOf(b);showImg();lightbox.showModal()}));const next=document.createElement('button'),prev=document.createElement('button'),controls=document.createElement('div');controls.className='actions';next.className=prev.className='btn secondary';next.textContent=tr('التالي','Next');prev.textContent=tr('السابق','Previous');function shift(n){if(images.length){imgIndex=(imgIndex+n+images.length)%images.length;showImg()}}next.addEventListener('click',()=>shift(1));prev.addEventListener('click',()=>shift(-1));controls.append(prev,next);lightbox.append(controls);lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowRight')shift(en?1:-1);if(e.key==='ArrowLeft')shift(en?-1:1)});
$$('[data-gallery-filter]').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.galleryFilter;let n=0;$$('[data-gallery-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$$('.gallery-item').forEach(x=>{x.hidden=!(f==='all'||x.dataset.kind===f||x.dataset.bg===f);if(!x.hidden)n++});$('#gallery-empty').hidden=n!==0}));
$$('.video-play').forEach(b=>b.addEventListener('click',()=>{const frame=b.parentElement,iframe=$('iframe',frame);iframe.src=iframe.dataset.src+'?autoplay=1&rel=0';frame.classList.add('playing');b.hidden=true}));
const search=$('#site-search'),results=$('#search-results'),sd=$('#search-dialog');
function normalize(s){return s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/[ً-ْ]/g,'').replace(/ليفت/g,'لفت').replace(/(بوم|مان|سيزر)\s*لفت/g,'$1لفت').replace(/(?:رافعه|رافعات|روافع)\s+شوكيه/g,'رافعهشوكيه').replace(/(?:رافعه|رافعات|روافع)\s+مقصيه/g,'رافعهمقصيه').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim()}
const searchAliases=[
 {pattern:/بوم\s*ل(?:ي)?فت/g, names:['بوم ليفت','بومليفت']},
 {pattern:/مان\s*ل(?:ي)?فت/g, names:['مان ليفت','مانليفت']},
 {pattern:/سيزر\s*ل(?:ي)?فت/g, names:['سيزر ليفت','سيزرليفت']},
 {pattern:/(?:رافعة|رافعات|روافع) شوكية/g, names:['رافعة شوكية','روافع شوكية','رافعات شوكية']},
 {pattern:/(?:رافعة|رافعات|روافع) مقصية/g, names:['رافعة مقصية','رافعات مقصية']}
];
function searchSite(){const query=normalize(search.value),terms=query.split(/\s+/).filter(Boolean);let matches=Object.entries(catalog.pages).filter(([file,p])=>p.lang===lang&&!p.noindex&&terms.every(w=>normalize(p.title+' '+p.desc+' '+file).includes(w)));const equipmentQuery=/(?:بوملفت|مانلفت|سيزرلفت|رافعهشوكيه|رافعهمقصيه)/.test(query);if(!equipmentQuery)matches=matches.slice(0,20);results.replaceChildren();for(const [file,p] of matches){const variants=[{title:p.title,desc:p.desc}];if(equipmentQuery&&lang==='ar'){for(const alias of searchAliases){if(!alias.names.some(name=>query.includes(normalize(name))))continue;for(const name of alias.names){const title=p.title.replace(alias.pattern,name),desc=p.desc.replace(alias.pattern,name);if(!variants.some(v=>v.title===title&&v.desc===desc))variants.push({title,desc})}}}for(const variant of variants){const a=document.createElement('a');a.href=file;const b=document.createElement('b');b.textContent=variant.title;const small=document.createElement('small');small.textContent=variant.desc.slice(0,110);a.append(b,small);results.append(a)}}if(!matches.length){const p=document.createElement('p');p.textContent=tr('لم نجد نتائج. جرّب اسم المعدة أو المدينة.','No results. Try equipment or city name.');results.append(p)}}search.addEventListener('input',searchSite);$('.search-open').addEventListener('click',()=>{searchSite();sd.showModal();search.focus()});
const form=$('#quote-form');if(form){const type=$('#type'),size=$('#size'),capacity=$('#capacity'),capField=$('#capacity-field'),params=new URLSearchParams(location.search);function fillSizes(pref=''){const t=catalog.types.find(x=>x.id===type.value);size.replaceChildren(new Option(tr('اختر المقاس','Select size'),''));size.disabled=!t||!t.sizes.length;size.required=Boolean(t&&t.sizes.length);capField.hidden=true;capacity.required=false;capacity.disabled=true;if(t){for(const n of t.sizes)size.add(new Option(`${n} ${en?t.unitEn:t.unitAr}`,String(n)));if(t.sizes.map(String).includes(pref))size.value=pref}}type.addEventListener('change',()=>fillSizes());if(catalog.types.some(t=>t.id===params.get('type')))type.value=params.get('type');fillSizes(params.get('size')||'');if(params.get('city'))$('#city').value=params.get('city').slice(0,150);form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const f=new FormData(form),t=catalog.types.find(x=>x.id===f.get('type'));if(!t)return;const phone=String(f.get('phone')).trim();if(phone.replace(/\D/g,'').length<7){$('#phone').setCustomValidity(tr('أدخل رقم هاتف صحيحًا','Enter a valid phone number'));$('#phone').reportValidity();return}const m=[tr('السلام عليكم ورحمة الله وبركاته، تواصلت معكم عبر الموقع الإلكتروني لمؤسسة رافعات القمة المتقدمة، وأرغب في طلب تأجير المعدة التالية والاستفسار عن الأسعار والتوفر وإمكانية التوصيل إلى موقع المشروع.','Hello, I am contacting you through the Advanced Summit Lifts Establishment website to request equipment rental and inquire about pricing, availability and delivery to my project site.'),tr('نوع المعدة: ','Equipment: ')+t[lang],tr('المقاس / الحمولة: ','Size / capacity: ')+f.get('size')+' '+(en?t.unitEn:t.unitAr),tr('المدينة / الموقع: ','City / site: ')+f.get('city'),tr('المدة: ','Period: ')+f.get('period'),tr('الجوال: ','Phone: ')+phone,tr('ملاحظات: ','Notes: ')+(f.get('notes')||tr('لا يوجد','None')),tr('شاكرين لكم حسن تعاونكم، ونتطلع إلى التعامل معكم.','Thank you for your assistance. I look forward to working with you.')].join('\n');$('#form-status').textContent=tr('تم تجهيز الرسالة. أرسلها داخل واتساب لإكمال الطلب.','Message prepared. Send it in WhatsApp to complete the request.');window.open(wa(m),'_blank','noopener,noreferrer')});$('#phone').addEventListener('input',e=>e.target.setCustomValidity(''))}
const ca=$('#compare-a'),cb=$('#compare-b');if(ca&&cb){const options=catalog.types.flatMap(t=>t.sizes.length?t.sizes.map(n=>({t,n,label:`${t[lang]} ${n} ${en?t.unitEn:t.unitAr}`})):[{t,n:null,label:t[lang]}]);for(const s of [ca,cb])options.forEach((o,i)=>s.add(new Option(o.label,String(i))));cb.value='8';function compare(){const a=options[Number(ca.value)],b=options[Number(cb.value)],rows=[[tr('الفئة','Category'),a.t[lang],b.t[lang]],[tr('المقاس المطلوب','Requested size'),a.n?`${a.n} ${en?a.t.unitEn:a.t.unitAr}`:tr('حسب الحمولة','By capacity'),b.n?`${b.n} ${en?b.t.unitEn:b.t.unitAr}`:tr('حسب الحمولة','By capacity')],[tr('الاستخدام','Application'),en?a.t.usesEn:a.t.usesAr,en?b.t.usesEn:b.t.usesAr],[tr('الحمولة والتشغيل','Load and power'),tr('يؤكد حسب الطراز','Confirmed by model'),tr('يؤكد حسب الطراز','Confirmed by model')]];const wrap=document.createElement('div'),tab=document.createElement('table'),thead=document.createElement('thead'),hr=document.createElement('tr'),tbody=document.createElement('tbody');wrap.className='table-scroll';[tr('المواصفة','Specification'),a.label,b.label].forEach(v=>{const th=document.createElement('th');th.textContent=v;hr.append(th)});thead.append(hr);rows.forEach(r=>{const row=document.createElement('tr');r.forEach((v,i)=>{const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';td.textContent=v;row.append(td)});tbody.append(row)});tab.append(thead,tbody);wrap.append(tab);$('#comparison').replaceChildren(wrap)}ca.addEventListener('change',compare);cb.addEventListener('change',compare);compare()}
let deferred=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});$$('.install').forEach(b=>b.addEventListener('click',async()=>{if(deferred){await deferred.prompt();deferred=null}else $('#install-dialog').showModal()}));function hideInstall(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$$('.install').forEach(b=>b.hidden=true)}hideInstall();window.addEventListener('appinstalled',()=>$$('.install').forEach(b=>b.hidden=true));if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
