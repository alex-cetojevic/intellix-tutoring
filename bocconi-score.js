// Bocconi test score calculator (EN and IT): right and wrong answers -> score out of 50.
// Bocconi's rules: +1 right, 0 blank, -0.2 wrong, -0.33 wrong on critical thinking questions
// with three options; under 17 is not assessed; the AI degree needs 11 of the 24 maths points.
// All text comes from data-t-* on the form, so the script serves both languages.
// Sums are in hundredths of a point, so nothing is lost to rounding. Nothing typed is stored or sent.
(function () {
  const form = document.getElementById('bocconiCalc');
  if (!form) return;
  const QUESTIONS = 50;
  const FLOOR = 1700;
  const MATHS_FLOOR = 1100;
  const TARGETS = [17, 25, 30, 35, 40];
  const t = form.dataset;
  const $ = (sel) => form.querySelector(sel);
  const input = (name) => document.getElementById('bc-' + name);
  let counted = false;

  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));
  // 2774 -> "27.74" (EN) or "27,74" (IT), with a real minus sign
  const points = (hundredths) => (hundredths / 100)
    .toLocaleString(document.documentElement.lang, { maximumFractionDigits: 2 }).replace('-', '−');

  function render() {
    const test = $('input[name="bc-test"]:checked');
    const mathsTotal = Number(test.dataset.maths);   // 0 for the Law test: the maths minimum is not for it
    const max = { right: QUESTIONS, wrong: QUESTIONS, three: Number(test.dataset.three), mright: mathsTotal, mwrong: mathsTotal };
    const n = {};
    let error = '';
    const fail = (message, names) => {
      names.forEach((name) => input(name).setAttribute('aria-invalid', 'true'));
      error = error || message;
    };

    $('.bc-maths').hidden = !mathsTotal;
    Object.keys(max).forEach((name) => {
      const field = input(name);
      field.removeAttribute('aria-invalid');
      field.max = max[name];
      field.nextElementSibling.textContent = '/ ' + max[name];
      const raw = field.value.trim();
      const value = Number(raw);
      if (!max[name]) return;
      if (field.validity.badInput || (raw !== '' && (!Number.isInteger(value) || value < 0 || value > max[name]))) {
        fail(fill(t.tRange, { name: form.querySelector('label[for="' + field.id + '"]').textContent, max: max[name] }), [name]);
      } else if (raw !== '') n[name] = value;
    });

    const ready = 'right' in n && 'wrong' in n;
    const three = n.three || 0;
    const hasMaths = 'mright' in n && 'mwrong' in n;
    if (ready && n.right + n.wrong > QUESTIONS) fail(t.tSum, ['right', 'wrong']);
    if (ready && three > n.wrong) fail(t.tThree, ['three']);
    if (hasMaths && n.mright + n.mwrong > mathsTotal) fail(t.tMathsSum, ['mright', 'mwrong']);
    else if (ready && hasMaths && (n.mright > n.right || n.mwrong + three > n.wrong ||
      n.right - n.mright + n.wrong - n.mwrong > QUESTIONS - mathsTotal)) fail(t.tMathsFit, ['mright', 'mwrong']);

    const errorBox = $('.gc-error');
    errorBox.textContent = error;
    errorBox.hidden = !error;
    $('.calc-more').hidden = !ready || !!error;
    if (!ready || error) {
      $('.bc-big').textContent = '?';
      $('.bc-verdict').textContent = t.tEmpty;
      $('.bc-maths-line').hidden = true;
      $('.bc-line i').style.width = 0;
      return;
    }

    const blank = QUESTIONS - n.right - n.wrong;
    const score = 100 * n.right - 20 * (n.wrong - three) - 33 * three;
    const gap = score - FLOOR;
    $('.bc-big').textContent = points(score);
    $('.bc-line i').style.width = Math.max(0, score / QUESTIONS) + '%';
    $('.bc-verdict').textContent = gap === 0 ? t.tAt : fill(gap > 0 ? t.tAbove : t.tBelow, { n: points(Math.abs(gap)) });

    // where the points come from
    const parts = { right: [n.right, 100 * n.right], wrong: [n.wrong - three, -20 * (n.wrong - three)], three: [three, -33 * three], blank: [blank, 0] };
    Object.entries(parts).forEach(([name, [count, value]]) => {
      const row = $('[data-part="' + name + '"]');
      row.querySelector('.bc-n').textContent = count;
      row.querySelector('dd').textContent = (value > 0 ? '+' : '') + points(value);
      row.hidden = name === 'three' && !three;
    });

    $('.bc-maths-line').hidden = !hasMaths;
    if (hasMaths) {
      const maths = 100 * n.mright - 20 * n.mwrong;
      $('.bc-maths-line').textContent = fill(maths >= MATHS_FLOOR ? t.tMathsYes : t.tMathsNo, { score: points(maths), n: points(MATHS_FLOOR - maths) });
    }

    // more right answers needed for each target: blanks first (+1 each), then mistakes (+1 and the penalty back)
    const gains = [...Array(blank).fill(100), ...Array(n.wrong - three).fill(120), ...Array(three).fill(133)];
    TARGETS.forEach((target) => {
      let reached = score;
      let more = 0;
      while (reached < target * 100) reached += gains[more++];
      $('[data-target="' + target + '"]').textContent = more === 0 ? t.tHave : fill(more === 1 ? t.tMoreOne : t.tMore, { n: more });
    });

    $('.bc-wrong-tip').hidden = !n.wrong;
    $('.bc-blank-tip').hidden = !blank;
    $('.bc-blank-tip').textContent = fill(t.tGuess, { five: points(4 * blank), four: points(10 * blank) });

    if (!counted) {
      counted = true;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'score_calculator_complete', { page_path: location.pathname, page_language: document.documentElement.lang, test: test.value });
      }
    }
  }

  form.hidden = false;
  form.addEventListener('input', render);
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
