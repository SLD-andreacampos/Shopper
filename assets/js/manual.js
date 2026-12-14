const q=document.querySelector('#search');
if(q){
  q.addEventListener('input',e=>{
    const s=e.target.value.toLowerCase();
    document.querySelectorAll('.nav a,.module-card').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(s));
  });
}

const faqSearch=document.querySelector('[data-faq-search]');
const faqItems=[...document.querySelectorAll('[data-faq-item]')];
const faqGroups=[...document.querySelectorAll('[data-faq-group]')];
const faqCount=document.querySelector('[data-faq-count]');
const faqEmpty=document.querySelector('[data-faq-empty]');
const faqButtons=[...document.querySelectorAll('[data-faq-category]')];
let faqCategory='all';
const normalizeFaq=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filterFaq(){
  const term=normalizeFaq(faqSearch?.value||'').trim();
  let visible=0;
  faqItems.forEach(item=>{
    const categoryOk=faqCategory==='all'||item.dataset.category===faqCategory;
    const textOk=!term||normalizeFaq(item.textContent).includes(term);
    item.hidden=!(categoryOk&&textOk);
    if(!item.hidden)visible++;
  });
  faqGroups.forEach(group=>group.hidden=![...group.querySelectorAll('[data-faq-item]')].some(item=>!item.hidden));
  if(faqCount)faqCount.textContent=`${visible} ${visible===1?'respuesta':'respuestas'}`;
  if(faqEmpty)faqEmpty.hidden=visible!==0;
}
faqSearch?.addEventListener('input',filterFaq);
faqButtons.forEach(button=>button.addEventListener('click',()=>{
  faqCategory=button.dataset.faqCategory;
  faqButtons.forEach(item=>item.classList.toggle('active',item===button));
  filterFaq();
}));
if(faqItems.length)filterFaq();

const sidebar=document.querySelector('.sidebar');
document.querySelector('.menu-btn')?.addEventListener('click',()=>sidebar?.classList.toggle('open'));
addEventListener('keydown',e=>{
  if(e.key==='/'&&!/input/i.test(document.activeElement.tagName)){
    e.preventDefault();
    q?.focus();
  }
});

document.querySelectorAll('[data-video-time]').forEach(button=>button.addEventListener('click',()=>{
  const wrapper=button.closest('[data-video-chapters]');
  const video=wrapper?.querySelector('video');
  const time=Number(button.dataset.videoTime);
  if(!video||!Number.isFinite(time))return;
  video.currentTime=time;
  video.play().catch(()=>{});
  wrapper.querySelectorAll('[data-video-time]').forEach(item=>item.classList.toggle('active',item===button));
  video.scrollIntoView({behavior:'smooth',block:'center'});
}));

const article=document.querySelector('article');
const headings=article?[...article.querySelectorAll(':scope > h2, :scope > section[data-nav-section] > h2')]:[];
if(article&&headings.length){
  const used=new Set();
  const slugify=text=>{
    const base=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'seccion';
    let slug=base;
    let suffix=2;
    while(used.has(slug)||document.getElementById(slug)) slug=`${base}-${suffix++}`;
    used.add(slug);
    return slug;
  };
  const sections=headings.map(heading=>({
    heading,
    target:heading.parentElement.matches('section[id]')?heading.parentElement:heading
  }));
  sections.forEach(({heading,target})=>{if(!target.id)target.id=slugify(heading.textContent.trim())});

  const links=sections.map(({heading,target})=>`<li><a href="#${target.id}">${heading.textContent.trim()}</a></li>`).join('');
  const sectionNav=document.createElement('nav');
  sectionNav.className='section-nav';
  sectionNav.setAttribute('aria-label','Contenido de este módulo');
  sectionNav.innerHTML=`<strong>En este módulo</strong><ol>${links}</ol>`;
  const introCard=article.querySelector(':scope > .card');
  const lede=article.querySelector(':scope > .lede');
  (introCard||lede||article.firstElementChild)?.insertAdjacentElement('afterend',sectionNav);

  const activeModule=document.querySelector('.nav > a.active');
  if(activeModule){
    const submenu=document.createElement('nav');
    submenu.className='nav-submenu';
    submenu.setAttribute('aria-label',`Apartados de ${activeModule.textContent.trim()}`);
    submenu.innerHTML=links.replaceAll('<li>','').replaceAll('</li>','');
    activeModule.insertAdjacentElement('afterend',submenu);

    const sectionLinks=[...submenu.querySelectorAll('a')];
    const markCurrent=id=>sectionLinks.forEach(link=>link.classList.toggle('current',link.hash===`#${id}`));
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
      if(visible)markCurrent(visible.target.id);
    },{rootMargin:'-18% 0px -68% 0px'});
    sections.forEach(({target})=>observer.observe(target));
  }

  document.querySelectorAll('.section-nav a,.nav-submenu a,.feature-index a').forEach(link=>link.addEventListener('click',event=>{
    const target=document.querySelector(link.hash);
    if(target){
      event.preventDefault();
      const top=target.getBoundingClientRect().top+window.scrollY-70;
      window.scrollTo({top,behavior:'instant'});
      history.replaceState(null,'',link.hash);
      document.querySelectorAll('.nav-submenu a').forEach(item=>item.classList.toggle('current',item.hash===link.hash));
    }
    sidebar?.classList.remove('open');
  }));

  if(location.hash){
    requestAnimationFrame(()=>{
      const target=document.querySelector(location.hash);
      if(target)window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-70,behavior:'instant'});
    });
  }
}
