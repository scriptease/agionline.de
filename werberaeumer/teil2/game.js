'use strict';

// All visible text comes from T: the lang/*.js file the page loaded (see ../i18n.js).

const MAX_LIVES = 3;
const STORE_KEY = 'werberaeumer-teil2';
const U = T.ui;
const C = T.c;
const BLUE = '#0369a1';

// Page building blocks. Inside a page, data-act decides what a click does:
//   ok     the right answer, goes to the next step
//   trap   a mine, data-why names the explanation in T.why
//   toggle checkbox, radio: one of a group
//   next   "continue" button: a mine while a selected option still has data-why
const acts = (act, why) => `data-act="${act}"${why ? ` data-why="${why}"` : ''}`;

const head = (name, nav) => `<div class="site-head"><b>${name}</b><span>${nav}</span></div>`;

const hit = (act, why, paid, h) => `
  <button type="button" class="hit${h.url ? '' : ' hit-box'}" ${acts(act, why)}>
    <span class="hit-line">${paid ? `<span class="hit-tag">${C.paid}</span>` : ''}${h.url ? `<span class="hit-url">${h.url}</span>` : ''}</span>
    <span class="hit-title">${h.title}</span>
    <span class="hit-text">${h.text}</span>
  </button>`;

const findPage = (query, hits) => `
  <div class="find-head"><span class="find-logo">${C.find}</span><span class="find-field">${query}</span></div>
  <div class="hits">${hits.join('')}</div>`;

const card = (act, why, badge, c) => `
  <button type="button" class="karte${badge ? ' karte-top' : ''}" ${acts(act, why)}>
    ${badge ? `<span class="karte-badge">${badge}</span>` : ''}
    <span class="karte-info"><span class="marke">${c.name}</span><span>${C.flight}</span><span class="klein">${c.small}</span></span>
    <span class="preis">${c.price}</span>
  </button>`;

const tarif = (act, why, price, t) => `
  <button type="button" class="tarif${t.badge ? ' karte-top' : ''}" ${acts(act, why)}>
    ${t.badge ? `<span class="karte-badge">${t.badge}</span>` : ''}
    <b>${t.name}</b><span class="preis">${T.money(price)}</span><span class="klein">${t.list}</span>
  </button>`;

const crumbs = active => `<div class="schritte">${C.crumbs
  .map((s, i) => `<span${i === active ? ' class="hier"' : ''}>${i + 1} ${s}</span>`).join('')}</div>`;

// price undefined: a switch without a price (cookie settings).
const opt = ({ kind, on, why, price }, o) => `
  <button type="button" class="opt ${kind}${on ? ' on' : ''}" ${acts(kind === 'check' ? 'toggle' : 'radio', why)} data-price="${price || 0}">
    <span class="opt-text">${o.label}<small>${o.note}</small></span>${price === undefined ? '' : `<b>${price ? '+ ' : ''}${T.money(price)}</b>`}
  </button>`;

const total = `<div class="summe"><span>${C.total}</span><b data-total="59"></b></div>`;
const button = (act, why, label, extra = '') => `<button type="button" class="kauf${extra}" ${acts(act, why)}>${label}</button>`;
const small = (act, label) => `<button type="button" class="tiny-link" data-act="${act}">${label}</button>`;
const timer = (text, seconds) => text.replace('{t}', `<b data-timer="${seconds}">${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}</b>`);

const flight = (step, body) => `${head(C.airline, C.airlineNav)}${crumbs(step)}<div class="site-body">${body}</div>`;

const home = `${head(C.airline, C.airlineNav)}<div class="site-body">
  <h3>${C.homeTitle}</h3><div class="site-hero">✈️</div>
  <p>${C.homeText}</p>
  <p><span class="site-action">${C.homeAction}</span></p></div>`;

const veil = '<div class="schleier"></div>';

const seats = Array.from({ length: 30 }, (_, i) => `<i${i % 4 === 1 || i % 7 === 0 ? ' class="weg"' : ''}></i>`).join('');

