/* TPL-03 local preview: never transmit, persist, or log form values. */
document.querySelectorAll('[data-property-demo-form]').forEach(form => {
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    form.reset();
    if (status) status.textContent = 'Preview complete. No information was collected or sent.';
  });
  if (button) button.disabled = false;
});
