(() => {
  const form = document.getElementById('landscape-contact-form');
  if (!form) return;
  const submit = form.querySelector('button[type="submit"]');
  const status = document.getElementById('landscape-contact-status');
  let pending = false;
  let delivered = false;
  let previousData = '';
  let submissionId = '';
  form.hidden = false;
  for (const field of form.querySelectorAll('input[required], textarea[required]')) {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Précisez ce champ.' : '');
    });
  }
  form.addEventListener('invalid', event => {
    if (event.target !== form.querySelector(':invalid')) return;
    requestAnimationFrame(() => event.target.scrollIntoView({ block: 'center', behavior: 'instant' }));
  }, true);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || delivered || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const fingerprint = JSON.stringify(data);
    if (previousData !== fingerprint) {
      submissionId = crypto.randomUUID();
      previousData = fingerprint;
    }
    pending = true;
    submit.disabled = true;
    for (const field of form.querySelectorAll('input, textarea')) field.readOnly = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Envoi en cours…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, submissionId }),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Envoi non confirmé');
      delivered = true;
      submit.textContent = 'Demande envoyée';
      status.textContent = 'Votre demande a bien été envoyée. L’équipe LC Création vous recontactera pour parler de votre aménagement.';
    } catch {
      status.textContent = 'L’envoi n’a pas pu être confirmé. Vous pouvez réessayer ou appeler le 0474 69 38 00.';
    } finally {
      clearTimeout(timer);
      pending = false;
      form.removeAttribute('aria-busy');
      if (!delivered) {
        submit.disabled = false;
        for (const field of form.querySelectorAll('input, textarea')) field.readOnly = false;
      }
      status.focus();
    }
  });
})();
