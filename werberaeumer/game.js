'use strict';

const MAX_LIVES = 3;
const STORE_KEY = 'werberaeumer';

const SITES = [
  {
    name: 'Landküche', url: 'www.landkueche.example/rezepte/apfelkuchen', color: '#b4532a',
    nav: ['Rezepte', 'Backen', 'Saison', 'Tipps'], icon: '🍎', kicker: 'Rezept der Woche',
    title: 'Omas Apfelkuchen vom Blech', action: 'Rezept drucken',
    text: [
      'Dieser Kuchen gelingt immer. Der Teig ist in zehn Minuten gerührt und die Äpfel dürfen ruhig etwas säuerlich sein.',
      'Für ein Blech brauchst du 250 g Butter, 200 g Zucker, 4 Eier, 400 g Mehl, ein Päckchen Backpulver und 1,5 kg Äpfel.',
      'Bei 180 Grad etwa 40 Minuten backen. Noch warm mit Zimt und Zucker bestreuen.',
    ],
  },
  {
    name: 'Der Tagesbote', url: 'www.tagesbote.example/lokales/stadtfest', color: '#1f4e79',
    nav: ['Lokales', 'Politik', 'Sport', 'Wetter'], icon: '🎪', kicker: 'Lokales',
    title: 'Stadtfest lockt Tausende in die Altstadt', action: 'Weiterlesen',
    text: [
      'Bei bestem Wetter feierte die Stadt am Wochenende ihr 40. Stadtfest. Schon am Samstagmittag waren die Gassen voll.',
      'Besonders beliebt waren der Kunsthandwerkermarkt am Rathaus und die Bühne der Musikschule auf dem Marktplatz.',
      'Die Veranstalter zogen am Sonntagabend eine zufriedene Bilanz und kündigten das nächste Fest für den Juni an.',
    ],
  },
  {
    name: 'Gartenfreund', url: 'www.gartenfreund.example/gemuese/tomaten', color: '#3d7a3a',
    nav: ['Gemüse', 'Blumen', 'Rasen', 'Kalender'], icon: '🍅', kicker: 'Gemüsegarten',
    title: 'Tomaten ausgeizen: So klappt die Ernte', action: 'Pflanzkalender öffnen',
    text: [
      'Wer große Früchte möchte, entfernt regelmäßig die Seitentriebe in den Blattachseln. Das nennt man Ausgeizen.',
      'Am besten geht das morgens. Die jungen Triebe lassen sich dann einfach mit den Fingern abknipsen.',
      'Gegossen wird immer von unten. Nasse Blätter fördern die Braunfäule.',
    ],
  },
  {
    name: 'Wetterblick', url: 'www.wetterblick.example/vorhersage/wochenende', color: '#0d7c8c',
    nav: ['Heute', '7 Tage', 'Regenradar', 'Pollen'], icon: '☀️', kicker: 'Vorhersage',
    title: 'Das Wochenende wird sonnig und warm', action: '7-Tage-Vorhersage',
    text: [
      'Ein Hoch über Mitteleuropa sorgt für ruhiges Sommerwetter. Am Samstag werden bis zu 26 Grad erreicht.',
      'Am Sonntag ziehen im Westen einzelne Wolken auf. Es bleibt aber meist trocken.',
      'Zum Wochenbeginn wird es wechselhafter. Dann sind auch Schauer möglich.',
    ],
  },
];

const x = '<button class="x" type="button" data-act="close" aria-label="Schließen"><i>✕</i></button>';

