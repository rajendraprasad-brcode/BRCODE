// BR Code.ai: the Book a demo form (#demo in index.html), sent by email through EmailJS (emailjs.com).
// assets/system.js checks the fields and shows their errors; once every field is valid, this sends the request with
// the EmailJS browser SDK (js/vendor/emailjs/email.min.js, v4.4.1) and writes the outcome in the form's status line.
//
// Set up once in the EmailJS dashboard, then fill in the three values below:
//   1. Email Services: add the inbox that sends the mail (e.g. Gmail) -> its Service ID.
//   2. Email Templates: a template whose "To Email" is the BR Code.ai inbox and "Reply To" is {{reply_to}}, with a
//      body using {{name}}, {{email}}, {{company}}, {{phone}}, {{tool}}, {{message}}, {{page}}, {{sent_at}} -> its Template ID.
//   3. Account > General: the Public Key.
// The inbox address lives only in the EmailJS template, never in this page.
const EMAILJS = {
  publicKey: 'osjcwX2BNgfnED8Qi',      // Account > General (public by design)
  serviceId: 'service_cxex27b',       // Gmail service "BR Code.ai demo requests"
  templateId: 'template_agne4vp',     // template "Book a demo request", sent to the BR Code.ai inbox
};

const form = document.querySelector('#demo');
const ready = EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId;
if (form && window.emailjs && ready) window.emailjs.init({ publicKey: EMAILJS.publicKey, limitRate: { throttle: 10000 } });

form?.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.checkValidity()) return;                 // system.js has already marked what to fix
  const status = form.querySelector('[data-form-status]');
  const say = t => { if (status) status.textContent = t; };
  const v = name => (form.elements[name]?.value || '').trim();
  if (v('_honey')) { form.reset(); say(form.dataset.sent); return; }   // a bot filled the hidden field: drop it quietly
  if (!window.emailjs || !ready) { console.warn('demo form: EmailJS is not set up (js/demo-form.js)'); say(form.dataset.failed); return; }
  const button = form.querySelector('[type="submit"]');
  const wait = setTimeout(() => say('Sending'), 300);
  button.disabled = true; button.setAttribute('aria-busy', 'true');
  try {
    await window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
      name: v('Name'), email: v('Email'), reply_to: v('Email'), company: v('Company'),
      phone: v('Phone') || 'not given', tool: v('Tool'), message: v('Message'),
      page: location.href, sent_at: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
    });
    clearTimeout(wait); form.reset(); say(form.dataset.sent);
  } catch (err) {
    clearTimeout(wait); console.warn('demo form: EmailJS did not send', err); say(form.dataset.failed);
  } finally {
    button.disabled = false; button.removeAttribute('aria-busy');
  }
});
