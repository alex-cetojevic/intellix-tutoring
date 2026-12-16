// IB grade calculator (EN and IT): paper marks and IA mark -> total out of 100 -> grade.
// All numbers come from the page: marks and weights from data-parts on each course option,
// boundaries from the tables marked data-course. All text comes from data-t-* on the form,
// so the script serves both languages. Nothing the visitor types is stored or sent.
(function () {
  const form = document.getElementById('gradeCalc');
  if (!form) return;
  const t = form.dataset;
  const $ = (sel) => form.querySelector(sel);
  const fields = Array.from(form.querySelectorAll('.gc-field'));
  let counted = false;

  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  // exams of a course, newest first: [{ name, min: { 7: 72, 6: 57, ... 2: 10 } }]
  function examsOf(course) {
    const rows = document.querySelectorAll('table[data-course="' + course + '"] tbody tr');
    return Array.from(rows).map((row) => {
      const min = {};
      row.querySelectorAll('td').forEach((cell, i) => { min[7 - i] = Number(cell.textContent); });
      return { name: row.querySelector('th').textContent, min };
    });
  }
  const gradeFor = (points, min) => [7, 6, 5, 4, 3, 2].find((g) => points >= min[g]) || 1;

  // light up the estimated grades on the 1 to 7 strip
  const strip = (low, high) => form.querySelectorAll('.gc-strip i').forEach((cell, i) => cell.classList.toggle('is-on', i + 1 >= low && i + 1 <= high));

  function render() {
    const course = $('input[name="gc-course"]:checked');
    // "110:30,110:30,55:20,20:20" = max marks : weight, for Paper 1, Paper 2, Paper 3, IA ("-" = no such paper)
    const parts = course.dataset.parts.split(',').map((p) => (p === '-' ? null : p.split(':').map(Number)));
    const exams = examsOf(course.value);
    let points = 0;
    let open = 0;
    let filled = 0;
    let error = '';

    fields.forEach((field, i) => {
      const input = field.querySelector('input');
      field.hidden = !parts[i];
      input.removeAttribute('aria-invalid');
      if (!parts[i]) return;
      const [max, weight] = parts[i];
      input.max = max;
      field.querySelector('.gc-max').textContent = '/ ' + max;
      const raw = input.value.trim();
      const mark = Number(raw);
      const bad = input.validity.badInput || (raw !== '' && (mark < 0 || mark > max));
      if (bad) {
        input.setAttribute('aria-invalid', 'true');
        error = error || fill(t.tError, { name: field.querySelector('label').textContent, max });
      }
      if (bad || raw === '') { open += weight; return; }
      filled += 1;
      points += mark / max * weight;
    });

    $('.gc-physics').hidden = !course.value.startsWith('ph');
    const errorBox = $('.gc-error');
    errorBox.textContent = error;
    errorBox.hidden = !error;
    $('.calc-more').hidden = !filled;
    if (!filled) {
      $('.gc-label').textContent = t.tGrade;
      $('.gc-big').textContent = '?';
      $('.gc-small').textContent = t.tEmpty;
      strip(0, 0);
      return;
    }

    const full = open === 0;
    const total = Math.round(points);
    const grades = exams.map((exam) => gradeFor(total, exam.min));
    const low = Math.min(...grades);
    const high = Math.max(...grades);

    $('.gc-label').textContent = full ? t.tGrade : t.tSoFar;
    $('.gc-big').textContent = !full ? total : low === high ? low : fill(high - low === 1 ? t.tOr : t.tTo, { low, high });
    $('.gc-small').textContent = full ? fill(t.tTotal, { total }) : fill(t.tOpen, { done: 100 - open });

    strip(full ? low : 0, full ? high : 0);

    // the same marks in each recent exam: only makes sense with every mark in
    $('.gc-exams').hidden = !full;
    if (full) {
      $('.gc-exams ul').replaceChildren(...exams.map((exam, i) => {
        const li = el('li');
        li.append(el('span', exam.name), el('b', grades[i]));
        return li;
      }));
      const near = exams.some((exam) => [7, 6, 5, 4, 3].some((g) => Math.abs(exam.min[g] - total) <= 2));
      $('.gc-near').hidden = !near;
    }

    // what is still missing for a 7, 6, 5 and 4, at the lowest and highest recent boundary
    const missing = (boundary) => {
      if (full) return total >= boundary ? t.tHave : fill(t.tMore, { n: boundary - total });
      const pct = Math.ceil((boundary - points) / open * 100 - 1e-9);
      return pct <= 0 ? t.tHave : pct > 100 ? t.tNever : fill(t.tNeed, { n: pct });
    };
    $('.gc-need-label').textContent = full ? t.tNeedFull : t.tNeedOpen;
    $('.gc-need tbody').replaceChildren(...[7, 6, 5, 4].map((g) => {
      const mins = exams.map((exam) => exam.min[g]);
      const row = el('tr');
      const head = el('th', g);
      head.scope = 'row';
      row.append(head, ...[Math.min(...mins), Math.max(...mins)].map((b) => {
        const cell = el('td');
        cell.append(el('span', b + ':', 'gc-bound'), ' ', el('span', missing(b)));
        return cell;
      }));
      return row;
    }));

    if (full && !counted) {
      counted = true;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'grade_calculator_complete', { page_path: location.pathname, page_language: document.documentElement.lang, course: course.value });
      }
    }
  }

  form.hidden = false;
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => {
    counted = false;
    setTimeout(() => {   // after the browser has cleared the fields
      render();
      document.getElementById('calculator').scrollIntoView({ block: 'start' });
    });
  });
  render();
})();