// Class names avoid "ad" and "cookie": content blockers hide elements named like that.
// Every ad root has class "box". data-act="close" closes it, data-act="trap" is a
// mine. Ads without data-act on the root (cookie, newsletter) have a harmless body.
const ADS = {
  banner: {
    variants: [
      { e: '🛍️', t: 'SOMMER-SCHLUSSVERKAUF', s: 'Bis zu 70 % auf alles!', b: 'Jetzt shoppen' },
      { e: '🍳', t: 'Wunderpfanne PRO', s: 'Nie wieder Anbrennen! Nur 19,99 €', b: 'Zum Angebot' },
      { e: '🏖️', t: 'Mallorca ab 199 €', s: '7 Tage Sonne, Flug und Hotel', b: 'Jetzt buchen' },
      { e: '😱', t: 'Abnehmen im Schlaf?', s: 'Dieser Trick macht Ärzte sprachlos', b: 'Mehr erfahren' },
    ],
    html: v => `<div class="box box-sale" data-act="trap">${x}<div class="box-emoji">${v.e}</div><strong>${v.t}</strong><p>${v.s}</p><span class="cta">${v.b}</span></div>`,
    wrong: 'Du hast auf die Werbung geklickt. So landest du auf einer fremden Seite. Nur das kleine X in der Ecke schließt sie.',
    right: 'Das kleine X in der Ecke war richtig.',
  },
  fakeButton: {
    html: () => `<div class="box box-fakebutton" data-act="trap">${x}<div class="box-emoji">🦻</div><strong>Hörgeräte zum Nulltarif</strong><p>Nur noch heute: Gratis-Test sichern!</p><span class="cta cta-close">✖ SCHLIESSEN</span></div>`,
    wrong: 'Der große Knopf „Schließen“ gehört zur Werbung. Er öffnet sie, statt sie zu schließen. Das echte X ist klein und unauffällig.',
    right: 'Genau. Der große Knopf war eine Falle, das kleine X ist echt.',
  },
  fakeX: {
    html: () => `<div class="box box-fakex" data-act="trap">${x}<span class="fake-x">✖</span><strong>Matratzen-Wunder</strong><p>Rückenschmerzen? Weg in 7 Nächten!</p><span class="fake-x-hint">⬆ Hier schließen</span></div>`,
    wrong: 'Das große rote X ist nur aufgemalt und gehört zum Werbebild. Das echte X ist klein, grau und sitzt ganz am Rand.',
    right: 'Richtig. Das auffällige X war nur aufgemalt.',
  },
  keks: {
    pos: 'bottom',
    html: () => `<div class="box box-keks"><strong>🍪 Wir schätzen Ihre Privatsphäre</strong><p>Wir und unsere 847 Partner verwenden Cookies, um Ihnen passende Werbung zu zeigen.</p><div class="keks-row"><button type="button" class="keks-no" data-act="close">Nur notwendige</button><button type="button" class="keks-yes" data-act="trap">Alle akzeptieren</button></div></div>`,
    wrong: '„Alle akzeptieren“ erlaubt Hunderten Firmen, dich mit Werbung zu verfolgen. Nimm immer „Nur notwendige“ oder „Ablehnen“.',
    right: '„Nur notwendige“ reicht völlig. Die Seite funktioniert trotzdem.',
  },
  virus: {
    html: () => `<div class="box box-virus" data-act="trap"><div class="virus-bar">Systemwarnung${x}</div><div class="virus-body"><div class="box-emoji">⚠️</div><strong>WARNUNG! 3 Viren gefunden!</strong><p>Ihr Gerät ist in Gefahr. Sofort handeln!</p><div class="virus-row"><span class="cta">Jetzt bereinigen</span><span class="cta cta-grey">Abbrechen</span></div></div></div>`,
    wrong: 'Eine Webseite kann dein Gerät gar nicht untersuchen. Solche Warnungen sind immer Betrug. Auch „Abbrechen“ gehört dazu.',
    right: 'Sehr gut. Solche Virenwarnungen im Browser sind immer gelogen.',
  },
  prize: {
    html: () => `<div class="box box-prize" data-act="trap">${x}<div class="box-emoji">🎉</div><strong>GLÜCKWUNSCH!</strong><p>Sie sind der 1.000.000. Besucher und haben ein Smartphone gewonnen!</p><span class="cta">Gewinn abholen</span></div>`,
    wrong: 'Im Internet verschenkt niemand etwas. Wer hier klickt, soll am Ende seine Adresse und Bankdaten eintragen.',
    right: 'Richtig. Solche Gewinne gibt es nicht.',
  },
  countdown: {
    html: () => `<div class="box box-video" data-act="trap"><div class="video-screen"><span class="video-play">▶</span><span>Mega-Staubsauger X9000</span></div><div class="video-bar"><span>Anzeige</span><span class="skip">Werbung endet in <b>5</b></span></div></div>`,
    wrong: 'Zu ungeduldig. Bei dieser Werbung erscheint „Überspringen“ erst nach ein paar Sekunden. Einfach abwarten.',
    right: 'Gut gewartet. Erst als „Überspringen“ da war, hast du geklickt.',
  },
  newsletter: {
    html: () => `<div class="box box-letter"><strong>Nichts mehr verpassen!</strong><p>Trag dich ein und erhalte täglich unsere besten Tipps.</p><span class="fake-input" data-act="trap">Deine E-Mail-Adresse</span><span class="cta" data-act="trap">Anmelden</span><button type="button" class="tiny-link" data-act="close">Nein danke, ich möchte nichts Neues erfahren</button></div>`,
    wrong: 'Hier sollst du deine E-Mail-Adresse abgeben. Danach kommt täglich Werbung per E-Mail. Such den kleinen Text „Nein danke“.',
    right: 'Genau. Ohne X hilft der kleine Text „Nein danke“.',
  },
  exit: {
    html: () => `<div class="box box-exit" data-act="trap"><strong>HALT! Geh noch nicht!</strong><p>Nur für dich: 10 € Gutschein. Läuft in 2 Minuten ab!</p><span class="cta">Gutschein sichern</span><button type="button" class="tiny-link" data-act="close">Nein, weiter zur Seite</button></div>`,
    wrong: 'Zeitdruck ist ein Trick. Der Gutschein läuft nicht wirklich ab. Der kleine Text darunter bringt dich zurück zur Seite.',
    right: 'Richtig. Von Zeitdruck lässt du dich nicht hetzen.',
  },
  native: {
    pos: 'inline',
    html: () => `<div class="box box-native" data-act="trap"><span class="native-tag">Anzeige</span>${x}<span class="cta">⬇ JETZT HERUNTERLADEN</span><p>Kostenlos · Schnell · Sicher</p></div>`,
    wrong: 'Dieser Knopf sah aus, als gehöre er zur Seite. Das kleine Wort „Anzeige“ darüber verrät: Es ist Werbung.',
    right: 'Gut gesehen. „Anzeige“ heißt immer Werbung.',
  },
};

