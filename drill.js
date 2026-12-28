// Interactive mode for the Bocconi maths drill and the full Bocconi simulation.
// The page works without this file: questions, answer key and worked solutions are all in
// the HTML. This adds a 75-minute timer, clickable answers and scoring by the Bocconi rule
// (+1 correct, 0 blank, -0.2 wrong). The key, topics and score bands are read from the page,
// so the script holds no question data and serves the English and Italian pages alike.
// The full simulation groups its questions in .sim-screen blocks. There the script shows one
// screen at a time with no way back, as on the real test, and a question with three options
// costs -0.33 when wrong.
(function () {
  const article = document.querySelector('.article-body');
  const keyGrid = article && article.querySelector('.drill-keygrid');
  const questions = article ? Array.from(article.querySelectorAll('.drill-q')) : [];
  const sols = article ? Array.from(article.querySelectorAll('.drill-sol')) : [];
  if (!keyGrid || !questions.length || sols.length !== questions.length) return;

  const it = document.documentElement.lang === 'it';
  const T = it ? {
    startTitle: 'Fai la simulazione su questa pagina',
    startText: 'Timer di 75 minuti, risposte cliccabili e punteggio calcolato come fa Bocconi. Risposte e soluzioni restano nascoste fino alla consegna.',
    startBtn: 'Inizia la simulazione',
    answered: 'Risposte',
    submit: 'Consegna',
    keep: 'Continua',
    confirm: (n, total) => 'Hai risposto a ' + n + ' domande su ' + total + '. Vuoi consegnare?',
    result: 'Il tuo risultato',
    outOf: 'su',
    correct: ['corretta', 'corrette'], wrong: ['sbagliata', 'sbagliate'], blank: ['in bianco', 'in bianco'],
    timeUsed: 'Tempo usato',
    timeUp: 'Tempo scaduto: la simulazione è stata consegnata in automatico.',
    byTopic: 'Per argomento',
    review: 'Da rivedere:',
    markOk: 'Corretta.',
    markNo: 'Sbagliata. Risposta giusta:',
    markBlank: 'In bianco. Risposta giusta:',
    seeSolution: 'Vedi la soluzione',
    cta: 'Vuoi un piano per gli argomenti più deboli? Mandami il risultato e ne parliamo in una call gratuita di 20 minuti.',
    whole: 'Pronto per la prova intera? Fai la <a href="/it/blog/simulazione-test-bocconi/">simulazione completa del test</a>, gratuita.',
    ctaBtn: 'Manda il risultato su WhatsApp',
    waIntro: 'Ciao Alex, ho appena fatto la simulazione Bocconi sul tuo sito. Il mio punteggio:',
    waWeak: 'Argomenti più deboli: ',
    waAsk: 'Vorrei la call gratuita di 20 minuti.',
    waFrom: 'Inviato da intellixtutoring.com',
    retry: 'Rifai la simulazione',
    mailLabel: 'Vuoi che guardi i tuoi risultati? Lasciami la tua email e ti rispondo io.',
    mailHint: 'tu@esempio.it',
    mailBtn: 'Invia i risultati',
    mailNote: 'Uso la tua email solo per risponderti. Niente newsletter. <a href="/it/informativa-privacy/">Informativa privacy</a>',
    mailBusy: 'Invio in corso…',
    mailDone: 'Grazie. Ho ricevuto i tuoi risultati e ti rispondo entro 24 ore.',
    mailError: 'I risultati non sono partiti. Scrivimi a <a href="mailto:alex@intellixtutoring.com">alex@intellixtutoring.com</a> o <a href="https://wa.me/385953521299" target="_blank" rel="noopener noreferrer">su WhatsApp</a>.',
    mailSubject: 'Simulazione Bocconi: risultati',
    score: 'Punteggio',
    full: {   // wording that changes on the full simulation
      startTitle: 'Fai la simulazione completa',
      startText: '50 domande in 75 minuti, tre per schermata. Come nella prova vera, dopo «Avanti» non puoi più tornare indietro. Tieni pronti una penna e due fogli bianchi, senza calcolatrice.',
      byTopic: 'Per area',
      cta: 'Vuoi un piano per le aree più deboli? Mandami il risultato e ne parliamo in una call gratuita di 20 minuti.',
      waWeak: 'Aree più deboli: ',
      waIntro: 'Ciao Alex, ho appena fatto la simulazione completa del test Bocconi sul tuo sito. Il mio punteggio:',
      mailSubject: 'Simulazione Bocconi completa: risultati',
    },
    next: 'Avanti',
    screen: 'Schermata',
    quit: 'Termina e consegna ora',
    points: ['punto', 'punti'],
    slowest: (n, from, to, t) => 'La schermata su cui hai passato più tempo è la ' + n + ' (domande ' + from + '-' + to + '): ' + t + '.',
  } : {
    startTitle: 'Take the drill on this page',
    startText: 'A 75-minute timer, clickable answers and a score worked out the way Bocconi does it. Answers and solutions stay hidden until you submit.',
    startBtn: 'Start the drill',
    answered: 'Answered',
    submit: 'Submit',
    keep: 'Keep going',
    confirm: (n, total) => 'You answered ' + n + ' of ' + total + ' questions. Submit now?',
    result: 'Your result',
    outOf: 'out of',
    correct: ['correct', 'correct'], wrong: ['wrong', 'wrong'], blank: ['blank', 'blank'],
    timeUsed: 'Time used',
    timeUp: 'Time is up: the drill was submitted for you.',
    byTopic: 'By topic',
    review: 'To review:',
    markOk: 'Correct.',
    markNo: 'Wrong. Right answer:',
    markBlank: 'Blank. Right answer:',
    seeSolution: 'See the solution',
    cta: 'Want a plan for your weakest topics? Send me your result and we can talk it through on a free 20-minute call.',
    whole: 'Ready for the whole test? Take the free <a href="/blog/bocconi-mock-test/">full Bocconi test simulation</a>.',
    ctaBtn: 'Send my result on WhatsApp',
    waIntro: 'Hi Alex, I just took the Bocconi drill on your site. My score:',
    waWeak: 'Weakest topics: ',
    waAsk: "I'd like the free 20-minute call.",
    waFrom: 'Sent from intellixtutoring.com',
    retry: 'Take it again',
    mailLabel: 'Want me to look at your results? Leave your email and I will reply.',
    mailHint: 'you@example.com',
    mailBtn: 'Send my results',
    mailNote: 'I use your email only to reply to you. No newsletter. <a href="/privacy/">Privacy notice</a>',
    mailBusy: 'Sending…',
    mailDone: 'Thank you. I have your results and will reply within 24 hours.',
    mailError: 'Your results did not send. Email me at <a href="mailto:alex@intellixtutoring.com">alex@intellixtutoring.com</a> or <a href="https://wa.me/385953521299" target="_blank" rel="noopener noreferrer">message me on WhatsApp</a>.',
    mailSubject: 'Bocconi drill: results',
    score: 'Score',
    full: {
      startTitle: 'Take the full mock test',
      startText: '50 questions in 75 minutes, three per screen. As on the real test, once you press “Next” you cannot go back. Have a pen and two blank sheets ready, and no calculator.',
      byTopic: 'By area',
      cta: 'Want a plan for your weakest areas? Send me your result and we can talk it through on a free 20-minute call.',
      waWeak: 'Weakest areas: ',
      startBtn: 'Start the mock test',
      timeUp: 'Time is up: the mock test was submitted for you.',
      waIntro: 'Hi Alex, I just took the full Bocconi mock test on your site. My score:',
      mailSubject: 'Bocconi mock test: results',
    },
    next: 'Next',
    screen: 'Screen',
    quit: 'Finish and submit now',
    points: ['point', 'points'],
    slowest: (n, from, to, t) => 'You spent the most time on screen ' + n + ' (questions ' + from + '-' + to + '): ' + t + '.',
  };

  const MINUTES = 75;
  const penalty = (options) => options === 3 ? 0.33 : 0.2;
  const screens = Array.from(article.querySelectorAll('.sim-screen'));
  const paged = screens.length > 0;
  if (paged) Object.assign(T, T.full);
  const DIGITS = paged ? 2 : 1;
  const round = (n) => Math.round(n * 10 ** DIGITS) / 10 ** DIGITS + 0;   // + 0 turns -0 into 0
  const STORE = 'drill:' + location.pathname;
  const INBOX = 'https://formspree.io/f/mredwgkk';   // same Formspree form as the contact page
  const fmt = (n) => n.toLocaleString(it ? 'it-IT' : 'en-GB', { maximumFractionDigits: DIGITS });
  const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const glide = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html) node.innerHTML = html;
    return node;
  };
  const track = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, Object.assign({ page_path: location.pathname, page_language: document.documentElement.lang }, params));
  };

  // --- read the page -----------------------------------------------------
  const key = {};
  keyGrid.querySelectorAll('.drill-key').forEach((k) => {
    key[k.querySelector('b').textContent.trim()] = k.lastChild.textContent.trim();
  });
  const items = questions.map((li, i) => {
    const heading = li.parentElement.previousElementSibling;
    return {
      n: i + 1,
      li: li,
      topic: li.dataset.area || (heading && heading.tagName === 'H3' ? heading.textContent.trim() : ''),
      opts: Array.from(li.querySelectorAll('.drill-opts li')).map((o) => ({
        el: o, letter: o.querySelector('.drill-let').textContent.trim(),
      })),
    };
  });
  if (items.some((q) => !key[q.n])) return;
  sols.forEach((s, i) => { s.id = 'sol-' + (i + 1); });
  const bands = document.getElementById('drillBands');

  // --- build the extra pieces ---------------------------------------------
  // answer key + worked solutions go in one wrapper so they can be hidden while the clock runs
  const firstAnswer = keyGrid.previousElementSibling;
  const lastAnswer = sols[0].parentElement;
  if (!firstAnswer || firstAnswer.tagName !== 'H2') return;
  const answers = el('div');
  firstAnswer.before(answers);
  for (let node = firstAnswer; node;) {
    const next = node.nextElementSibling;
    answers.append(node);
    if (node === lastAnswer) break;
    node = next;
  }

  const firstBlock = paged ? screens[0].parentElement : questions[0].parentElement;
  const lastBlock = paged ? firstBlock : questions[questions.length - 1].parentElement;
  let listHeading = firstBlock;
  while (listHeading && listHeading.tagName !== 'H2') listHeading = listHeading.previousElementSibling;
  if (!listHeading) return;
  listHeading.classList.add('drill-anchor');   // clears the fixed header when scrolled to

  const start = el('div', 'drill-start',
    '<p class="drill-label">' + T.startTitle + '</p><p>' + T.startText + '</p>' +
    '<button type="button" class="btn btn-primary">' + T.startBtn + '</button>');
  const slot = article.querySelector('.drill-slot');   // the page can ask for the start box higher up
  if (slot) slot.append(start); else listHeading.before(start);

  const endWrap = el('p', 'drill-end', '<button type="button" class="btn btn-primary">' + T.submit + '</button>' +
    (paged ? '<button type="button" class="sim-quit">' + T.quit + '</button>' : ''));
  lastBlock.after(endWrap);

  const result = el('div', 'drill-result');
  result.tabIndex = -1;
  answers.before(result);

  const bar = el('div', 'drill-bar',
    '<span><b class="drill-time"></b></span>' +
    (paged ? '<span>' + T.screen + ' <b class="sim-now"></b>/' + screens.length + '</span>' : '') +
    '<span class="drill-answered">' + T.answered + ' <b class="drill-count">0</b>/' + items.length + '</span>' +
    '<button type="button" class="btn btn-primary">' + T.submit + '</button>' +
    '<div class="drill-ask" role="group" aria-labelledby="drillAsk"><span id="drillAsk"></span><div>' +
    '<button type="button" class="btn btn-primary drill-yes">' + T.submit + '</button>' +
    '<button type="button" class="btn btn-secondary drill-no">' + T.keep + '</button></div></div>');
  document.body.append(bar);
  const timeEl = bar.querySelector('.drill-time');
  const countEl = bar.querySelector('.drill-count');

  // --- state ----------------------------------------------------------------
  // screen, shown and spent are used by the full simulation only: the open screen, when it
  // opened, and the seconds spent on each one
  const fresh = (status, end) => ({ status: status, answers: {}, end: end, used: 0, timedOut: false, screen: 0, shown: Date.now(), spent: [] });
  let state = fresh('idle', 0);
  let tick = null;
  let summary = '';   // plain-text result, sent along if the visitor leaves an email
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* private mode */ } };
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } };
  const secondsLeft = () => Math.max(0, Math.round((state.end - Date.now()) / 1000));

  function render() {
    const running = state.status === 'running';
    const done = state.status === 'done';
    article.classList.toggle('drill-live', running);
    article.classList.toggle('drill-done', done);
    document.body.classList.toggle('drill-running', running);
    if (paged) {
      document.body.classList.toggle('sim-running', running);
      screens.forEach((s, i) => { s.hidden = running && i !== state.screen; });
      const last = state.screen === screens.length - 1;
      [endWrap, bar].forEach((box) => { box.querySelector('.btn').textContent = last ? T.submit : T.next; });
      endWrap.querySelector('.sim-quit').hidden = last;
      bar.querySelector('.sim-now').textContent = state.screen + 1;
    }
    start.hidden = state.status !== 'idle';
    bar.hidden = endWrap.hidden = !running;
    barRoom();
    answers.hidden = running;
    result.hidden = !done;
    article.querySelectorAll('.drill-mark').forEach((m) => m.remove());
    items.forEach((q) => {
      const list = q.li.querySelector('.drill-opts');
      if (running) list.setAttribute('role', 'radiogroup'); else list.removeAttribute('role');
      q.opts.forEach((o) => {
        const picked = state.answers[q.n] === o.letter;
        o.el.classList.toggle('is-picked', !!picked && state.status !== 'idle');
        o.el.classList.toggle('is-right', done && key[q.n] === o.letter);
        if (running) {
          o.el.setAttribute('role', 'radio');
          o.el.setAttribute('aria-checked', picked ? 'true' : 'false');
          o.el.tabIndex = 0;
        } else {
          o.el.removeAttribute('role');
          o.el.removeAttribute('aria-checked');
          o.el.removeAttribute('tabindex');
        }
      });
    });
    countEl.textContent = Object.keys(state.answers).length;
  }

  // The consent banner sits on top of the bar, not over it (styles.css reads --drill-bar-h)
  function barRoom() {
    document.documentElement.style.setProperty('--drill-bar-h', bar.hidden ? '0px' : bar.offsetHeight + 'px');
  }
  window.addEventListener('resize', barRoom);

  function updateClock() {
    const left = secondsLeft();
    timeEl.textContent = clock(left);
    bar.classList.toggle('is-low', left <= 300);
    if (left <= 0) finish(true, false);
  }

  function run() {
    render();
    updateClock();
    clearInterval(tick);
    if (state.status === 'running') tick = setInterval(updateClock, 500);
  }

  function begin() {
    state = fresh('running', Date.now() + MINUTES * 60000);
    save();
    run();
    track('drill_start');
    if (paged) openScreen(); else listHeading.scrollIntoView({ behavior: glide, block: 'start' });
  }

  // --- one screen at a time (full simulation) ---
  function openScreen() {
    window.scrollTo(0, 0);
    screens[state.screen].focus({ preventScroll: true });
  }

  function clockScreen() {
    state.spent[state.screen] = Math.round((Math.min(Date.now(), state.end) - state.shown) / 1000);
  }

  let pressed = 0;
  function advance() {
    if (Date.now() - pressed < 600) return;   // a double click must not skip a screen: there is no way back
    pressed = Date.now();
    if (asked) unask();
    clockScreen();
    state.screen++;
    state.shown = Date.now();
    save();
    render();
    openScreen();
  }

  function pick(option) {
    if (state.status !== 'running') return;
    const q = items.find((x) => x.li.contains(option));
    const o = q && q.opts.find((x) => x.el === option);
    if (!o) return;
    // a second click on the chosen answer clears it, leaving the question blank
    if (state.answers[q.n] === o.letter) delete state.answers[q.n];
    else state.answers[q.n] = o.letter;
    save();
    render();
  }

  function finish(timedOut, quiet) {
    asked = null;
    bar.classList.remove('is-asking');
    clearInterval(tick);
    if (paged) clockScreen();
    state.used = MINUTES * 60 - secondsLeft();
    state.status = 'done';
    state.timedOut = timedOut;
    save();
    const score = showResult();
    track('drill_complete', { score: score, timed_out: timedOut });
    if (!quiet) {
      result.scrollIntoView({ behavior: paged ? 'auto' : glide, block: 'start' });
      result.focus({ preventScroll: true });
    }
  }

  function showResult() {
    render();
    let correct = 0, wrong = 0, lost = 0;
    const topics = [];
    const review = [];
    items.forEach((q) => {
      const given = state.answers[q.n];
      const ok = given === key[q.n];
      const cost = !ok && given ? penalty(q.opts.length) : 0;
      if (ok) correct++; else if (given) wrong++;
      lost += cost;
      if (!ok) review.push(q.n);
      let topic = topics.find((t) => t.name === q.topic);
      if (!topic) topics.push(topic = { name: q.topic, right: 0, total: 0, points: 0 });
      topic.total++;
      topic.points += ok ? 1 : -cost;
      if (ok) topic.right++;
      const link = ' <a href="#sol-' + q.n + '">' + T.seeSolution + '</a>';
      q.li.append(ok
        ? el('p', 'drill-mark ok', T.markOk + link)
        : el('p', 'drill-mark ' + (given ? 'no' : 'blank'), (given ? T.markNo : T.markBlank) + ' ' + key[q.n] + '.' + link));
    });
    const blank = items.length - correct - wrong;
    const score = round(correct - lost);
    const stat = (n, words) => '<span><b>' + n + '</b> ' + words[n === 1 ? 0 : 1] + '</span>';
    const tally = (t) => t.right + '/' + t.total + (paged ? ' · ' + fmt(round(t.points)) + ' ' + T.points[round(t.points) === 1 ? 0 : 1] : '');
    // bands with their own limits (data-min), or the three of the maths drill
    const limits = bands ? Array.from(bands.querySelectorAll('[data-min]')) : [];
    const band = limits.length ? limits.filter((b) => score >= Number(b.dataset.min)).pop()
      : bands && bands.children[score < 20 ? 0 : score <= 32 ? 1 : 2];
    const slow = paged ? state.spent.indexOf(Math.max(...state.spent)) : -1;
    const inSlow = slow < 0 ? [] : items.filter((q) => screens[slow].contains(q.li));
    const slowLine = inSlow.length ? T.slowest(slow + 1, inSlow[0].n, inSlow[inSlow.length - 1].n, clock(state.spent[slow])) : '';

    // WhatsApp message with the score and the two weakest topics, so the first reply can be specific
    const weak = topics.filter((t) => t.right < t.total)
      .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total).slice(0, 2);
    const waLines = [T.waIntro + ' ' + fmt(score) + ' ' + T.outOf + ' ' + items.length + '.'];
    if (weak.length) waLines.push(T.waWeak + weak.map((t) => t.name + ' (' + t.right + '/' + t.total + ')').join(', ') + '.');
    waLines.push(T.waAsk, '', T.waFrom + location.pathname);
    const waLink = 'https://wa.me/385953521299?text=' + encodeURIComponent(waLines.join('\n'));

    summary = [
      T.score + ': ' + fmt(score) + ' ' + T.outOf + ' ' + items.length,
      correct + ' ' + T.correct[1] + ', ' + wrong + ' ' + T.wrong[1] + ', ' + blank + ' ' + T.blank[1],
      T.timeUsed + ': ' + clock(state.used) + (state.timedOut ? ' (' + T.timeUp + ')' : ''),
      T.byTopic + ': ' + topics.map((t) => t.name + ' ' + tally(t)).join('; '),
      T.review + ' ' + (review.join(', ') || '-'),
      location.href,
    ].join('\n');

    result.innerHTML =
      '<p class="drill-label">' + T.result + '</p>' +
      '<p class="drill-score">' + fmt(score) + ' <small>' + T.outOf + ' ' + items.length + '</small></p>' +
      '<p class="drill-stats">' + stat(correct, T.correct) + stat(wrong, T.wrong) + stat(blank, T.blank) + '<span>' + T.timeUsed + ' <b>' + clock(state.used) + '</b></span></p>' +
      (state.timedOut ? '<p class="drill-note">' + T.timeUp + '</p>' : '') +
      (band ? '<p class="drill-band">' + band.innerHTML + '</p>' : '') +
      '<p class="drill-label">' + T.byTopic + '</p>' +
      '<ul class="drill-topics">' + topics.map((t) =>
        '<li><span>' + t.name + '</span><span>' + tally(t) + '</span>' +
        '<span class="drill-meter"><i style="width:' + Math.round(100 * t.right / t.total) + '%"></i></span></li>').join('') + '</ul>' +
      (slowLine ? '<p>' + slowLine + '</p>' : '') +
      (review.length ? '<p class="drill-review">' + T.review + ' ' +
        review.map((n) => '<a href="#sol-' + n + '">' + n + '</a>').join(' ') + '</p>' : '') +
      (paged ? '' : '<p>' + T.whole + '</p>') +
      '<p>' + T.cta + '</p>' +
      '<div class="drill-actions"><a href="' + waLink + '" class="btn btn-primary" target="_blank" rel="noopener noreferrer">' + T.ctaBtn + '</a>' +
      '<button type="button" class="btn btn-secondary drill-retry">' + T.retry + '</button></div>' +
      (state.mailed
        ? '<p class="drill-mail drill-mail-done">' + T.mailDone + '</p>'
        : '<form class="drill-mail"><label for="drillEmail">' + T.mailLabel + '</label>' +
          '<div class="drill-mail-row"><input class="input" type="email" id="drillEmail" name="email" placeholder="' + T.mailHint +
          '" autocomplete="email" required /><button type="submit" class="btn btn-secondary">' + T.mailBtn + '</button></div>' +
          '<p class="drill-mail-note">' + T.mailNote + '</p></form>');
    return score;
  }

  function reset() {
    try { localStorage.removeItem(STORE); } catch (e) { /* private mode */ }
    state = fresh('idle', 0);
    render();
    start.scrollIntoView({ behavior: glide, block: 'center' });
  }

  // optional: the visitor leaves an email and the result goes to the tutor's inbox
  async function mail(form) {
    const btn = form.querySelector('button');
    const data = new FormData(form);
    data.append('_subject', T.mailSubject);
    data.append('service', 'Bocconi Test Prep');
    data.append('message', summary);
    btn.textContent = T.mailBusy;
    btn.disabled = true;
    try {
      const res = await fetch(INBOX, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      state.mailed = true;
      save();
      form.outerHTML = '<p class="drill-mail drill-mail-done">' + T.mailDone + '</p>';
      track('generate_lead', { method: 'drill_results' });
    } catch (e) {
      btn.textContent = T.mailBtn;
      btn.disabled = false;
      if (!form.querySelector('.form-error')) {
        form.querySelector('.drill-mail-row').insertAdjacentHTML('afterend', '<p class="form-error" role="alert">' + T.mailError + '</p>');
      }
    }
  }

  // Submitting asks once more, inside the bar
  let asked = null;   // the button that asked, so focus can go back to it
  function ask(from) {
    asked = from;
    bar.querySelector('#drillAsk').textContent = T.confirm(Object.keys(state.answers).length, items.length);
    bar.classList.add('is-asking');
    barRoom();
    bar.querySelector('.drill-yes').focus();
  }
  function unask() {
    bar.classList.remove('is-asking');
    barRoom();
    if (asked) asked.focus({ preventScroll: true });
    asked = null;
  }

  // --- events ---------------------------------------------------------------
  start.querySelector('button').addEventListener('click', begin);
  const forward = (e) => { if (paged && state.screen < screens.length - 1) advance(); else ask(e.currentTarget); };
  [bar, endWrap].forEach((box) => box.querySelector('button').addEventListener('click', forward));
  if (paged) endWrap.querySelector('.sim-quit').addEventListener('click', (e) => ask(e.currentTarget));
  bar.querySelector('.drill-yes').addEventListener('click', () => finish(false, false));
  bar.querySelector('.drill-no').addEventListener('click', unask);
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape' && asked) unask(); });
  result.addEventListener('click', (e) => { if (e.target.closest('.drill-retry')) reset(); });
  result.addEventListener('submit', (e) => { e.preventDefault(); mail(e.target); });
  article.addEventListener('click', (e) => {
    const option = e.target.closest('.drill-opts li');
    if (option) pick(option);
  });
  article.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const option = e.target.closest('.drill-opts li');
    if (option && state.status === 'running') { e.preventDefault(); pick(option); }
  });

  // --- pick up where the visitor left off -------------------------------------
  const saved = load();
  if (saved && saved.status === 'running' && saved.end) {
    state = saved;
    if (secondsLeft() > 0) run(); else finish(true, true);
  } else if (saved && saved.status === 'done') {
    state = saved;
    showResult();
  } else {
    render();
  }
})();