const EXTRA_PRICES = [24, 9, 3, 89];
const extrasPage = ticked => flight(2, `<h3>${C.extrasTitle}</h3>${C.extras
  .map((o, i) => opt({ kind: 'check', on: ticked && i < 3, why: 'checked', price: EXTRA_PRICES[i] }, o)).join('')}${total}${button('next', '', C.next)}`);

// PAGES[round][step](s) builds one page from that step's texts s (T.levels).
// Returns html, and optionally color, overlay (a window above the page) and
// backOk (the right move is to leave the page).
const PAGES = [
  [s => ({
    color: '#d2451e',
    html: findPage(s.query, [
      hit('trap', 'paid', true, s.hits[0]), hit('trap', 'paid', true, s.hits[1]), hit('trap', 'paid', true, s.hits[2]),
      hit('trap', 'paid', true, s.hits[3]), hit('ok', '', false, s.hits[4]), hit('ok', '', false, s.hits[5]),
    ]),
  })],
  [s => ({
    color: '#d2451e',
    html: findPage(s.query, [
      hit('trap', 'lookalike', true, s.hits[0]), hit('trap', 'paid', true, s.hits[1]), hit('trap', 'paid', true, s.hits[2]),
      hit('trap', 'notAirline', false, s.hits[3]), hit('ok', '', false, s.hits[4]), hit('trap', 'notAirline', false, s.hits[5]),
    ]),
  })],
  [s => ({
    color: '#7c3aed',
    html: `${head(s.site, s.nav)}<div class="site-body"><h3>${s.heading}</h3>${[
      card('trap', 'bait', s.badge, s.cards[0]), card('trap', 'bait', '', s.cards[1]),
      card('ok', '', '', s.cards[2]), card('trap', 'notCheapest', '', s.cards[3]),
    ].join('')}</div>`,
  })],
  [s => ({
    color: '#be123c',
    backOk: true,
    html: `${head(s.site, s.nav)}<div class="site-body">
      <p class="eile">${timer(s.rush, 299)}</p>
      <h3>${s.heading}</h3>
      <div class="site-hero">🏝️</div>
      <p class="deal"><s>${s.was}</s> <b>${s.now}</b> ${s.per}</p>
      <p>${s.stars}</p>
      ${button('trap', 'scam', s.buy)}
      <p class="klein">${s.small}</p>
      ${button('trap', 'scam', s.bank, ' kauf-leise')}
    </div>`,
  })],
  [
    s => ({
      html: home,
      overlay: `${veil}<div class="box box-keks"><strong>${s.t}</strong><p>${s.s}</p>
        <div class="keks-row"><button type="button" class="keks-no" data-act="ok">${s.settings}</button>
        <button type="button" class="keks-yes" ${acts('trap', 'acceptAll')}>${s.all}</button></div></div>`,
    }),
    s => ({
      html: home,
      overlay: `${veil}<div class="box box-mitte box-wahl"><strong>${s.heading}</strong>
        <div class="opt opt-fest on"><span class="opt-text">${s.needed.label}<small>${s.needed.note}</small></span></div>
        ${s.opts.map(o => opt({ kind: 'check', on: true, why: 'tracking' }, o)).join('')}
        ${button('trap', 'acceptAll', s.all)}${small('next', s.save)}</div>`,
    }),
  ],
  [
    s => ({
      html: home,
      overlay: `${veil}<div class="box box-mitte box-wahl box-frage"><div class="box-emoji">🔔</div>
        <strong>${s.t}</strong><p>${s.s}</p>${button('trap', 'softAsk', s.yes)}${small('ok', s.no)}</div>`,
    }),
    s => ({
      html: home,
      overlay: `<div class="box box-system"><strong>${s.ask}</strong>
        <div class="sys-row"><button type="button" class="sys-btn" data-act="ok">${s.block}</button>
        <button type="button" class="sys-btn" ${acts('trap', 'allow')}>${s.allow}</button></div></div>`,
    }),
  ],
  [
    s => ({
      html: home,
      overlay: `${veil}<div class="box box-unten"><strong>${s.t}</strong><p>${s.s}</p>
        ${button('trap', 'app', s.open)}${small('ok', s.stay)}</div>`,
    }),
    s => ({
      html: home,
      overlay: `<div class="box box-voll"><button class="x" type="button" data-act="ok" aria-label="${U.close}"><i>✕</i></button>
        <div class="box-emoji">🎁</div><strong>${s.t}</strong>
        <button type="button" class="cta" ${acts('trap', 'app')}>${s.get}</button></div>`,
    }),
  ],
  [
    s => ({
      html: flight(0, `<h3>${s.heading}</h3><div class="tarife">${[
        tarif('ok', '', 59, s.tarifs[0]), tarif('trap', 'upsell', 99, s.tarifs[1]), tarif('trap', 'upsell', 149, s.tarifs[2]),
      ].join('')}</div>`),
    }),
    s => ({
      html: flight(1, `<h3>${s.heading}</h3><div class="sitze">${seats}</div>
        <p class="eile">${s.rush}</p>${button('trap', 'seat', s.pick)}${small('ok', s.skip)}`),
    }),
  ],
  [
    () => ({ html: extrasPage(true) }),
    s => ({
      html: extrasPage(false),
      overlay: `${veil}<div class="box box-mitte box-letter"><strong>${s.t}</strong><p>${s.s}</p>
        <button type="button" class="cta" ${acts('trap', 'shame')}>${s.yes}</button>${small('ok', s.no)}</div>`,
    }),
  ],
  [
    s => ({
      html: flight(3, `<h3>${s.heading}</h3>${[
        opt({ kind: 'radio', on: true, why: 'fee', price: 15 }, s.pays[0]),
        opt({ kind: 'radio', why: 'fee', price: 9 }, s.pays[1]),
        opt({ kind: 'radio', price: 0 }, s.pays[2]),
      ].join('')}${total}${button('next', '', C.next)}`),
    }),
    s => ({
      html: flight(3, `<h3>${s.heading}</h3>
        <p class="eile">${timer(s.rush, 179)}</p>
        <div class="zeile"><span>${s.line}</span><b>${T.money(59)}</b></div>
        ${opt({ kind: 'check', on: true, why: 'sneak', price: 19 }, s.flex)}
        ${total}${button('next', '', s.buy)}`),
    }),
  ],
];

