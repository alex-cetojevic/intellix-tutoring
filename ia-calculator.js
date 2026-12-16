// IA mark calculator and printable checklist on the IB Maths IA criteria pages (EN and IT).
// The page works without this file: every mark level is in the HTML. This adds the total,
// the "next mark" tips (read from data-next on each option) and the print button, so the
// script holds no text and serves both languages. Nothing the visitor picks is stored.
(function () {
  const form = document.getElementById('iaCalc');
  if (!form) return;
  const crits = Array.from(form.querySelectorAll('.ia-crit'));
  const groups = Array.from(form.querySelectorAll('.ia-group'));
  const level = form.querySelector('.ia-level');
  const result = form.querySelector('.ia-result');
  const next = form.querySelector('.ia-next');
  let counted = false;

  const track = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, Object.assign({ page_path: location.pathname, page_language: document.documentElement.lang }, params));
  };
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  // the chosen option of a criterion; for E only the list of the chosen level counts
  const chosen = (crit) => Array.from(crit.querySelectorAll('.ia-opt input:checked'))
    .find((input) => !input.closest('[hidden]'));

  function render() {
    const picked = level.querySelector('input:checked');
    groups.forEach((g) => { g.hidden = !picked || g.dataset.level !== picked.value; });

    const rows = crits.map((crit) => {
      const input = chosen(crit);
      return {
        letter: crit.dataset.crit, name: crit.dataset.name, max: Number(crit.dataset.max),
        mark: input ? Number(input.value) : 0, done: !!input, tip: input ? input.dataset.next : '',
      };
    });
    const done = rows.filter((r) => r.done).length;
    const total = rows.reduce((sum, r) => sum + r.mark, 0);

    form.querySelector('.ia-total').textContent = total;
    form.querySelector('.ia-progress').textContent = done < rows.length ? '(' + form.dataset.progress.replace('{n}', done) + ')' : '';

    form.querySelector('.ia-bars').replaceChildren(...rows.map((r) => {
      const li = el('li');
      const meter = el('span');
      const fill = el('i');
      meter.className = 'drill-meter';
      fill.style.width = Math.round(100 * r.mark / r.max) + '%';
      meter.append(fill);
      li.append(el('span', r.letter + ': ' + r.name), el('span', r.done ? r.mark + '/' + r.max : '-/' + r.max), meter);
      return li;
    }));

    // most marks left first
    const tips = rows.filter((r) => r.tip).sort((a, b) => (b.max - b.mark) - (a.max - a.mark));
    next.hidden = !tips.length;
    next.querySelector('ul').replaceChildren(...tips.map((r) => {
      const li = el('li');
      const link = el('a', r.letter);
      link.href = '#criterion-' + r.letter.toLowerCase();
      li.append(link, el('span', r.tip));
      return li;
    }));

    if (done === rows.length && !counted) {
      counted = true;
      track('ia_calculator_complete', { score: total, level: picked.value });
    }
  }

  level.hidden = false;
  result.hidden = false;
  form.classList.add('is-live');
  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => {
    counted = false;
    setTimeout(() => {   // after the browser has cleared the choices
      render();
      document.getElementById('ia-calculator').scrollIntoView({ block: 'start' });
    });
  });
  render();

  // print only the one-page checklist; a normal Ctrl+P still prints the article
  const printRow = document.querySelector('.ia-print');
  const details = document.querySelector('.ia-details');
  if (printRow && details) {
    printRow.hidden = false;
    printRow.querySelector('button').addEventListener('click', () => {
      const wasOpen = details.open;
      details.open = true;
      document.documentElement.classList.add('print-sheet');
      window.addEventListener('afterprint', () => {
        document.documentElement.classList.remove('print-sheet');
        details.open = wasOpen;
      }, { once: true });
      track('ia_checklist_print');
      window.print();
    });
  }
})();
