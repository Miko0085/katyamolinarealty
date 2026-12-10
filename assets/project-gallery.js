/* Project Gallery Slider: no dependency, no autoplay, native swipe and dialog. */
(()=>{
 // Legacy generated pages: remove the floor-plan disclosure, never collapse plans.
 for(const section of document.querySelectorAll('main section#floorplans, main section[data-template-component="floorplans"]')){
   for(const details of section.querySelectorAll('details.project-media-details')){
     const gallery=details.querySelector('[data-project-gallery]');
     if(gallery)details.replaceWith(gallery);
   }
 }
 for(const root of document.querySelectorAll('[data-project-gallery]')){
 const track=root.querySelector('.pg-track'),slides=[...root.querySelectorAll('.pg-slide')],thumbs=[...root.querySelectorAll('.pg-thumbs button')],prev=root.querySelector('.pg-prev'),next=root.querySelector('.pg-next'),controls=root.querySelector('.pg-controls'),count=root.querySelector('.pg-count'),dialog=root.querySelector('.pg-dialog');
 if(!track||!slides.length||thumbs.length!==slides.length||!dialog)continue;
 const unavailableMessage='Project imagery is unavailable from its current source. The gallery will return when verified images are supplied.';
 const unavailableNote=()=>{if(root.nextElementSibling?.classList.contains('project-info-gallery-unavailable'))return;const note=document.createElement('p');note.className='project-info-note project-info-gallery-unavailable';note.textContent=unavailableMessage;root.after(note)};
 const checkGalleryMedia=()=>{const images=slides.map(slide=>slide.querySelector('img')).filter(Boolean);if(images.length&&images.every(image=>image.complete&&image.naturalWidth===0)){root.hidden=true;unavailableNote()}};
 const markSlideUnavailable=(slide,image)=>{image.hidden=true;slide.dataset.mediaState='unavailable';if(!slide.querySelector('.pg-media-unavailable')){const fallback=document.createElement('span');fallback.className='pg-media-unavailable';fallback.textContent='Project image unavailable';slide.append(fallback)}};
 slides.forEach(slide=>{const image=slide.querySelector('img');if(!image)return;image.addEventListener('error',()=>{markSlideUnavailable(slide,image);checkGalleryMedia()},{once:true});if(image.complete&&image.naturalWidth===0)markSlideUnavailable(slide,image)});
 checkGalleryMedia();
 let dialogMessage=dialog.querySelector('.pg-dialog-message');if(!dialogMessage){dialogMessage=document.createElement('p');dialogMessage.className='pg-dialog-message';dialogMessage.hidden=true;dialogMessage.textContent='This project image is unavailable from its current source.';dialog.append(dialogMessage)}
 let index=0,opener=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const norm=i=>(i+slides.length)%slides.length;
 function paint(i){index=norm(i);thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');}
 function go(i){paint(i);track.scrollTo({left:slides[index].offsetLeft-slides[0].offsetLeft,behavior:reduced.matches?'auto':'smooth'});}
 function full(i){paint(i);const source=slides[index].querySelector('img'),dest=dialog.querySelector('img');dest.hidden=false;dialogMessage.hidden=true;dest.src=slides[index].href;dest.alt=source.alt;}
 prev.hidden=next.hidden=slides.length<2;controls.hidden=false;
 prev.addEventListener('click',()=>go(index-1));next.addEventListener('click',()=>go(index+1));thumbs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
 track.addEventListener('scroll',()=>{if(!dialog.open&&track.clientWidth)paint(Math.round(track.scrollLeft/track.clientWidth))},{passive:true});
 slides.forEach((a,i)=>a.addEventListener('click',e=>{if(typeof dialog.showModal!=='function'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=a;full(i);dialog.showModal();}));
 dialog.querySelector('.pg-close').addEventListener('click',()=>dialog.close());
 const dialogImage=dialog.querySelector('img');if(dialogImage)dialogImage.addEventListener('error',()=>{dialogImage.hidden=true;dialogMessage.hidden=false});
 dialog.querySelector('.pg-dialog-prev').addEventListener('click',()=>full(index-1));dialog.querySelector('.pg-dialog-next').addEventListener('click',()=>full(index+1));
 dialog.addEventListener('close',()=>{go(index);opener?.focus({preventScroll:true});});
 root.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const i=index+(e.key==='ArrowRight'?1:-1);if(dialog.open)full(i);else go(i);});
 }} )();
/* Keep the approved Photo Hero composition when its existing remote image is unavailable. */
(()=>{for(const image of document.querySelectorAll('.project-info-hero img')){
 const hero=image.closest('.project-info-hero');if(!hero)continue;
 const fallback=()=>{image.hidden=true;hero.dataset.mediaState='neutral-placeholder';hero.classList.add('project-media-unavailable');document.body.classList.add('has-photo-hero')};
 image.addEventListener('error',fallback,{once:true});image.addEventListener('load',()=>{hero.dataset.mediaState='project-image'},{once:true});
 if(image.complete&&image.naturalWidth===0)fallback();
}})();
