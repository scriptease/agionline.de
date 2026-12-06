'use strict';

// All visible text comes from T: the lang/*.js file the page loaded (see i18n.js).

const MAX_LIVES = 3;
const STORE_KEY = 'werberaeumer';

// Look of the four invented websites; their texts are T.sites.
const SITE_LOOK = [
  { color: '#b4532a', icon: '🍎' },
  { color: '#1f4e79', icon: '🎪' },
  { color: '#3d7a3a', icon: '🍅' },
  { color: '#0d7c8c', icon: '☀️' },
];

const BANNER_EMOJI = ['🛍️', '🍳', '🏖️', '😱'];

const x = () => `<button class="x" type="button" data-act="close" aria-label="${T.ui.close}"><i>✕</i></button>`;

// Markup per ad type; t is its text block from T.ads, i the banner variant.
// Class names stay clear of "ad" and "cookie" because content blockers hide such elements.
// Every ad root has class "box". data-act="close" closes it, data-act="trap" is a
// mine. Ads without data-act on the root (keks, newsletter) have a harmless body.
const ADS = {
  banner: {
    html: (t, i) => `<div class="box box-sale" data-act="trap">${x()}<div class="box-emoji">${BANNER_EMOJI[i]}</div><strong>${t.variants[i].t}</strong><p>${t.variants[i].s}</p><span class="cta">${t.variants[i].b}</span></div>`,
  },
  fakeButton: {
    html: t => `<div class="box box-fakebutton" data-act="trap">${x()}<div class="box-emoji">🦻</div><strong>${t.t}</strong><p>${t.s}</p><span class="cta cta-close">${t.b}</span></div>`,
  },
  fakeX: {
    html: t => `<div class="box box-fakex" data-act="trap">${x()}<span class="fake-x">✖</span><strong>${t.t}</strong><p>${t.s}</p><span class="fake-x-hint">${t.hint}</span></div>`,
  },
  keks: {
    pos: 'bottom',
    html: t => `<div class="box box-keks"><strong>${t.t}</strong><p>${t.s}</p><div class="keks-row"><button type="button" class="keks-no" data-act="close">${t.no}</button><button type="button" class="keks-yes" data-act="trap">${t.yes}</button></div></div>`,
  },
  virus: {
    html: t => `<div class="box box-virus" data-act="trap"><div class="virus-bar">${t.bar}${x()}</div><div class="virus-body"><div class="box-emoji">⚠️</div><strong>${t.t}</strong><p>${t.s}</p><div class="virus-row"><span class="cta">${t.b}</span><span class="cta cta-grey">${t.cancel}</span></div></div></div>`,
  },
  prize: {
    html: t => `<div class="box box-prize" data-act="trap">${x()}<div class="box-emoji">🎉</div><strong>${t.t}</strong><p>${t.s}</p><span class="cta">${t.b}</span></div>`,
  },
  countdown: {
    html: t => `<div class="box box-video" data-act="trap"><div class="video-screen"><span class="video-play">▶</span><span>${t.product}</span></div><div class="video-bar"><span>${t.label}</span><span class="skip">${t.wait} <b>5</b></span></div></div>`,
  },
  newsletter: {
    html: t => `<div class="box box-letter"><strong>${t.t}</strong><p>${t.s}</p><span class="fake-input" data-act="trap">${t.input}</span><span class="cta" data-act="trap">${t.b}</span><button type="button" class="tiny-link" data-act="close">${t.no}</button></div>`,
  },
  exit: {
    html: t => `<div class="box box-exit" data-act="trap"><strong>${t.t}</strong><p>${t.s}</p><span class="cta">${t.b}</span><button type="button" class="tiny-link" data-act="close">${t.no}</button></div>`,
  },
  native: {
    pos: 'inline',
    html: t => `<div class="box box-native" data-act="trap"><span class="native-tag">${t.tag}</span>${x()}<span class="cta">${t.b}</span><p>${t.s}</p></div>`,
  },
};

