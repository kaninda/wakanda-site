/**
 * Envoi du formulaire de contact sans quitter la page.
 * Web3Forms et Formspree acceptent tous deux les données du formulaire telles quelles
 * et répondent en JSON quand on le leur demande (en-tête Accept).
 * Tant que la clé est provisoire (data-ready="false"), rien n'est envoyé.
 */
const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = form.querySelector<HTMLElement>('.contact__status')!;

  const show = (state: 'success' | 'error' | 'not-ready' | '', text = '') => {
    status.dataset.state = state;
    status.textContent = text;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (form.dataset.ready !== 'true') {
      show('not-ready', status.dataset.notReady);
      return;
    }

    const data = new FormData(form);
    // Titre de l'email reçu : « Message du site · Malta Dance Congress – <sujet saisi> »
    const subject = `${form.dataset.subject} – ${data.get('sujet') ?? ''}`;
    if (data.has('subject')) data.set('subject', subject);
    if (data.has('_subject')) data.set('_subject', subject);

    button.disabled = true;
    button.textContent = button.dataset.sending ?? '';
    show('');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      // Web3Forms : { success: true } ; Formspree : { ok: true }
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) throw new Error(result.message ?? response.statusText);
      form.reset();
      show('success', status.dataset.success);
    } catch (error) {
      console.error('Formulaire de contact :', error);
      show('error', status.dataset.error);
    } finally {
      button.disabled = false;
      button.textContent = button.dataset.label ?? '';
    }
  });
}
