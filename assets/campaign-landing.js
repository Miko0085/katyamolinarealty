/* Campaign preview only. Never transmit or retain personal data. */
document.querySelectorAll('[data-demo-form]').forEach(form=>{
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const status=form.querySelector('.form-status');
  if(status)status.textContent='Preview complete. No information was collected or sent.';
  form.reset();
 });
});
document.querySelectorAll('.campaign img').forEach(img=>{
 img.addEventListener('error',()=>{img.style.visibility='hidden';if(img.parentElement.tagName==='A')img.parentElement.removeAttribute('href');},{once:true});
});
