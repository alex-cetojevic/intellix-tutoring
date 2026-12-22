// The free guide for parents (_includes/guide.html). The email goes to the tutor's inbox, then the guide
// appears. If the message fails to send, the parent still gets the guide and is told so.
(() => {
  const form = document.querySelector('.guide-form');
  if (!form) return;
  const d = form.dataset;
  // Our own message, in the page's language, in place of the browser's bubble
  const field = form.querySelector('.input');
  const error = document.createElement('p');
  Object.assign(error, { className: 'form-error', id: 'guideError' });
  error.setAttribute('role', 'alert');
  form.querySelector('.guide-row').after(error);
  form.noValidate = true;
  const check = () => {
    const ok = field.checkValidity();
    error.textContent = ok ? '' : d.invalid;
    if (ok) { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); }
    else { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', 'guideError'); }
    return ok;
  };
  field.addEventListener('input', () => { if (error.textContent) check(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!check()) { field.focus(); return; }
    const btn = form.querySelector('button');
    btn.disabled = true;
    btn.textContent = d.busy;
    const data = new FormData(form);
    data.append('_subject', d.subject);
    data.append('service', 'Parents guide');
    data.append('message', `${d.subject}\nintellixtutoring.com${location.pathname}`);
    let sent = false;
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
      sent = res.ok;
    } catch { /* offline, blocked or slow: handled below */ }
    if (sent && window.analytics && window.analytics.loaded) {
      window.gtag('event', 'generate_lead', { method: 'parents_guide', page_path: location.pathname, page_language: document.documentElement.lang });
    }
    const done = document.createElement('div');
    done.className = 'guide-done';
    done.setAttribute('role', 'status');
    done.tabIndex = -1;
    const text = document.createElement('p');
    text.textContent = sent ? d.done : d.fail;
    const link = document.createElement('a');
    Object.assign(link, { href: d.file, target: '_blank', rel: 'noopener', className: 'btn btn-primary', textContent: d.open });
    done.append(text, link);
    form.replaceWith(done);
    done.focus();
  });
})();
