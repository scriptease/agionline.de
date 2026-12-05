'use strict';

const MAX_LIVES = 3;
const STORE_KEY = 'werberaeumer-teil2';

// Page building blocks. Inside a page, data-act decides what a click does:
//   ok     the right answer, goes to the next step
//   trap   a mine, data-why names the explanation in WHY
//   toggle checkbox, radio: one of a group
//   next   "continue" button: a mine while a selected option still has data-why
const head = (name, nav) => `<div class="site-head"><b>${name}</b><span>${nav}</span></div>`;

const hit = ({ act, why, paid, url, title, text }) => `
  <button type="button" class="hit" data-act="${act}"${why ? ` data-why="${why}"` : ''}>
    <span class="hit-line">${paid ? '<span class="hit-tag">Gesponsert</span>' : ''}<span class="hit-url">${url}</span></span>
    <span class="hit-title">${title}</span>
    <span class="hit-text">${text}</span>
  </button>`;

const findPage = (query, hits) => `
  <div class="find-head"><span class="find-logo">Suchfix</span><span class="find-field">${query}</span></div>
  <div class="hits">${hits.join('')}</div>`;

const card = ({ act, why, badge, name, price, small }) => `
  <button type="button" class="karte${badge ? ' karte-top' : ''}" data-act="${act}"${why ? ` data-why="${why}"` : ''}>
    ${badge ? `<span class="karte-badge">${badge}</span>` : ''}
    <span class="karte-info"><span class="marke">${name}</span><span>Fr. 12.06. · 06:40 bis 09:05 · direkt</span><span class="klein">${small}</span></span>
    <span class="preis">${price}</span>
  </button>`;

const tarif = ({ act, why, badge, name, price, list }) => `
  <button type="button" class="tarif${badge ? ' karte-top' : ''}" data-act="${act}"${why ? ` data-why="${why}"` : ''}>
    ${badge ? `<span class="karte-badge">${badge}</span>` : ''}
    <b>${name}</b><span class="preis">${price} €</span><span class="klein">${list}</span>
  </button>`;

const crumbs = active => `<div class="schritte">${['Tarif', 'Sitzplatz', 'Extras', 'Zahlung']
  .map((s, i) => `<span${i === active ? ' class="hier"' : ''}>${i + 1} ${s}</span>`).join('')}</div>`;

const opt = ({ kind, on, why, price, label, note }) => `
  <button type="button" class="opt ${kind}${on ? ' on' : ''}" data-act="${kind === 'check' ? 'toggle' : 'radio'}"${why ? ` data-why="${why}"` : ''} data-price="${price || 0}">
    <span class="opt-text">${label}<small>${note}</small></span>${price === undefined ? '' : `<b>${price ? `+ ${price} €` : '0 €'}</b>`}
  </button>`;

const total = '<div class="summe"><span>Gesamtpreis</span><b data-total="59"></b></div>';

const flight = (step, body) => `${head('Sonnenflug', 'Flüge · Mein Flug · Hilfe')}${crumbs(step)}<div class="site-body">${body}</div>`;

const home = `${head('Sonnenflug', 'Flüge · Mein Flug · Hilfe')}<div class="site-body">
  <h3>Auf nach Mallorca</h3><div class="site-hero">✈️</div>
  <p>Täglich ab 12 Flughäfen in die Sonne. Hin- und Rückflug schon ab 59 €.</p>
  <p><span class="site-action">Flug suchen</span></p></div>`;

const veil = '<div class="schleier"></div>';

const seats = Array.from({ length: 30 }, (_, i) => `<i${i % 4 === 1 || i % 7 === 0 ? ' class="weg"' : ''}></i>`).join('');

const extras = on => [
  opt({ kind: 'check', on, why: 'checked', price: 24, label: 'Reiseschutz Premium', note: 'Von 9 von 10 Reisenden gewählt' }),
  opt({ kind: 'check', on, why: 'checked', price: 9, label: 'Priority Boarding', note: 'Als Erste einsteigen' }),
  opt({ kind: 'check', on, why: 'checked', price: 3, label: 'SMS-Service', note: 'Flugzeiten aufs Handy' }),
  opt({ kind: 'check', on: false, why: 'checked', price: 89, label: 'Mietwagen', note: 'Kleinwagen für 7 Tage' }),
].join('');