// Which ads each round opens; title, intro and rule are T.levels.
const LEVEL_ADS = [
  ['banner', 'banner', 'banner'],
  ['fakeButton', 'banner', 'fakeButton', 'banner'],
  ['keks', 'banner', 'fakeButton'],
  ['virus', 'prize', 'banner'],
  ['countdown', 'fakeX', 'keks'],
  ['newsletter', 'exit', 'fakeButton', 'banner'],
  ['native', 'fakeX', 'prize', 'countdown'],
  ['native', 'keks', 'virus', 'newsletter', 'countdown', 'fakeX', 'prize', 'fakeButton'],
];
const LEVELS = T.levels.map((level, i) => ({ ...level, ads: LEVEL_ADS[i] }));

const U = T.ui;

document.body.insertAdjacentHTML('afterbegin', `${mast()}
<main>
  <section id="menu" class="view">
    <div class="intro">
      <h1>${U.h1}</h1>
      <p>${U.lead}</p>
      <button class="btn btn-main" id="play-next" type="button"></button>
    </div>
    <div class="field" id="field"></div>
    <p class="menu-foot"><button class="link" id="open-sheet" type="button">${U.openSheet}</button></p>
    <p class="menu-foot">${U.moreMenu} <a class="link" href="${PART2[LANG]}">${U.moreLink}</a></p>
  </section>

  <section id="play" class="view" hidden>
    <div class="browser">
      <div class="chrome" aria-hidden="true">
        <span class="dots"><i></i><i></i><i></i></span>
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
      <p class="sheet-more">${U.sheetMore} <a class="link" href="${PART2[LANG]}">${U.sheetMoreLink}</a></p>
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

const state = { level: 0, lives: MAX_LIVES, left: 0, seconds: 0, running: false, timers: [] };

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

function renderHud() {
  $('hud-left').textContent = state.left;
  $('hud-lives').textContent = '♥'.repeat(state.lives) + '♡'.repeat(MAX_LIVES - state.lives);
  $('hud-time').textContent = `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, '0')}`;
}

function clearTimers() {
  state.timers.forEach(clearInterval);
  state.timers = [];
}

function openLevel(index) {
  clearTimers();
  const lv = LEVELS[index];
  const s = T.sites[index % T.sites.length];
  const look = SITE_LOOK[index % SITE_LOOK.length];
  Object.assign(state, { level: index, lives: MAX_LIVES, left: lv.ads.length, seconds: 0, running: false });

  stage.querySelectorAll('.box').forEach(ad => ad.remove());
  stage.classList.remove('stage-over');
  stage.style.setProperty('--site', look.color);
  $('address').textContent = s.url;
  site.innerHTML = `
    <div class="site-head"><b>${s.name}</b><span>${s.nav.join(' · ')}</span></div>
    <div class="site-body">
      <span class="site-kicker">${s.kicker}</span>
      <h3>${s.title}</h3>
      <div class="site-hero">${look.icon}</div>
      <p>${s.text[0]}</p>
      <div id="inline-slot"></div>
      <p><span class="site-action">${s.action}</span></p>
      <p>${s.text[1]}</p>
      <p>${s.text[2]}</p>
    </div>`;

  renderHud();
  setCoach('tip', fill(U.round, { n: index + 1, of: LEVELS.length }), lv.title, lv.intro, [['start', U.go, true]]);
  show('play');
}

function startLevel() {
  state.running = true;
  setCoach('tip', U.tip, LEVELS[state.level].title, LEVELS[state.level].intro, [HELP]);
  state.timers.push(setInterval(() => { state.seconds++; renderHud(); }, 1000));
  const kinds = [...LEVELS[state.level].ads].sort(() => Math.random() - 0.5);
  kinds.forEach((kind, i) => state.timers.push(setTimeout(() => spawn(kind), 350 * i)));
}

function place(ad) {
  if (ad.dataset.pos !== 'float') return;
  const maxX = stage.clientWidth - ad.offsetWidth;
  const maxY = stage.clientHeight - ad.offsetHeight;
  ad.style.left = `${Math.max(0, ad.dataset.fx * maxX)}px`;
  ad.style.top = `${Math.max(0, ad.dataset.fy * maxY)}px`;
}

function spawn(kind) {
  const def = ADS[kind];
  const t = T.ads[kind];
  const tpl = document.createElement('template');
  tpl.innerHTML = def.html(t, t.variants ? Math.floor(Math.random() * t.variants.length) : 0);
  const ad = tpl.content.firstElementChild;
  ad.dataset.kind = kind;
  ad.dataset.pos = def.pos || 'float';
  ad.dataset.fx = Math.random();
  ad.dataset.fy = Math.random();
  (def.pos === 'inline' ? $('inline-slot') : stage).append(ad);
  place(ad);
  if (kind === 'countdown') runCountdown(ad);
}

function runCountdown(ad) {
  let n = 5;
  const id = setInterval(() => {
    n--;
    if (n > 0) {
      ad.querySelector('.skip b').textContent = n;
      return;
    }
    clearInterval(id);
    ad.querySelector('.skip').outerHTML = `<button type="button" class="skip skip-ready" data-act="close">${T.ads.countdown.skip}</button>`;
  }, 1000);
  state.timers.push(id);
}

function closeAd(ad) {
  ad.classList.add('box-closing');
  setTimeout(() => ad.remove(), 180);
  state.left--;
  renderHud();
  if (state.left === 0) return finish(true);
  setCoach('good', U.right, T.praise[Math.floor(Math.random() * T.praise.length)], T.ads[ad.dataset.kind].right, [HELP]);
}

function hitTrap(ad) {
  const why = T.ads[ad.dataset.kind].wrong;
  state.lives--;
  ad.classList.remove('box-shake');
  void ad.offsetWidth; // restart the shake animation
  ad.classList.add('box-shake');
  if (state.lives === 0) return finish(false, why);
  state.left++;
  spawn('banner');
  renderHud();
  setCoach('bad', U.miss, U.missTitle, `${why} ${U.punish}`, [HELP]);
}

function finish(won, reason) {
  state.running = false;
  clearTimers();
  renderHud();
  const last = state.level === LEVELS.length - 1;
  if (!won) {
    stage.classList.add('stage-over');
    setCoach('bad', U.lost, U.lostTitle, `${reason} ${U.lostText}`,
      [['retry', U.retry, true], ['menu', U.toMenu]]);
    return;
  }
  const stars = state.lives;
  saveStars(state.level, stars);
  setCoach('win', `${U.won}  ${starText(stars)}`, U.wonTitle,
    `<b>${U.rule}</b> ${LEVELS[state.level].rule}`,
    [last ? ['sheet', U.toSheet, true] : ['next', U.next, true], ['retry', U.again], ['menu', U.toMenu]]);
}

function showHelp() {
  const ads = stage.querySelectorAll('.box');
  const top = ads[ads.length - 1];
  if (!top) return;
  const target = top.querySelector('[data-act="close"]');
  if (!target) {
    setCoach('tip', U.helpTag, U.waitTitle, U.waitText, [HELP]);
    return;
  }
  target.classList.add('hint');
  setTimeout(() => target.classList.remove('hint'), 2600);
}

stage.addEventListener('click', e => {
  const ad = e.target.closest('.box');
  if (!ad || !state.running || ad.classList.contains('box-closing')) return;
  const hit = e.target.closest('[data-act]');
  if (!hit) return;
  if (hit.dataset.act === 'close') closeAd(ad);
  else hitTrap(ad);
});

coach.addEventListener('click', e => {
  const go = e.target.closest('[data-go]')?.dataset.go;
  if (go === 'start') startLevel();
  else if (go === 'help') showHelp();
  else if (go === 'retry') openLevel(state.level);
  else if (go === 'next') openLevel(state.level + 1);
  else if (go === 'menu') leave();
  else if (go === 'sheet') renderSheet();
});

function leave() {
  state.running = false;
  clearTimers();
  renderMenu();
}

$('field').addEventListener('click', e => {
  const cell = e.target.closest('[data-level]');
  if (cell) openLevel(Number(cell.dataset.level));
});
$('play-next').addEventListener('click', e => openLevel(Number(e.currentTarget.dataset.level)));
$('home').addEventListener('click', leave);
$('open-sheet').addEventListener('click', renderSheet);
$('sheet-back').addEventListener('click', renderMenu);
$('sheet-print').addEventListener('click', () => window.print());
window.addEventListener('resize', () => stage.querySelectorAll('.box').forEach(place));

renderMenu();
