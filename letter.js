// The contact letter (_includes/letter.html). A button press turns the answers into a message and opens
// it in the visitor's own WhatsApp or email app. Nothing is stored, and nothing is sent from here.
(() => {
  const form = document.getElementById('letter');
  if (!form) return;
  const d = form.dataset;
  const message = () => {
    const rows = [...form.querySelectorAll('.letter-row')].slice(0, 3)
      .map((row) => [row.querySelector('span').textContent, row.querySelector('input, textarea').value.trim()])
      .filter((r) => r[1]).map((r) => r.join(': ')).join('\n');
    return [d.hello, rows, d.ask, `${d.bye}\n${form.elements.name.value.trim()}`.trim(), d.ref].filter(Boolean).join('\n\n');
  };
  form.addEventListener('click', (e) => {
    const send = e.target.closest('[data-send]');
    if (!send) return;
    e.preventDefault();
    const text = message();
    if (send.dataset.send === 'wa') window.open(`https://wa.me/385953521299?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else location.href = `mailto:alex@intellixtutoring.com?subject=${encodeURIComponent(d.title)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  // On phones the booking bar would cover the letter it leads to
  new IntersectionObserver(([en]) => document.documentElement.classList.toggle('letter-open', en.isIntersecting)).observe(form);
})();