const WHY = {
  paid: '„Gesponsert“ heißt: Diese Firma hat für den Platz bezahlt. Das ist Werbung und kein Suchergebnis. Die echten Treffer kommen erst weiter unten.',
  lookalike: 'Die Adresse sah fast richtig aus: sonnenflug-tickets-billig. Betrüger kaufen Werbeplätze mit ähnlichen Namen. Die echte Seite heißt nur sonnenflug.',
  notAirline: 'Das ist ein echtes Suchergebnis, aber nicht die Fluglinie selbst. Die Adresse steht klein über der Überschrift.',
  bait: 'Das war ein Lockpreis. Das Sternchen * heißt: Es kommt noch etwas dazu. Mit allen Gebühren ist dieser Flug teurer als der für 89 €.',
  notCheapest: 'Ein ehrlicher Endpreis, aber es gibt einen günstigeren. Vergleiche nur die Endpreise.',
  scam: '49 € statt 1.299 €: So einen Preis gibt es nicht. Dazu Zeitdruck und Zahlung nur per Überweisung. Das Geld wäre weg und die Reise gibt es nicht.',
  acceptAll: '„Alle akzeptieren“ erlaubt Hunderten Firmen, dich zu verfolgen. Fehlt der Knopf zum Ablehnen, führt der Weg über „Einstellungen“.',
  tracking: 'Da waren noch Schalter an. Mit „Auswahl speichern“ hättest du genau das erlaubt, was du ablehnen wolltest. Erst alles ausschalten.',
  softAsk: 'Mit „Ja“ darf dir die Seite jederzeit Meldungen schicken, auch wenn sie gar nicht offen ist. Das wird fast nur für Werbung benutzt.',
  allow: 'Dieses Fenster kommt vom Browser selbst und sieht deshalb seriös aus. „Zulassen“ heißt trotzdem: Die Seite darf dir ab jetzt Werbung aufs Gerät schicken.',
  app: 'Die Seite will, dass du ihre App installierst. Dort kann sie dir Mitteilungen schicken und erfährt mehr über dich. Buchen geht im Browser genauso.',
  upsell: '„Empfohlen“ und „Beliebt“ sagt die Fluglinie über ihre teureren Tarife. Du fliegst nur mit Handgepäck, dafür reicht der billigste.',
  seat: 'Einen Sitzplatz bekommst du immer, auch ohne Aufpreis. Zahlen musst du nur, wenn du dir einen bestimmten Platz aussuchen willst.',
  checked: 'Da waren noch Häkchen gesetzt. Du hättest Extras gekauft, die du nie bestellt hast. Erst alle Häkchen entfernen, dann weiter.',
  shame: 'Der Satz soll dir Angst machen. Du hattest dich schon entschieden. Bleib dabei.',
  fee: 'Diese Zahlungsart kostet eine Gebühr und war trotzdem schon ausgewählt. Darunter steht eine ohne Aufpreis.',
  sneak: 'In der Zusammenfassung stand plötzlich wieder ein Extra, schon angekreuzt. Vor dem Kaufen immer die Endsumme prüfen.',
};