const LEVELS = [
  {
    title: 'Das kleine X', ads: ['banner', 'banner', 'banner'],
    intro: 'Jede Werbung hat irgendwo ein kleines X, meistens oben rechts. Nur dort klicken. Die Werbung selbst nicht berühren.',
    rule: 'Das kleine X in der Ecke schließt die Werbung. Alles andere öffnet sie.',
  },
  {
    title: 'Der falsche Knopf', ads: ['fakeButton', 'banner', 'fakeButton', 'banner'],
    intro: 'Manche Werbung hat einen großen Knopf, auf dem „Schließen“ steht. Das ist eine Falle. Such weiter nach dem kleinen X.',
    rule: 'Große, bunte Knöpfe gehören zur Werbung, auch wenn „Schließen“ draufsteht.',
  },
  {
    title: 'Kekse', ads: ['keks', 'banner', 'fakeButton'],
    intro: 'Fast jede Seite fragt nach „Cookies“. Der große Knopf erlaubt alles. Nimm den kleinen: „Nur notwendige“.',
    rule: 'Bei Cookies „Nur notwendige“ oder „Ablehnen“ wählen, nie „Alle akzeptieren“.',
  },
  {
    title: 'Falscher Alarm', ads: ['virus', 'prize', 'banner'],
    intro: 'Jetzt wird gelogen: Viruswarnungen und Gewinne. Beides ist Werbung. Nicht erschrecken, nicht freuen, nur das X suchen.',
    rule: 'Eine Webseite kann dein Gerät nicht prüfen. Viruswarnungen und Gewinne im Browser sind immer gelogen.',
  },
  {
    title: 'Geduld', ads: ['countdown', 'fakeX', 'keks'],
    intro: 'Manche Werbung lässt sich erst nach ein paar Sekunden schließen. Und manches X ist nur aufgemalt. In Ruhe hinschauen.',
    rule: 'Manchmal erscheint das X erst nach ein paar Sekunden. Abwarten, nicht klicken.',
  },
  {
    title: 'Nein danke', ads: ['newsletter', 'exit', 'fakeButton', 'banner'],
    intro: 'Hier fehlt das X manchmal ganz. Dann gibt es einen kleinen, unscheinbaren Text wie „Nein danke“.',
    rule: 'Kein X da? Dann such den kleinen Text „Nein danke“.',
  },
  {
    title: 'Getarnt', ads: ['native', 'fakeX', 'prize', 'countdown'],
    intro: 'Manche Werbung tut so, als gehöre sie zur Seite. Achte auf das kleine Wort „Anzeige“.',
    rule: 'Steht irgendwo klein „Anzeige“ oder „Gesponsert“, ist es Werbung, egal wie echt es aussieht.',
  },
  {
    title: 'Der ganze Wahnsinn', ads: ['native', 'keks', 'virus', 'newsletter', 'countdown', 'fakeX', 'prize', 'fakeButton'],
    intro: 'Alles auf einmal, wie im echten Internet. Lass dir Zeit. Eine Werbung nach der anderen.',
    rule: 'Im Zweifel gar nicht klicken. Lieber die ganze Seite schließen.',
  },
];