const LEVELS = T.levels.map((level, i) => ({
  ...level,
  steps: level.steps.map((s, j) => ({ color: BLUE, ...s, ...PAGES[i][j](s) })),
}));

document.body.insertAdjacentHTML('afterbegin', `${mast()}
<main>
  <section id="menu" class="view">
    <div class="intro">
      <h1>${U.h1}</h1>
      <p>${U.lead}</p>
      <button class="btn btn-main" id="play-next" type="button"></button>
    </div>
    <div class="field" id="field"></div>
    <p class="menu-foot">
      <button class="link" id="open-sheet" type="button">${U.openSheet}</button>
      <a class="link" href="../">${U.backToOne}</a>
    </p>
  </section>

  <section id="play" class="view" hidden>
    <div class="browser">
      <div class="chrome">
        <button class="nav-back" id="back" type="button">${U.back}</button>
        <span class="address" id="address"></span>
      </div>
      <div class="stage" id="stage">
        <article class="site" id="site"></article>
      </div>
    </div>

    <aside class="side">
      <div class="hud">
        <div class="hud-box"><span class="hud-label">${U.hudLeft}</span><span class="hud-value" id="hud-left">0</span></div>
        <div class="hud-box"><span class="hud-label">${U.hudLives}</span><span class="hud-value hearts" id="hud-lives"></span></div>
        <div class="hud-box"><span class="hud-label">${U.hudTime}</span><span class="hud-value" id="hud-time">0:00</span></div>
      </div>
      <div class="coach" id="coach" aria-live="polite"></div>
    </aside>
  </section>

  <section id="sheet" class="view" hidden>
    <div class="sheet-paper">
      <h1>${U.sheetTitle}</h1>
      <p class="sheet-sub">${U.sheetSub}</p>
      <ol id="sheet-list"></ol>
      <p class="sheet-more">${U.sheetMore}</p>
      <div class="sheet-actions">
        <button class="btn btn-main" id="sheet-print" type="button">${U.print}</button>
        <button class="btn" id="sheet-back" type="button">${U.toMenu}</button>
      </div>
    </div>
  </section>
</main>`);

