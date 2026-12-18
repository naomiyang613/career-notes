import Fuse from 'fuse.js';

// Small, progressive enhancements on top of fully generated HTML.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-avatar-flip]')) {
 let pinned=false, hovered=false;
 const update=()=>{const flipped=pinned||hovered;button.classList.toggle('is-flipped',flipped);button.setAttribute('aria-pressed',String(flipped));button.querySelector('.avatar-front')?.setAttribute('aria-hidden',String(flipped));button.querySelector('.avatar-back')?.setAttribute('aria-hidden',String(!flipped))};
 button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;update()}});
 button.addEventListener('pointerleave',()=>{hovered=false;update()});
 // Native button click also handles Enter and Space without custom key trapping.
 button.addEventListener('click',()=>{hovered=false;pinned=!pinned;update()});
}

type SearchProfile={slug:string;name:string;currentTitle:string;currentOrg:string;industries:string[];career:{org:string;title:string}[]};
const input=document.querySelector<HTMLInputElement>('[data-profile-search]');
const data=document.getElementById('profile-search-data');
if(input&&data){
 const profiles:SearchProfile[]=JSON.parse(data.textContent||'[]');
 const fuse=new Fuse(profiles,{keys:['name','currentTitle','currentOrg','career.org','career.title'],threshold:0.35,ignoreLocation:true});
 const filters=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-profile-filter]'));
 const cards=Array.from(document.querySelectorAll<HTMLElement>('[data-profile-slug]'));
 const empty=document.querySelector<HTMLElement>('[data-empty-search]');
 const status=document.querySelector('[data-search-status]');
 let filter='All profiles';
 const render=()=>{
  const query=input.value.trim();
  const found=(query?fuse.search(query).map(r=>r.item):profiles).filter(p=>filter==='All profiles'||p.industries.includes(filter));
  const ids=new Set(found.map(p=>p.slug));
  cards.forEach(card=>{card.hidden=!ids.has(card.dataset.profileSlug||'')});
  filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.profileFilter===filter)));
  if(empty)empty.hidden=found.length>0;
  if(status)status.textContent=`${found.length} ${found.length===1?'profile':'profiles'}${query?` matching “${query}”`:''}`;
 };
 input.addEventListener('input',render);
 filters.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.profileFilter||'All profiles';render()}));
 document.querySelector('[data-reset-search]')?.addEventListener('click',()=>{input.value='';filter='All profiles';render();input.focus()});
}

const sectionLinks=Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-section-link]'));
if('IntersectionObserver' in window&&sectionLinks.length){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;sectionLinks.forEach(link=>{if(link.dataset.sectionLink===entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}},{rootMargin:'-15% 0px -65% 0px'});
 sectionLinks.forEach(link=>{const section=document.getElementById(link.dataset.sectionLink||'');if(section)observer.observe(section)});
}
