/* ROUTING-001 route-resolver:start
   Hosting-independent route resolution for the MOLINA static site. Resolves the current page the same way on
   GitHub Pages (/repo/contact.html, /repo/), Cloudflare Pages (/contact, /) and any static host, including the
   /es/ and /ru/ locale directories. It never changes the browser URL. Defined once (idempotent); every consumer
   script carries this prelude so load order does not matter. */
(function (w) {
  if (w.MolinaRoute) return;
  var LOCALES = ['es', 'ru'];
  function pathOf(input) {
    var p = input && typeof input === 'object' && 'pathname' in input ? input.pathname : String(input == null ? '' : input);
    var cut = p.search(/[?#]/);
    if (cut >= 0) p = p.slice(0, cut);
    try { p = decodeURIComponent(p); } catch (e) { /* keep the raw path */ }
    return p;
  }
  /* "contact" -> "contact.html", "contact.html" -> "contact.html", "" (directory) -> "index.html" */
  function pageOf(input) {
    var p = pathOf(input), s = p.slice(p.lastIndexOf('/') + 1);
    if (!s) return 'index.html';
    return s.indexOf('.') < 0 ? s + '.html' : s;
  }
  function dirOf(input) {
    var p = pathOf(input);
    return p.slice(0, p.lastIndexOf('/') + 1);
  }
  function localeOf(input) {
    var parts = dirOf(input).split('/');
    for (var i = 0; i < parts.length; i++) if (LOCALES.indexOf(parts[i]) >= 0) return parts[i];
    return null;
  }
  function resolve(href) {
    try { return new URL(href, w.location.href); } catch (e) { return null; }
  }
  var route = {
    version: 'ROUTING-001',
    get page() { return pageOf(w.location.pathname); },
    get dir() { return dirOf(w.location.pathname); },
    get locale() { return localeOf(w.location.pathname); },
    pageOf: pageOf,
    dirOf: dirOf,
    localeOf: localeOf,
    /* true when the current page is the given page name or relative href ("contact.html", "contact", "x.html#a") */
    is: function (name) { return pageOf(w.location.pathname) === pageOf(name); },
    /* true when href points at the current document (same origin, same directory, same page; query/hash ignored) */
    same: function (href) {
      var u = resolve(href);
      return !!u && u.origin === w.location.origin && dirOf(u) === dirOf(w.location.pathname) && pageOf(u) === pageOf(w.location.pathname);
    }
  };
  try { Object.defineProperty(w, 'MolinaRoute', { value: route, configurable: false, writable: false }); }
  catch (e) { w.MolinaRoute = route; }
})(window);
/* ROUTING-001 route-resolver:end */
/* Global Lead Forms — approved MOLINA composition. Prototype: no transmission or storage. */
(()=>{
'use strict';
const main=document.querySelector('main');if(!main)return;
const page=MolinaRoute.page;
// AGENTS-FORM-001: directory has direct contact actions, not a global inquiry form.
if(page==='agents.html'||main.classList.contains('agents-directory'))return;
// Hydrate the renderer-owned enquiry placeholder in place instead of appending a duplicate.
// Keep its static contact fallback when JS is unavailable. Use the same Luxury Portrait
// component as other pages; the preview submit handler never transmits or stores data.
const projectEnquiry=/^development-[a-z0-9-]+\.html$/.test(page)&&
   main.dataset.templateId==='TPL-05-VICEROY-INFORMATION'&&main.dataset.templateVersion==='2'
   ?main.querySelector(':scope > #final-enquiry[data-template-component="final-enquiry"]'):null;
if(projectEnquiry?.querySelector('[data-mol-lead-form]'))return;
const portraitUrl=new URL('https://media.molinagroup.co/agents/katya-molina/katya-molina-portrait.d2b877ed10241791.jpg',document.currentScript.src).href;
const yachtMode=main.dataset.yachtMode;
const isProperty=/^property-.*\.html$/.test(page);
const isProject=/^development-.*\.html$/.test(page)&&!['development-marketing.html'].includes(page);
const isLanding=/^landing-viceroy-/.test(page);
const isYachtDetail=['yacht-details.html','yacht-charter-details.html','yacht-flybridge.html','yacht-sport.html'].includes(page);
const servicePages=['developer-representation.html','development-marketing.html','sales-team-management.html','realtor-collaborations.html','luxury-brand-partnerships.html','partnerships.html'];
const isMedia=main.hasAttribute('data-media-kind');
const supported=['blog.html','articles.html','videos.html','index.html','contact.html','about.html','agent-hybrid.html','real-estate.html','buy.html','rent.html','commercial.html','sell.html','developments.html','yachting.html','yachts-for-sale.html','yacht-charter.html','investments.html','private-client.html','academy.html',...servicePages];
if(!isProperty&&!isProject&&!isLanding&&!isYachtDetail&&!isMedia&&!supported.includes(page))return;
const title=main.querySelector('h1')?.textContent.trim()||document.title.split('|')[0].trim();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const general=['Buy real estate','Rent real estate','Sell a property','New developments','Yachts','Investments','Private consultation','Business partnerships','Other'];
const propertyTypes=['Condo','Single Family Home','Townhouse','Commercial','Other'];
const input=(label,key,type='text',placeholder='',extra='')=>'<label>'+esc(label)+'<input data-lead-field="'+key+'" type="'+type+'" placeholder="'+esc(placeholder)+'" '+extra+'></label>';
const select=(label,key,options,required=false)=>'<label>'+esc(label)+(required?' *':'')+'<select data-lead-field="'+key+'" '+(required?'required':'')+'><option value="">Select an option</option>'+options.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label>';
const budget=(label='Budget')=>input(label,'budget','text','Preferred price range');
let interests=general,extra='',heading="Let's find your next opportunity.",context='';
if(isMedia){context=title;heading='Discuss this topic with us.';const topic=main.dataset.mediaTopic;interests=topic==='Yachting'?['Buy a yacht','Sell a yacht','Yacht charter','Private consultation']:topic==='Investments'?['Investment opportunities','Private consultation']:topic==='New Developments'?['Pricing and availability','Residence information','Private consultation']:['Property information','Buy real estate','Rent real estate','Private consultation'];}
else if(isProperty){interests=['Property information','Schedule a tour','Similar properties','Private consultation'];context=title;heading='Discuss this property.';}
else if(isProject||isLanding||page==='developments.html'){interests=['Pricing and availability','Floor plans','Residence information','Private presentation','Other developments'];extra=budget()+input('Residence type','residence','text','Preferred number of bedrooms');if(isProject||isLanding)context=title;else extra=input('Project or preferred location','location')+extra;heading='Explore new developments.';}
else if(page==='commercial.html'){interests=['Find a commercial property','Schedule a tour','Private consultation'];extra=budget('Budget')+input('Preferred location','location','text','City or neighborhood');heading='Explore commercial opportunities.';}
else if(page==='buy.html'||page==='rent.html'){const rent=page==='rent.html';interests=rent?['Find a rental','Schedule a tour','Private consultation']:['Find a property','Schedule a tour','Private consultation'];extra=select('Property type','propertyType',propertyTypes)+budget(rent?'Monthly budget':'Budget')+input('Preferred location','location','text','City or neighborhood')+input('Bedrooms','bedrooms','number','','min="0" step="1"')+(rent?input('Move-in date','moveIn','date'):'');heading=rent?'Find your next rental.':'Find your next home.';}
else if(page==='sell.html'){interests=['Property valuation','Sell my property','Private consultation'];extra=input('Property address','address','text','Street address')+select('Property type','propertyType',propertyTypes)+select('Selling timeline','timeline',['As soon as possible','Within 3 months','Within 6 months','Just exploring']);heading='Plan your next move.';}
else if(page==='yacht-charter.html'||yachtMode==='charter-detail'){interests=['Private yacht charter','Charter information','Private consultation'];extra=input('Preferred destination','location')+input('Charter start date','start','date')+input('Charter end date','end','date')+input('Duration','duration','text','Preferred duration')+input('Guests','guests','number','','min="1" step="1"')+budget();heading='Plan your time on the water.';if(yachtMode==='charter-detail')context=title;}
else if(page==='yachting.html'||page==='yachts-for-sale.html'||isYachtDetail){interests=['Buy a yacht','Sell a yacht','Yacht charter','Private consultation'];extra=select('Yacht type','yachtType',['Motor yacht','Sailing yacht','Other'])+budget()+input('Preferred yacht length','length','text','Length in feet');heading='Explore your next yacht.';if(isYachtDetail)context=title;if(yachtMode==='sale-detail')heading='Discuss your next yacht.';}
else if(page==='investments.html'){interests=['Land','Off-market','Joint ventures'];extra=budget('Investment budget');heading='Discuss an investment opportunity.';}
else if(page==='private-client.html'){interests=['Personal consultations','Curated opportunities'];extra='';heading='Request a private consultation.';}
else if(page==='partnerships.html'){interests=['Developer Representation','Development Marketing','Sales Team Management','Realtor Collaborations','Luxury Brand Partnerships','Content & Media','Media Kit'];extra=input('Company or project name','company');heading='Discuss a partnership.';}
else if(servicePages.includes(page)){interests=['Discuss a project','Request service information','Business partnership'];extra=input('Company or project name','company');context=title;}
else if(page==='academy.html'){interests=['Academy information','Training opportunities','Private consultation'];}
else if(page==='real-estate.html'){interests=general.slice(0,4).concat('Private consultation');}
else if(page==='agent-hybrid.html'){interests=general;heading='Speak with Katya Molina.';}
function form(id,compact=false){return '<form class="mol-lead-form" id="'+id+'" data-mol-lead-form><h3 class="mol-type-h3">Request information</h3>'+(context?'<p class="mol-lead-context">'+esc(context)+'</p>':'')+'<div class="mol-lead-fields">'+input('Full name *','fullName','text','Your name','required autocomplete="name"')+input('Email *','email','email','Email address','required autocomplete="email"')+input('Phone','phone','tel','+1 Phone number','autocomplete="tel"')+(main.dataset.yachtInquiry==='compact'?'':select("I'm interested in",'interest',interests,true)+(compact?'':extra))+'<label>Message<textarea data-lead-field="message" rows="4" placeholder="Tell us about your requirements"></textarea></label><label class="mol-lead-consent"><input type="checkbox" required><span>I agree to the Privacy Policy (preview only).</span></label></div><button class="btn mol-lead-submit" type="submit" disabled>Submit request</button><p class="mol-lead-status form-result" role="status">Design preview only. No information is collected or sent.</p></form>'}
function section(id='final-enquiry'){const s=document.createElement('section');s.className='mol-lead-section';s.id=id;s.innerHTML='<div class="mol-lead-inner"><div class="mol-lead-advisor"><span class="eyebrow">PERSONAL ADVISORY</span><h2>'+esc(heading)+'</h2><p>Personal guidance at every step of your journey.</p><img class="mol-lead-portrait" src="'+portraitUrl+'" alt="Katya Molina" loading="lazy" decoding="async"><div class="mol-lead-identity"><h3>Katya Molina</h3><p>Real Estate Advisor</p><p class="mol-lead-license">License ID: 3388141</p><div class="mol-lead-contacts"><a href="tel:+19176759832">+1 (917) 675-9832</a><a href="mailto:miami@katyamolinarealty.com">miami@katyamolinarealty.com</a></div></div></div>'+form(id+'-form')+'</div>';return s}
const target=section();
if(projectEnquiry){target.dataset.templateComponent='final-enquiry';target.dataset.componentState='preview-form';target.dataset.projectRoute=page;}
if(isMedia){target.dataset.contentId=main.dataset.mediaId;target.dataset.contentKind=main.dataset.mediaKind;target.dataset.contentTopic=main.dataset.mediaTopic;target.dataset.contentTitle=title;}
/* Approved site-wide Luxury Portrait layout for full inquiry sections. */
{
  target.classList.add('mol-lead-luxury');
  const inner=target.querySelector('.mol-lead-inner'),advisor=target.querySelector('.mol-lead-advisor'),formEl=target.querySelector('.mol-lead-form');
  const eyebrow=advisor.querySelector('.eyebrow'),headingEl=advisor.querySelector('h2'),description=advisor.querySelector('p');
  const intro=document.createElement('div');intro.className='mol-lead-luxury-intro';
  intro.append(eyebrow,headingEl,description);
  description.textContent='Leave your contact details and discover opportunities tailored to your needs.';
  formEl.querySelector('h3').replaceWith(intro);
  inner.prepend(formEl);
}
const previous=projectEnquiry||(isProperty||isLanding?main.querySelector('section#contact'):page==='contact.html'?main.querySelector('#contact-inquiry')||main.querySelector(':scope > .section'):page==='yacht-charter.html'?main.querySelector('#charter-inquiry'):null);
if(previous){const oldId=previous.id; if(oldId&&oldId!=='final-enquiry')target.dataset.previousId=oldId; if(isProperty){const credit=previous.querySelector('.campaign-note');const back=previous.querySelector('a[href="buy.html"],a[href="rent.html"]');if(credit||back){const bottom=document.createElement('div');bottom.className='mol-lead-disclosure';if(credit)bottom.append(credit.cloneNode(true));if(back)bottom.append(back.cloneNode(true));target.append(bottom)}}if(page==='contact.html'){const address=document.createElement('p');address.className='mol-lead-office';address.textContent='1801 NE 123rd St, Suite 309, North Miami';target.querySelector('.mol-lead-contacts').append(address)}previous.replaceWith(target);}
else {if(page!=='index.html'){const old=main.querySelector('section.quick-inquiry');if(old)old.remove();}main.append(target)}
if(page==='landing-viceroy-conversion.html'){const top=main.querySelector('form#enquiry');if(top){const holder=document.createElement('div');holder.innerHTML=form('enquiry',true);top.replaceWith(holder.firstElementChild)}}

/* Remove the redundant consultation banner only after the full enquiry form exists. */
if(main.querySelector('#final-enquiry [data-mol-lead-form]')){
 const labels=new Set(["private consultation","consulta privada","персональная консультация"]),headings=new Set(["let’s explore your next opportunity.","let's explore your next opportunity.","exploremos tu próxima oportunidad.","давайте рассмотрим вашу следующую возможность."]);
 for(const cta of main.querySelectorAll('section.cta')){
  const label=cta.querySelector('.eyebrow')?.textContent.trim().toLowerCase();
  const heading=cta.querySelector('h2')?.textContent.trim().toLowerCase();
  if(labels.has(label)&&headings.has(heading))cta.remove();
 }
}
const oldIds=new Set(['quick-inquiry','charter-inquiry','contact-inquiry','contact','final-enquiry']);if(page==='index.html')oldIds.delete('quick-inquiry');if(main.querySelector('#contact'))oldIds.delete('contact');
main.querySelectorAll('a[href]').forEach(a=>{const href=a.getAttribute('href');const label=a.textContent.trim();if((href.startsWith('#')&&oldIds.has(href.slice(1)))||(href==='contact.html'&&/contact|consult|inquir|request|discuss|get in touch/i.test(label)))a.setAttribute('href','#final-enquiry')});
/* Retain home valuation teaser, passing address into the main form locally. */
if(page==='index.html'){const quick=main.querySelector('form.quick-form');if(quick){quick.addEventListener('submit',e=>{e.preventDefault();const address=quick.querySelector('input')?.value.trim();const interest=target.querySelector('[data-lead-field="interest"]');const msg=target.querySelector('[data-lead-field="message"]');if(interest)interest.value='Sell a property';if(msg&&address)msg.value='Property valuation request: '+address;target.scrollIntoView({behavior:'smooth'});target.querySelector('[data-lead-field="fullName"]')?.focus({preventScroll:true});const status=quick.querySelector('.form-result');if(status)status.textContent='Continue with your contact details below.'});const b=quick.querySelector('button');if(b)b.textContent='Submit';}}
main.querySelectorAll('[data-mol-lead-form]').forEach(f=>{f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}const start=f.querySelector('[data-lead-field="start"]'),end=f.querySelector('[data-lead-field="end"]');if(start?.value&&end?.value&&end.value<start.value){end.setCustomValidity('End date must be on or after start date.');end.reportValidity();return}f.reset();f.querySelector('.mol-lead-status').textContent='Preview complete. No information was collected or sent.'});f.querySelector('[data-lead-field="end"]')?.addEventListener('input',e=>e.target.setCustomValidity(''));f.querySelector('[data-lead-field="start"]')?.addEventListener('input',()=>f.querySelector('[data-lead-field="end"]')?.setCustomValidity(''));f.querySelector('button[type="submit"]').disabled=false});
main.querySelectorAll('[data-service-interest]').forEach(a=>a.addEventListener('click',()=>{const field=target.querySelector('[data-lead-field="interest"]');if(field)field.value=a.dataset.serviceInterest}));
const hash=location.hash.slice(1);if(oldIds.has(hash)&&(hash!=='final-enquiry'||projectEnquiry))requestAnimationFrame(()=>target.scrollIntoView());
})();