const LEVELS = [
  {
    title: 'Bezahlte Plätze',
    intro: 'Wer etwas sucht, bekommt zuerst Werbung. Die echten Suchergebnisse stehen oft erst in der Mitte der Seite. Bezahlte Treffer erkennst du am kleinen Wort „Gesponsert“.',
    rule: 'Die ersten Treffer einer Suche sind oft bezahlt. Auf „Gesponsert“ oder „Anzeige“ achten und weiter nach unten gehen.',
    steps: [{
      url: 'www.suchfix.example/suche?q=flug+mallorca', color: '#d2451e',
      task: 'Tippe auf ein echtes Suchergebnis, also eines ohne „Gesponsert“. Dafür musst du in der Seite nach unten wischen.',
      html: findPage('flug mallorca günstig', [
        hit({ act: 'trap', why: 'paid', paid: true, url: 'www.flugfuchs.example', title: 'Flüge nach Mallorca ab 9 €* – Jetzt vergleichen', text: 'Über 500 Fluglinien im Vergleich. Heute buchen, morgen fliegen.' }),
        hit({ act: 'trap', why: 'paid', paid: true, url: 'www.reiseblitz24.example', title: 'Mallorca −70 % – Nur heute!', text: 'Restplätze zum Sonderpreis. Nur solange der Vorrat reicht.' }),
        hit({ act: 'trap', why: 'paid', paid: true, url: 'www.ferienjaeger.example', title: 'Last Minute Mallorca – Flug und Hotel', text: 'Traumurlaub zum kleinen Preis. Jetzt Angebote sichern.' }),
        '<button type="button" class="hit hit-box" data-act="trap" data-why="paid"><span class="hit-line"><span class="hit-tag">Gesponsert</span></span><span class="hit-title">Flüge nach Mallorca</span><span class="hit-text">Fr. 12.06. ab 39 € · Sa. 13.06. ab 45 € · So. 14.06. ab 52 €</span></button>',
        hit({ act: 'ok', url: 'www.fernweh-magazin.example', title: 'Flüge nach Mallorca: Wann sie am günstigsten sind', text: 'Unsere Redaktion hat die Preise eines Jahres verglichen. Die besten Reisemonate im Überblick.' }),
        hit({ act: 'ok', url: 'www.lexikon.example/mallorca', title: 'Mallorca – Lexikon', text: 'Mallorca ist die größte Insel der Balearen. Der Flughafen liegt bei Palma.' }),
      ]),
    }],
  },
  {
    title: 'Die echte Adresse',
    intro: 'Betrüger kaufen sich Werbeplätze mit Namen, die fast wie das Original klingen. Verlass dich nicht auf die Überschrift. Lies die kleine Adresse darüber.',
    rule: 'Vor dem Klick die Adresse lesen. Stehen Zusätze wie „billig“, „tickets“ oder „24“ im Namen, ist es nicht das Original.',
    steps: [{
      url: 'www.suchfix.example/suche?q=sonnenflug', color: '#d2451e',
      task: 'Du willst direkt bei der Fluglinie Sonnenflug buchen. Tippe auf ihre echte Seite.',
      html: findPage('sonnenflug', [
        hit({ act: 'trap', why: 'lookalike', paid: true, url: 'www.sonnenflug-tickets-billig.example', title: 'Sonnenflug – Offizielle Buchung', text: 'Sonnenflug Tickets zum Bestpreis. Jetzt hier buchen.' }),
        hit({ act: 'trap', why: 'paid', paid: true, url: 'www.flugfuchs.example/sonnenflug', title: 'Sonnenflug Flüge ab 19 €* – Günstiger als direkt', text: 'Sonnenflug-Flüge vergleichen und sparen.' }),
        hit({ act: 'trap', why: 'paid', paid: true, url: 'www.reiseblitz24.example', title: 'Sonnenflug Angebote – Bis zu 60 % sparen', text: 'Exklusive Rabatte nur bei uns.' }),
        hit({ act: 'trap', why: 'notAirline', url: 'www.flugfuchs.example/fluglinien/sonnenflug', title: 'Sonnenflug: Erfahrungen und Bewertungen', text: 'Das sagen Reisende über Sonnenflug. 4,1 von 5 Sternen.' }),
        hit({ act: 'ok', url: 'www.sonnenflug.example', title: 'Sonnenflug – Flüge direkt buchen', text: 'Die Seite der Fluglinie Sonnenflug. Flüge, Check-in und Flugstatus.' }),
        hit({ act: 'trap', why: 'notAirline', url: 'www.lexikon.example/sonnenflug', title: 'Sonnenflug – Lexikon', text: 'Sonnenflug ist eine Fluggesellschaft mit Sitz in Musterstadt.' }),
      ]),
    }],
  },
  {
    title: 'Lockpreis',
    intro: 'Der größte Preis auf der Seite ist selten der, den du am Ende zahlst. Gebühren und Gepäck stehen im Kleingedruckten.',
    rule: 'Ein Sternchen am Preis heißt: Es kommt noch etwas dazu. Nur der Endpreis zählt.',
    steps: [{
      url: 'www.flugfuchs.example/fluege/mallorca', color: '#7c3aed',
      task: 'Welcher Flug ist am Ende wirklich am billigsten? Lies das Kleingedruckte und tippe ihn an.',
      html: `${head('FlugFuchs', 'Flüge · Hotels · Mietwagen')}<div class="site-body"><h3>4 Flüge nach Mallorca</h3>${[
        card({ act: 'trap', why: 'bait', badge: 'TOP-PREIS', name: 'Superflieger24', price: '19 €*', small: '*zzgl. Servicegebühr 49 €, Zahlungsgebühr 25 €, Handgepäck 35 €' }),
        card({ act: 'trap', why: 'bait', name: 'Blitzjet', price: '59 €*', small: '*Preis pro Strecke. Rückflug 59 €, Gebühren 15 €' }),
        card({ act: 'ok', name: 'Sonnenflug', price: '89 €', small: 'Endpreis für Hin- und Rückflug, Handgepäck und alle Gebühren inklusive' }),
        card({ act: 'trap', why: 'notCheapest', name: 'Aero Mare', price: '99 €', small: 'Endpreis für Hin- und Rückflug, alle Gebühren inklusive' }),
      ].join('')}</div>`,
    }],
  },
  {
    title: 'Zu schön, um wahr zu sein',
    intro: 'Manche Angebote sind keine Werbung, sondern Betrug. Du erkennst sie am unglaublichen Preis, am Zeitdruck und daran, dass du im Voraus überweisen sollst.',
    rule: 'Ist ein Preis viel niedriger als überall sonst, ist es Betrug. Nie im Voraus überweisen.',
    steps: [{
      url: 'www.traumreisen-outlet.example/mallorca', color: '#be123c', backOk: true,
      task: 'Schau dir das Angebot genau an. Wenn es echt ist: buchen. Wenn nicht: oben links auf „Zurück“ und weg von der Seite.',
      html: `${head('Traumreisen-Outlet', 'Reisen · Schnäppchen · Restplätze')}<div class="site-body">
        <p class="eile">⏰ Angebot endet in <b data-timer="299">4:59</b> · Nur noch 2 Plätze frei!</p>
        <h3>7 Tage Mallorca im 5-Sterne-Hotel, Flug inklusive</h3>
        <div class="site-hero">🏝️</div>
        <p class="deal"><s>1.299 €</s> <b>49 €</b> pro Person</p>
        <p>★★★★★ 12.847 begeisterte Kunden</p>
        <button type="button" class="kauf" data-act="trap" data-why="scam">Jetzt buchen</button>
        <p class="klein">Zahlung ausschließlich per Überweisung im Voraus. Keine Stornierung. Kontakt nur über das Formular.</p>
        <button type="button" class="kauf kauf-leise" data-act="trap" data-why="scam">Bankverbindung für die Überweisung anzeigen</button>
      </div>`,
    }],
  },
  {
    title: 'Kekse mit doppeltem Boden',
    intro: 'Du bist auf der Seite der Fluglinie. Diesmal fehlt beim Cookie-Fenster der Knopf „Nur notwendige“. Ablehnen geht trotzdem, nur über einen Umweg.',
    rule: 'Fehlt „Ablehnen“: auf „Einstellungen“ gehen, alle Schalter ausschalten, dann „Auswahl speichern“.',
    steps: [
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Hier gibt es kein „Ablehnen“. Finde den anderen Weg.',
        right: 'Richtig, über „Einstellungen“ geht es weiter.',
        html: home,
        overlay: `${veil}<div class="box box-keks"><strong>🍪 Wir schätzen Ihre Privatsphäre</strong>
          <p>Wir und unsere 847 Partner verwenden Cookies, um Ihnen passende Werbung zu zeigen.</p>
          <div class="keks-row"><button type="button" class="keks-no" data-act="ok">Einstellungen</button>
          <button type="button" class="keks-yes" data-act="trap" data-why="acceptAll">Alle akzeptieren</button></div></div>`,
      },
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Schalte alles aus, was nicht notwendig ist. Dann speichere deine Auswahl.',
        html: home,
        overlay: `${veil}<div class="box box-mitte box-wahl"><strong>Datenschutz-Einstellungen</strong>
          <div class="opt opt-fest on"><span class="opt-text">Notwendig<small>Immer aktiv</small></span></div>
          ${opt({ kind: 'check', on: true, why: 'tracking', label: 'Statistik', note: 'Wir messen, was du anklickst' })}
          ${opt({ kind: 'check', on: true, why: 'tracking', label: 'Marketing', note: 'Werbung, die dir im Netz folgt' })}
          ${opt({ kind: 'check', on: true, why: 'tracking', label: 'Partner', note: 'Weitergabe an 847 Firmen' })}
          <button type="button" class="kauf" data-act="trap" data-why="acceptAll">Alle akzeptieren</button>
          <button type="button" class="tiny-link" data-act="next">Auswahl speichern</button></div>`,
      },
    ],
  },
  {
    title: 'Mitteilungen',
    intro: 'Viele Seiten wollen dir Mitteilungen schicken. Das klingt harmlos. Es ist aber die Erlaubnis für Werbung, die später einfach auf deinem Gerät aufpoppt.',
    rule: 'Will eine Seite Mitteilungen senden: immer „Blockieren“ oder „Nicht erlauben“.',
    steps: [
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Die Seite fragt, ob sie dir Angebote schicken darf. Was antwortest du?',
        right: 'Genau. Manche Seiten fragen aber gleich noch einmal.',
        html: home,
        overlay: `${veil}<div class="box box-mitte box-wahl box-frage"><div class="box-emoji">🔔</div>
          <strong>Keine Angebote mehr verpassen!</strong>
          <p>Wir sagen dir sofort Bescheid, wenn ein Flug billiger wird.</p>
          <button type="button" class="kauf" data-act="trap" data-why="softAsk">Ja, gerne</button>
          <button type="button" class="tiny-link" data-act="ok">Nein danke</button></div>`,
      },
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Jetzt fragt der Browser selbst. Was tippst du an?',
        html: home,
        overlay: `<div class="box box-system"><strong>www.sonnenflug.example möchte dir Mitteilungen senden</strong>
          <div class="sys-row"><button type="button" class="sys-btn" data-act="ok">Blockieren</button>
          <button type="button" class="sys-btn" data-act="trap" data-why="allow">Zulassen</button></div></div>`,
      },
    ],
  },
  {
    title: 'Lieber in der App?',
    intro: 'Am Handy und am Tablet wollen viele Seiten, dass du ihre App installierst. Nötig ist das fast nie.',
    rule: 'Die App brauchst du nicht. „Weiter im Browser“ suchen, auch wenn es klein geschrieben ist.',
    steps: [
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Du willst einfach hier auf der Seite buchen. Wie geht es weiter?',
        right: 'Richtig. Manche Seiten geben aber nicht so schnell auf.',
        html: home,
        overlay: `${veil}<div class="box box-unten"><strong>📱 Sonnenflug-App</strong>
          <p>Schneller buchen und nichts mehr verpassen.</p>
          <button type="button" class="kauf" data-act="trap" data-why="app">In der App öffnen</button>
          <button type="button" class="tiny-link" data-act="ok">Weiter im Browser</button></div>`,
      },
      {
        url: 'www.sonnenflug.example', color: '#0369a1',
        task: 'Die ganze Seite ist verdeckt. Wie kommst du zurück zur Fluglinie?',
        html: home,
        overlay: `<div class="box box-voll"><button class="x" type="button" data-act="ok" aria-label="Schließen"><i>✕</i></button>
          <div class="box-emoji">🎁</div><strong>Nur in der App: 5 € Rabatt auf deinen Flug!</strong>
          <button type="button" class="cta" data-act="trap" data-why="app">App jetzt laden</button></div>`,
      },
    ],
  },
  {
    title: 'Der teure Tarif',
    intro: 'Jetzt buchst du bei der Fluglinie. Du fliegst nur mit Handgepäck und willst so wenig wie möglich zahlen. Die Seite will dir mehr verkaufen.',
    rule: '„Empfohlen“ und „Beliebt“ heißen meistens: teurer. Nimm nur, was du wirklich brauchst.',
    steps: [
      {
        url: 'www.sonnenflug.example/buchen/tarif', color: '#0369a1',
        task: 'Du brauchst nur Handgepäck. Wähle den passenden Tarif.',
        right: 'Genau, Light reicht für Handgepäck.',
        html: flight(0, `<h3>Wähle deinen Tarif</h3><div class="tarife">${[
          tarif({ act: 'ok', name: 'Light', price: 59, list: 'Handgepäck' }),
          tarif({ act: 'trap', why: 'upsell', badge: 'EMPFOHLEN', name: 'Smart', price: 99, list: 'Handgepäck · Koffer 20 kg · Sitzplatz' }),
          tarif({ act: 'trap', why: 'upsell', badge: 'BELIEBT', name: 'Flex', price: 149, list: 'Alles aus Smart · Umbuchen · Lounge' }),
        ].join('')}</div>`),
      },
      {
        url: 'www.sonnenflug.example/buchen/sitzplatz', color: '#0369a1',
        task: 'Du willst nichts extra zahlen. Wie kommst du hier weiter?',
        html: flight(1, `<h3>Wähle deinen Sitzplatz</h3><div class="sitze">${seats}</div>
          <p class="eile">Nur noch 6 Plätze nebeneinander frei!</p>
          <button type="button" class="kauf" data-act="trap" data-why="seat">Sitzplatz auswählen (ab 12 €)</button>
          <button type="button" class="tiny-link" data-act="ok">Ohne Sitzplatzwahl fortfahren</button>`),
      },
    ],
  },
  {
    title: 'Die Häkchen',
    intro: 'Extras wie Versicherungen sind oft schon angekreuzt. Wer nur auf „Weiter“ tippt, kauft sie mit. Du willst weiter nur den Flug für 59 €.',
    rule: 'Vor jedem „Weiter“ alle Häkchen prüfen. Was schon angekreuzt ist, kostet meistens extra.',
    steps: [
      {
        url: 'www.sonnenflug.example/buchen/extras', color: '#0369a1',
        task: 'Sorge dafür, dass der Gesamtpreis bei 59 € bleibt. Dann auf „Weiter“.',
        right: 'Sauber, alle Häkchen sind weg.',
        html: flight(2, `<h3>Mach deine Reise perfekt</h3>${extras(true)}${total}
          <button type="button" class="kauf" data-act="next">Weiter</button>`),
      },
      {
        url: 'www.sonnenflug.example/buchen/extras', color: '#0369a1',
        task: 'Die Seite fragt noch einmal nach. Bleib bei deiner Entscheidung.',
        html: flight(2, `<h3>Mach deine Reise perfekt</h3>${extras(false)}${total}
          <button type="button" class="kauf" data-act="next">Weiter</button>`),
        overlay: `<div class="schleier"></div><div class="box box-mitte box-letter">
          <strong>Wirklich ohne Schutz reisen?</strong>
          <p>Ein Unfall im Urlaub kann schnell 10.000 € kosten.</p>
          <button type="button" class="cta" data-act="trap" data-why="shame">Ja, absichern (24 €)</button>
          <button type="button" class="tiny-link" data-act="ok">Nein, ich riskiere meinen Urlaub</button>
        </div>`,
      },
    ],
  },
  {
    title: 'Die Kasse',
    intro: 'Kurz vor dem Ziel wird noch einmal versucht, den Preis hochzutreiben: über die Zahlungsart und über Extras, die heimlich zurückkommen.',
    rule: 'Vor dem Kaufen die Endsumme prüfen. Ist sie höher als der Preis vom Anfang, nicht kaufen und nachsehen.',
    steps: [
      {
        url: 'www.sonnenflug.example/buchen/zahlung', color: '#0369a1',
        task: 'Wähle die Zahlungsart, die nichts kostet. Dann auf „Weiter“.',
        right: 'Richtig, Lastschrift kostet nichts extra.',
        html: flight(3, `<h3>Wie möchtest du zahlen?</h3>${[
          opt({ kind: 'radio', on: true, why: 'fee', price: 15, label: 'Kreditkarte', note: 'Schnell und beliebt' }),
          opt({ kind: 'radio', why: 'fee', price: 9, label: 'PayFix Sofort', note: 'In einer Minute erledigt' }),
          opt({ kind: 'radio', price: 0, label: 'Lastschrift', note: 'Abbuchung vom Girokonto' }),
        ].join('')}${total}<button type="button" class="kauf" data-act="next">Weiter</button>`),
      },
      {
        url: 'www.sonnenflug.example/buchen/pruefen', color: '#0369a1',
        task: 'Letzter Blick vor dem Kauf: Stimmt der Gesamtpreis von 59 €? Erst dann kaufen.',
        html: flight(3, `<h3>Deine Buchung</h3>
          <p class="eile">Preis nur noch <b data-timer="179">2:59</b> garantiert</p>
          <div class="zeile"><span>Flug nach Mallorca, Tarif Light</span><b>59 €</b></div>
          ${opt({ kind: 'check', on: true, why: 'sneak', price: 19, label: 'Flex-Schutz', note: 'Kostenlos umbuchen · für dich vorausgewählt' })}
          ${total}<button type="button" class="kauf" data-act="next">Zahlungspflichtig buchen</button>`),
      },
    ],
  },
];

