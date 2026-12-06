'use strict';

// Shared by both parts and all languages. Every language has its own address
// (HOMES). Its index.html only sets <html lang> and data-part and loads that
// language's lang/*.js (which fills LANGS), this file and the game script.
const HOMES = { de: 'werberaeumer/', en: 'adsweeper/', es: 'buscanuncios/' };
const PART2 = { de: 'teil2/', en: 'part2/', es: 'parte2/' };
const FLAGS = { de: ['🇩🇪', 'Deutsch'], en: ['🇬🇧', 'English'], es: ['🇪🇸', 'Español'] };

const LANG = document.documentElement.lang;
const PART = Number(document.documentElement.dataset.part);
const T = LANGS[LANG];

// fill('Round {n} of {of}', { n: 1, of: 8 })
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

// Page header: the name, the part 2 stamp and links to this part in every language.
function mast() {
  const up = PART === 2 ? '../../' : '../';
  const links = Object.keys(HOMES).map(l =>
    `<a class="lang${l === LANG ? ' on' : ''}" href="${up}${HOMES[l]}${PART === 2 ? PART2[l] : ''}" lang="${l}">${FLAGS[l][0]} ${FLAGS[l][1]}</a>`).join('');
  return `<header class="mast">
  <button class="mast-title" id="home" type="button">${T.name[0]}<span>${T.name[1]}</span></button>
  ${T.ui.part ? `<span class="mast-part">${T.ui.part}</span>` : ''}
  <p class="mast-sub">${T.ui.sub}</p>
  <details class="langs"><summary aria-label="${FLAGS[LANG][1]}">${FLAGS[LANG][0]}</summary><nav class="lang-list">${links}</nav></details>
</header>`;
}
