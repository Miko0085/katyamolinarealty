/* Project Gallery Slider: no dependency, no autoplay, native swipe and dialog. */
(()=>{for(const root of document.querySelectorAll('[data-project-gallery]')){
 const track=root.querySelector('.pg-track'),slides=[...root.querySelectorAll('.pg-slide')],thumbs=[...root.querySelectorAll('.pg-thumbs button')],prev=root.querySelector('.pg-prev'),next=root.querySelector('.pg-next'),controls=root.querySelector('.pg-controls'),count=root.querySelector('.pg-count'),dialog=root.querySelector('.pg-dialog');
 if(!track||!slides.length||thumbs.length!==slides.length||!dialog)continue;
 let index=0,opener=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const norm=i=>(i+slides.length)%slides.length;
 function paint(i){index=norm(i);thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');}
 function go(i){paint(i);track.scrollTo({left:slides[index].offsetLeft-slides[0].offsetLeft,behavior:reduced.matches?'auto':'smooth'});}
 function full(i){paint(i);const source=slides[index].querySelector('img'),dest=dialog.querySelector('img');dest.src=slides[index].href;dest.alt=source.alt;}
 prev.hidden=next.hidden=slides.length<2;controls.hidden=false;
 prev.addEventListener('click',()=>go(index-1));next.addEventListener('click',()=>go(index+1));thumbs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
 track.addEventListener('scroll',()=>{if(!dialog.open&&track.clientWidth)paint(Math.round(track.scrollLeft/track.clientWidth))},{passive:true});
 slides.forEach((a,i)=>a.addEventListener('click',e=>{if(typeof dialog.showModal!=='function'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=a;full(i);dialog.showModal();}));
 dialog.querySelector('.pg-close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.pg-dialog-prev').addEventListener('click',()=>full(index-1));dialog.querySelector('.pg-dialog-next').addEventListener('click',()=>full(index+1));
 dialog.addEventListener('close',()=>{go(index);opener?.focus({preventScroll:true});});
 root.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const i=index+(e.key==='ArrowRight'?1:-1);if(dialog.open)full(i);else go(i);});
 }} )();