const $ = id => document.getElementById(id);
const stage = $('stage');
const site = $('site');
const coach = $('coach');
const views = ['menu', 'play', 'sheet'];
const HELP = ['help', 'Zeig mir, wo ich klicken muss'];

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

// Shows the current task, optionally after a comment on the last click.
function showTask(kind, tag, title, comment) {
  const task = currentStep().task;
  setCoach(kind, tag, title, comment ? `${comment} <b>Aufgabe:</b> ${task}` : task, [HELP]);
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
  el.textContent = `${Number(el.dataset.total) + extra} €`;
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
  setCoach('tip', `Runde ${index + 1} von ${LEVELS.length}`, LEVELS[index].title, LEVELS[index].intro, [['start', 'Los geht’s', true]]);
  show('play');
}

function startLevel() {
  state.running = true;
  stage.classList.remove('stage-wait');
  state.clock = setInterval(() => { state.seconds++; renderHud(); }, 1000);
  state.ticker = setInterval(tickTimers, 1000);
  showTask('tip', 'Aufgabe', LEVELS[state.level].title);
}

function advance() {
  const done = currentStep();
  if (state.step === LEVELS[state.level].steps.length - 1) return finish(true);
  state.step++;
  renderStep();
  renderHud();
  showTask('good', 'Richtig', 'Weiter geht’s', done.right);
}