const PRAISE = ['Sauber weggeklickt!', 'Genau so!', 'Weg damit!', 'Richtig!'];

const $ = id => document.getElementById(id);
const stage = $('stage');
const site = $('site');
const coach = $('coach');
const views = ['menu', 'play', 'sheet'];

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
  $('play-next').textContent = stars.length ? 'Weiterspielen' : 'Spielen';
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

const HELP = ['help', 'Zeig mir, wo ich klicken muss'];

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
  const s = SITES[index % SITES.length];
  Object.assign(state, { level: index, lives: MAX_LIVES, left: lv.ads.length, seconds: 0, running: false });

  stage.querySelectorAll('.box').forEach(ad => ad.remove());
  stage.classList.remove('stage-over');
  stage.style.setProperty('--site', s.color);
  $('address').textContent = s.url;
  site.innerHTML = `
    <div class="site-head"><b>${s.name}</b><span>${s.nav.join(' · ')}</span></div>
    <div class="site-body">
      <span class="site-kicker">${s.kicker}</span>
      <h3>${s.title}</h3>
      <div class="site-hero">${s.icon}</div>
      <p>${s.text[0]}</p>
      <div id="inline-slot"></div>
      <p><span class="site-action">${s.action}</span></p>
      <p>${s.text[1]}</p>
      <p>${s.text[2]}</p>
    </div>`;

  renderHud();
  setCoach('tip', `Runde ${index + 1} von ${LEVELS.length}`, lv.title, lv.intro, [['start', 'Los geht’s', true]]);
  show('play');
}

function startLevel() {
  state.running = true;
  setCoach('tip', 'Tipp', LEVELS[state.level].title, LEVELS[state.level].intro, [HELP]);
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
  const variant = def.variants && def.variants[Math.floor(Math.random() * def.variants.length)];
  const tpl = document.createElement('template');
  tpl.innerHTML = def.html(variant);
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
    ad.querySelector('.skip').outerHTML = '<button type="button" class="skip skip-ready" data-act="close">Überspringen ✕</button>';
  }, 1000);
  state.timers.push(id);
}

function closeAd(ad) {
  const def = ADS[ad.dataset.kind];
  ad.classList.add('box-closing');
  setTimeout(() => ad.remove(), 180);
  state.left--;
  renderHud();
  if (state.left === 0) return finish(true);
  setCoach('good', 'Richtig', PRAISE[Math.floor(Math.random() * PRAISE.length)], def.right, [HELP]);
}

function hitTrap(ad) {
  const def = ADS[ad.dataset.kind];
  state.lives--;
  ad.classList.remove('box-shake');
  void ad.offsetWidth; // restart the shake animation
  ad.classList.add('box-shake');
  if (state.lives === 0) return finish(false, def.wrong);
  state.left++;
  spawn('banner');
  renderHud();
  setCoach('bad', 'Fehlklick', 'Das war eine Falle', `${def.wrong} Zur Strafe ist neue Werbung aufgegangen.`, [HELP]);
}

function finish(won, reason) {
  state.running = false;
  clearTimers();
  renderHud();
  const last = state.level === LEVELS.length - 1;
  if (!won) {
    stage.classList.add('stage-over');
    setCoach('bad', 'Zu viele Fehlklicks', 'Die Werbung hat gewonnen', `${reason} Macht nichts, gleich nochmal.`,
      [['retry', 'Nochmal versuchen', true], ['menu', 'Zur Übersicht']]);
    return;
  }
  const stars = state.lives;
  saveStars(state.level, stars);
  setCoach('win', `Geschafft  ${starText(stars)}`, 'Die Seite ist werbefrei',
    `<b>Merksatz:</b> ${LEVELS[state.level].rule}`,
    [last ? ['sheet', 'Zum Spickzettel', true] : ['next', 'Nächste Runde', true], ['retry', 'Nochmal'], ['menu', 'Zur Übersicht']]);
}

function showHelp() {
  const ads = stage.querySelectorAll('.box');
  const top = ads[ads.length - 1];
  if (!top) return;
  const target = top.querySelector('[data-act="close"]');
  if (!target) {
    setCoach('tip', 'Hilfe', 'Kurz warten', 'Bei der Video-Werbung erscheint gleich „Überspringen“. Bis dahin nichts anklicken.', [HELP]);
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