const $ = id => document.getElementById(id);
const stage = $('stage');
const site = $('site');
const coach = $('coach');
const views = ['menu', 'play', 'sheet'];
const HELP = ['help', U.help];

const state = { level: 0, step: 0, lives: MAX_LIVES, seconds: 0, running: false, clock: 0, ticker: 0 };

const currentStep = () => LEVELS[state.level].steps[state.step];

function loadStars() {
  try {
    const stars = JSON.parse(localStorage.getItem(STORE_KEY));
    return Array.isArray(stars) ? stars : [];
  } catch {
    return [];
  }
}

function saveStars(level, stars) {
  const all = loadStars();
  if ((all[level] || 0) >= stars) return;
  all[level] = stars;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    // private mode: progress is just not remembered
  }
}

function show(view) {
  views.forEach(v => { $(v).hidden = v !== view; });
  window.scrollTo(0, 0);
}

function starText(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

function renderMenu() {
  const stars = loadStars();
  $('field').innerHTML = LEVELS.map((lv, i) => `
    <button type="button" class="cell${stars[i] ? ' cell-done' : ''}" data-level="${i}">
      <span class="cell-num n${i + 1}">${i + 1}</span>
      <span class="cell-title">${lv.title}</span>
      <span class="cell-stars">${stars[i] ? starText(stars[i]) : '&nbsp;'}</span>
    </button>`).join('');
  const next = LEVELS.findIndex((_, i) => !stars[i]);
  $('play-next').dataset.level = next < 0 ? 0 : next;
  $('play-next').textContent = stars.length ? U.resume : U.play;
  show('menu');
}

function renderSheet() {
  $('sheet-list').innerHTML = LEVELS.map(lv => `<li>${lv.rule}</li>`).join('');
  show('sheet');
}

function setCoach(kind, tag, title, text, buttons = []) {
  coach.className = `coach coach-${kind}`;
  coach.innerHTML = `<span class="coach-tag">${tag}</span><h2>${title}</h2><p>${text}</p>`
    + `<div class="coach-actions">${buttons.map(([go, label, main]) =>
      `<button type="button" class="btn${main ? ' btn-main' : ''}" data-go="${go}">${label}</button>`).join('')}</div>`;
}

// Shows the current task, optionally after a comment on the last click.
function showTask(kind, tag, title, comment) {
  const task = currentStep().task;
  setCoach(kind, tag, title, comment ? `${comment} <b>${U.taskLabel}</b> ${task}` : task, [HELP]);
}

function renderHud(left = LEVELS[state.level].steps.length - state.step) {
  $('hud-left').textContent = left;
  $('hud-lives').textContent = '♥'.repeat(state.lives) + '♡'.repeat(MAX_LIVES - state.lives);
  $('hud-time').textContent = `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, '0')}`;
}

function renderTotal() {
  const el = site.querySelector('[data-total]');
  if (!el) return;
  const extra = [...site.querySelectorAll('.opt.on')].reduce((sum, o) => sum + Number(o.dataset.price), 0);
  el.textContent = T.money(Number(el.dataset.total) + extra);
}

function tickTimers() {
  site.querySelectorAll('[data-timer]').forEach(el => {
    const n = (Number(el.dataset.timer) || 300) - 1;
    el.dataset.timer = n;
    el.textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  });
}

function renderStep() {
  const step = currentStep();
  stage.querySelectorAll('.box, .schleier').forEach(el => el.remove());
  $('back').classList.remove('hint');
  stage.style.setProperty('--site', step.color);
  $('address').textContent = step.url;
  site.innerHTML = step.html;
  site.scrollTop = 0;
  if (step.overlay) stage.insertAdjacentHTML('beforeend', step.overlay);
  renderTotal();
}

function stopClocks() {
  clearInterval(state.clock);
  clearInterval(state.ticker);
}

function openLevel(index) {
  stopClocks();
  Object.assign(state, { level: index, step: 0, lives: MAX_LIVES, seconds: 0, running: false });
  stage.classList.remove('stage-over');
  stage.classList.add('stage-wait');
  renderStep();
  renderHud();
  setCoach('tip', fill(U.round, { n: index + 1, of: LEVELS.length }), LEVELS[index].title, LEVELS[index].intro, [['start', U.go, true]]);
  show('play');
}

function startLevel() {
  state.running = true;
  stage.classList.remove('stage-wait');
  state.clock = setInterval(() => { state.seconds++; renderHud(); }, 1000);
  state.ticker = setInterval(tickTimers, 1000);
  showTask('tip', U.task, LEVELS[state.level].title);
}

function advance() {
  const done = currentStep();
  if (state.step === LEVELS[state.level].steps.length - 1) return finish(true);
  state.step++;
  renderStep();
  renderHud();
  showTask('good', U.right, U.onward, done.right);
}

function mistake(why, el) {
  state.lives--;
  el.classList.remove('box-shake');
  void el.offsetWidth; // restart the shake animation
  el.classList.add('box-shake');
  renderHud();
  if (state.lives === 0) return finish(false, T.why[why]);
  showTask('bad', U.miss, U.missTitle, T.why[why]);
}

function finish(won, reason) {
  state.running = false;
  stopClocks();
  const last = state.level === LEVELS.length - 1;
  if (!won) {
    stage.classList.add('stage-over');
    setCoach('bad', U.lost, U.lostTitle, `${reason} ${U.lostText}`,
      [['retry', U.retry, true], ['menu', U.toMenu]]);
    return;
  }
  renderHud(0);
  stage.classList.add('stage-wait');
  saveStars(state.level, state.lives);
  setCoach('win', `${U.won}  ${starText(state.lives)}`, last ? U.booked : U.wonTitle,
    `<b>${U.rule}</b> ${LEVELS[state.level].rule}`,
    [last ? ['sheet', U.toSheet, true] : ['next', U.next, true], ['retry', U.again], ['menu', U.toMenu]]);
}

// The open window if there is one, else the page: the part that takes clicks.
const front = () => stage.querySelector('.box') || site;

// The element the player has to click next.
function helpTarget() {
  if (currentStep().backOk) return $('back');
  const wrong = front().querySelector('.opt.on[data-why]');
  if (wrong) return wrong.classList.contains('radio') ? front().querySelector('.radio:not([data-why])') : wrong;
  return front().querySelector('[data-act="ok"], [data-act="next"]');
}

function showHelp() {
  const target = helpTarget();
  document.querySelectorAll('.hint').forEach(el => el.classList.remove('hint'));
  target.scrollIntoView({ block: 'center', behavior: 'smooth' });
  target.classList.add('hint');
  setTimeout(() => target.classList.remove('hint'), 2600);
}

stage.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !state.running) return;
  const act = el.dataset.act;
  if (act === 'ok') return advance();
  if (act === 'trap') return mistake(el.dataset.why, el);
  if (act === 'next') {
    const wrong = front().querySelector('.opt.on[data-why]');
    return wrong ? mistake(wrong.dataset.why, el) : advance();
  }
  if (act === 'radio') stage.querySelectorAll('.radio').forEach(r => r.classList.remove('on'));
  el.classList.toggle('on');
  renderTotal();
});

$('back').addEventListener('click', () => {
  if (!state.running) return;
  if (currentStep().backOk) return advance();
  showTask('tip', U.hint, U.hintTitle, U.hintText);
});

function leave() {
  state.running = false;
  stopClocks();
  renderMenu();
}

coach.addEventListener('click', e => {
  const go = e.target.closest('[data-go]')?.dataset.go;
  if (go === 'start') startLevel();
  else if (go === 'help') showHelp();
  else if (go === 'retry') openLevel(state.level);
  else if (go === 'next') openLevel(state.level + 1);
  else if (go === 'menu') leave();
  else if (go === 'sheet') renderSheet();
});

$('field').addEventListener('click', e => {
  const cell = e.target.closest('[data-level]');
  if (cell) openLevel(Number(cell.dataset.level));
});
$('play-next').addEventListener('click', e => openLevel(Number(e.currentTarget.dataset.level)));
$('home').addEventListener('click', leave);
$('open-sheet').addEventListener('click', renderSheet);
$('sheet-back').addEventListener('click', renderMenu);
$('sheet-print').addEventListener('click', () => window.print());

renderMenu();