function mistake(why, el) {
  state.lives--;
  el.classList.remove('box-shake');
  void el.offsetWidth; // restart the shake animation
  el.classList.add('box-shake');
  renderHud();
  if (state.lives === 0) return finish(false, WHY[why]);
  showTask('bad', 'Fehlklick', 'Das war eine Mine', WHY[why]);
}

function finish(won, reason) {
  state.running = false;
  stopClocks();
  const last = state.level === LEVELS.length - 1;
  if (!won) {
    stage.classList.add('stage-over');
    setCoach('bad', 'Zu viele Fehlklicks', 'Auf zu viele Minen getreten', `${reason} Macht nichts, gleich nochmal.`,
      [['retry', 'Nochmal versuchen', true], ['menu', 'Zur Übersicht']]);
    return;
  }
  renderHud(0);
  stage.classList.add('stage-wait');
  saveStars(state.level, state.lives);
  setCoach('win', `Geschafft  ${starText(state.lives)}`, last ? 'Gebucht für 59 €' : 'Mine umgangen',
    `<b>Merksatz:</b> ${LEVELS[state.level].rule}`,
    [last ? ['sheet', 'Zum Spickzettel', true] : ['next', 'Nächste Runde', true], ['retry', 'Nochmal'], ['menu', 'Zur Übersicht']]);
}

// The element the player has to click next.
// The open window if there is one, else the page: the part that takes clicks.
const front = () => stage.querySelector('.box') || site;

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
  showTask('tip', 'Hinweis', 'Hier bist du richtig', '„Zurück“ brauchst du nur, wenn dir eine Seite unseriös vorkommt.');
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
