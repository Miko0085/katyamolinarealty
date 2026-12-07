#!/usr/bin/env node
/* Build static ES-419 / RU-RU pages from English sources and the shared i18n catalog. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const locales = { es: { html: 'es-419', column: 0 }, ru: { html: 'ru-RU', column: 1 } };
const pilots = [
  'index.html',
  'real-estate.html',
  'sell.html',
  'yachting.html',
  'aviation.html',
  'investments.html',
  'partnerships.html',
  'private-client.html',
  'academy.html',
  'about.html',
  'contact.html',
  'buy.html',
  'rent.html',
  'property-details.html',
  'property-commercial.html',
  'property-commercial-office-lease.html',
  'property-commercial-retail.html',
  'property-garden.html',
  'property-oceanfront.html',
  'property-penthouse.html',
  'property-rent.html',
  'property-rent-bay.html',
  'property-rent-ocean.html',
  'property-rent-studio.html',
  'property-rent-town.html',
  'property-rent-villa.html',
  'property-villa.html',
  'developments.html',
  'development-viceroy-residences.html',
  'development-72-park-residences.html',
  'development-888-brickell.html',
  'development-armani-casa.html',
  'development-bentley-residences.html',
  'development-domus-flats.html',
  'development-edge-house.html',
  'development-icon-beach-hollywood.html',
  'development-jem-residences.html',
  'development-mercedes-benz-places.html',
  'development-nomad-residences-wynwood.html',
  'development-ora-by-casa-tua.html',
  'development-pagani.html',
  'development-rivage-bal-harbour.html',
  'development-st-regis-brickell.html',
  'development-st-regis-sunny-isles.html',
  'development-the-residences-at-mandarin-oriental-miami.html',
  'development-the-rider.html',
  'development-the-well-bay-harbour-islands.html',
  'development-villa-miami.html',
  'yachts-for-sale.html',
  'yacht-charter.html',
  'yacht-details.html',
  'yacht-charter-details.html',
];
const contentLocalePath = path.join(root, 'assets/content-locales.json');
const rawContentLocales = fs.existsSync(contentLocalePath) ? JSON.parse(fs.readFileSync(contentLocalePath, 'utf8')) : {};
const videoRoutes = fs.readdirSync(root).filter(name => /^video-.*\.html$/.test(name));
const videoIds = new Set(JSON.parse(fs.readFileSync(path.join(root, 'assets/videos-data.json'), 'utf8')).map(video => video.youtube));
const canonicalVideoRoutes = [];
for (const route of videoRoutes) {
  const html = fs.readFileSync(path.join(root, route), 'utf8');
  const id = html.match(/data-media-id="([^"]+)"/)?.[1];
  if (id && videoIds.has(id)) canonicalVideoRoutes.push(route);
}
const articleRoutes = JSON.parse(fs.readFileSync(path.join(root, 'assets/journal-data.json'), 'utf8')).map(article => `journal-${article.slug}.html`);
const dLocaleRoutes = [...new Set([
  'agents.html', 'agent-digital.html', 'agent-hybrid.html', 'agent-luxury.html',
  'landing-viceroy-conversion.html', 'landing-viceroy-editorial.html', 'landing-viceroy-information.html',
  ...articleRoutes, ...canonicalVideoRoutes,
])];
const groups = {
  D1: articleRoutes,
  D2: ['agents.html', 'agent-digital.html', 'agent-hybrid.html', 'agent-luxury.html', 'landing-viceroy-conversion.html', 'landing-viceroy-editorial.html', 'landing-viceroy-information.html'],
  D3: canonicalVideoRoutes,
};
const requestedGroup = process.argv.find(arg => arg.startsWith('--d-group='))?.split('=')[1];
if (requestedGroup && !groups[requestedGroup]) throw new Error(`Unknown D group: ${requestedGroup}`);
const complete = routes => routes.length > 0 && routes.every(route =>
  rawContentLocales[route]?.locales?.es?.mainHtml && rawContentLocales[route]?.locales?.ru?.mainHtml,
);
const dReady = dLocaleRoutes.length === 154 && complete(dLocaleRoutes);
const selectedRoutes = requestedGroup ? groups[requestedGroup] : [];
const selectedReady = Boolean(requestedGroup && complete(selectedRoutes));
const enabledRoutes = dReady ? dLocaleRoutes : selectedReady ? selectedRoutes : [];
const contentLocales = enabledRoutes.length ? Object.fromEntries(enabledRoutes.map(route => [route, rawContentLocales[route]])) : {};
const editorialRoutes = dReady ? ['blog.html', 'articles.html', 'videos.html', ...dLocaleRoutes] : enabledRoutes;
for (const route of editorialRoutes) if (!pilots.includes(route)) pilots.push(route);
const source = fs.readFileSync(path.join(root, 'assets/i18n.js'), 'utf8');
const dictionaryStart = source.indexOf('const translations = ');
const dictionaryEnd = source.indexOf('const supported =', dictionaryStart);
if (dictionaryStart < 0 || dictionaryEnd < 0) throw new Error('Could not locate the shared translation catalog in assets/i18n.js');
const catalog = vm.runInNewContext(`(() => { ${source.slice(dictionaryStart, dictionaryEnd)} return translations; })()`);

const namedEntities = {
  amp: '&', apos: "'", quot: '"', nbsp: '\u00a0', middot: '·', rsquo: '’', lsquo: '‘',
  rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', copy: '©', reg: '®',
  trade: '™', bull: '•', laquo: '«', raquo: '»', euro: '€', pound: '£', times: '×',
};
function decodeEntities(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] === '#') {
      const hex = name[1]?.toLowerCase() === 'x';
      const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return namedEntities[name.toLowerCase()] ?? match;
  });
}
function encodeText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function encodeAttribute(value, quote) {
  let result = value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return quote === '"' ? result.replace(/"/g, '&quot;') : result.replace(/'/g, '&#39;');
}
function translate(value, column) {
  const key = decodeEntities(value).replace(/\s+/g, ' ').trim();
  let translated = catalog[key]?.[column];
  if (translated == null) {
    const arrow = key.match(/^(.*?)(\s*[↗↑])$/);
    if (arrow && catalog[arrow[1]]) translated = catalog[arrow[1]][column] + arrow[2];
  }
  if (translated == null) {
    const location = key.match(/^Location:\s*(.+)$/);
    if (location) translated = `${column === 0 ? 'Ubicación:' : 'Местоположение:'} ${location[1]}`;
  }
  if (translated == null) {
    const sampleListing = key.match(/^(.+) · Demo listing$/);
    if (sampleListing) translated = `${catalog[sampleListing[1]]?.[column] ?? sampleListing[1]} · ${column === 0 ? 'Anuncio de muestra' : 'Демонстрационный объект'}`;
  }
  if (translated == null) {
    const sampleFirst = key.match(/^Demo listing · (.+)$/);
    if (sampleFirst) translated = `${column === 0 ? 'Anuncio de muestra · ' : 'Демонстрационный объект · '}${sampleFirst[1]}`;
  }
  if (translated == null) {
    const sampleId = key.match(/^Sample ID: (DEMO-[A-Z0-9-]+) · Listing courtesy: verified listing brokerage required before publication\.$/);
    if (sampleId) translated = `${column === 0 ? 'ID de muestra:' : 'Демонстрационный ID:'} ${sampleId[1]} · ${column === 0 ? 'Agencia inmobiliaria del anuncio por confirmar antes de publicar.' : 'Брокерскую компанию необходимо подтвердить до публикации.'}`;
  }
  if (translated == null) {
    const range = key.match(/^(\d+)–(\d+) bedrooms$/);
    if (range) translated = column === 0 ? `${range[1]}–${range[2]} dormitorios` : `${range[1]}–${range[2]} спален`;
  }
  if (translated == null) {
    const count = key.match(/^(\d+) (residences|homes|units|cabins|guests)$/);
    if (count) {
      const labels = column === 0
        ? { residences: 'residencias', homes: 'viviendas', units: 'unidades', cabins: 'camarotes', guests: 'huéspedes' }
        : { residences: 'резиденций', homes: 'домов', units: 'квартир', cabins: 'кают', guests: 'гостей' };
      translated = `${count[1]} ${labels[count[2]]}`;
    }
  }
  if (translated == null) {
    const tower = key.match(/^([^:]+): (\d+) stories \/ (\d+) homes$/);
    if (tower) translated = `${tower[1]}: ${tower[2]} ${column === 0 ? 'pisos' : 'этажей'} / ${tower[3]} ${column === 0 ? 'viviendas' : 'резиденций'}`;
  }
  if (translated == null) {
    const cabins = key.match(/^(\d+) cabins · (\d+) guests$/);
    if (cabins) translated = column === 0 ? `${cabins[1]} camarotes · ${cabins[2]} huéspedes` : `${cabins[1]} кают · ${cabins[2]} гостей`;
  }
  if (translated == null) {
    const bedsAndBaths = key.match(/^(\d+) beds? · (\d+) baths? · ([\d, ]+) sqft$/i) || key.match(/^(\d+) Beds? · (\d+) Baths? · ([\d, ]+) SqFt$/);
    if (bedsAndBaths) translated = column === 0
      ? `${bedsAndBaths[1]} ${Number(bedsAndBaths[1]) === 1 ? 'dormitorio' : 'dormitorios'} · ${bedsAndBaths[2]} ${Number(bedsAndBaths[2]) === 1 ? 'baño' : 'baños'} · ${bedsAndBaths[3]} sqft`
      : `${bedsAndBaths[1]} ${Number(bedsAndBaths[1]) === 1 ? 'спальня' : Number(bedsAndBaths[1]) < 5 ? 'спальни' : 'спален'} · ${bedsAndBaths[2]} ${Number(bedsAndBaths[2]) === 1 ? 'ванная' : Number(bedsAndBaths[2]) < 5 ? 'ванные' : 'ванных'} · ${bedsAndBaths[3]} sqft`;
  }
  if (translated == null && /^\$[\d,]+\s*\/mo$/.test(key)) translated = key.replace(/\s*\/mo$/, column === 0 ? '/mes' : '/мес.');
  if (translated == null && /^€[\d,]+\s*\/ week$/.test(key)) translated = key.replace(/\s*\/ week$/, column === 0 ? ' por semana' : ' в неделю');
  if (translated == null && /^\d+-foot pool$/.test(key)) translated = column === 0 ? `Piscina de ${key.match(/\d+/)[0]} pies` : `Бассейн длиной ${key.match(/\d+/)[0]} футов`;
  if (translated == null) {
    // L10N-001-D4 hub counters, e.g. "147 stories", "143 videos".
    const counter = key.match(/^(\d+) (stories|videos)$/);
    if (counter) {
      const n = Number(counter[1]);
      const ruPlural = (one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
      translated = counter[2] === 'videos'
        ? (column === 0 ? `${n} ${n === 1 ? 'video' : 'videos'}` : `${n} видео`)
        : (column === 0 ? `${n} ${n === 1 ? 'publicación' : 'publicaciones'}` : `${n} ${ruPlural('материал', 'материала', 'материалов')}`);
    }
  }
  if (translated == null) {
    // L10N-001-D4 card dates, optionally followed by a duration: "Nov 29, 2026" / "Nov 29, 2026 · 06:38".
    const date = key.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})( · \d{1,2}:\d{2}(?::\d{2})?)?$/);
    if (date) {
      const months = column === 0
        ? ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
        : ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];
      const month = months[['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(date[1])];
      translated = `${date[2]} ${month} ${date[3]}${column === 1 ? ' г.' : ''}${date[4] ?? ''}`;
    }
  }
  if (translated == null) {
    // INTEGRATION-001: TPL-05 map titles, "Map — <project name>" (the project name is preserved).
    const map = key.match(/^Map — (.+)$/);
    if (map) translated = `${column === 0 ? 'Mapa' : 'Карта'} — ${map[1]}`;
  }
  if (translated == null && key === '| License ID: 3388141') translated = column === 0 ? '| Licencia n.º 3388141' : '| Лицензия № 3388141';
  if (translated == null) return value;
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  return leading + translated + trailing;
}
function translateTextToken(value, column) {
  const decoded = decodeEntities(value);
  const translated = translate(decoded, column);
  return translated === decoded ? value : encodeText(translated);
}
function localizedLink(value, locale, page) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(value) || value.startsWith('../')) return value;
  const match = value.match(/^([^?#]*)([?#].*)?$/);
  if (!match) return value;
  const target = match[1];
  const suffix = match[2] ?? '';
  if (!target) return value;
  if (/^assets\//.test(target)) return `../${target}${suffix}`;
  // Other root-level files (e.g. agent-concepts.css, katya-molina.vcf) are not copied into /es/ or /ru/.
  if (!/\.html?$/i.test(target) && !target.includes('/') && fs.existsSync(path.join(root, target))) return `../${target}${suffix}`;
  const basename = path.posix.basename(target);
  if (pilots.includes(basename)) {
    const local = basename === page ? basename : basename;
    return `${local}${suffix}`;
  }
  if (/\.html?$/i.test(target)) return `../${target.replace(/^\.\//, '')}${suffix}`;
  return value;
}
function transformTag(rawTag, locale, page) {
  const alternate = rawTag.match(/\bhreflang=(['"])(en-US|es-419|ru-RU)\1/i)?.[2];
  const alternateHref = alternate === 'en-US' ? `../${page}`
    : alternate === 'es-419' ? (locale === 'es' ? page : `../es/${page}`)
      : alternate === 'ru-RU' ? (locale === 'ru' ? page : `../ru/${page}`) : null;
  const sourceTag = alternateHref
    ? rawTag.replace(/\shref=(['"])(.*?)\1/i, (whole, quote) => ` href=${quote}${alternateHref}${quote}`)
    : rawTag;
  let output = sourceTag.replace(/\s(href|src|poster|action)=(['"])(.*?)\2/gi, (whole, attr, quote, value) => {
    const next = localizedLink(decodeEntities(value), locale, page);
    return ` ${attr}=${quote}${encodeAttribute(next, quote)}${quote}`;
  });
  output = output.replace(/\s(srcset)=(['"])(.*?)\2/gi, (whole, attr, quote, value) => {
    const next = value.split(',').map(part => {
      const pieces = part.trim().split(/\s+/);
      if (pieces[0]) pieces[0] = localizedLink(decodeEntities(pieces[0]), locale, page);
      return pieces.join(' ');
    }).join(', ');
    return ` ${attr}=${quote}${encodeAttribute(next, quote)}${quote}`;
  });
  output = output.replace(/\s(style)=(['"])(.*?)\2/gi, (whole, attr, quote, value) => {
    const next = value.replace(/url\(\s*(['"]?)(assets\/[^'")]+)\1\s*\)/gi, (url, innerQuote, asset) => `url(${innerQuote}../${asset}${innerQuote})`);
    return ` ${attr}=${quote}${encodeAttribute(next, quote)}${quote}`;
  });
  output = output.replace(/\s(placeholder|alt|aria-label|title)=(['"])(.*?)\2/gi, (whole, attr, quote, value) => {
    const next = translate(decodeEntities(value), locales[locale].column);
    return ` ${attr}=${quote}${encodeAttribute(next, quote)}${quote}`;
  });
  return output;
}
// Options without an explicit value submit their text. Filters compare that value with English data attributes,
// so the English text is pinned as the value before the label is translated (INTEGRATION-001 filter fix).
function pinOptionValues(html) {
  return html.replace(/<option\b(?![^>]*\bvalue=)([^>]*)>([^<]*)<\/option>/gi, (whole, attrs, text) => {
    const value = decodeEntities(text).replace(/\s+/g, ' ').trim();
    return value ? `<option${attrs} value="${encodeAttribute(value, '"')}">${text}</option>` : whole;
  });
}
function localizeHtml(html, locale, page) {
  html = pinOptionValues(html);
  let output = '';
  let cursor = 0;
  let skipDepth = 0;
  const tokenPattern = /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-z][^>]*>|[^<]+/gi;
  for (const match of html.matchAll(tokenPattern)) {
    const token = match[0];
    output += html.slice(cursor, match.index);
    cursor = match.index + token.length;
    if (token.startsWith('<')) {
      const tag = token.match(/^<\/?\s*([a-z]+)/i)?.[1]?.toLowerCase();
      const inheritedSkip = skipDepth > 0;
      if (tag === 'script' || tag === 'style' || tag === 'svg' || tag === 'textarea') {
        if (token.startsWith('</')) skipDepth = Math.max(0, skipDepth - 1);
        else if (!/\/\s*>$/.test(token)) skipDepth++;
      }
      output += inheritedSkip ? token : transformTag(token, locale, page);
    } else {
      output += skipDepth ? token : translateTextToken(token, locales[locale].column);
    }
  }
  output += html.slice(cursor);
  output = output.replace(/<html\b([^>]*)\blang=(['"])[^'"]*\2/i, `<html$1lang="${locales[locale].html}"`);
  const localeLinks = locale === 'es'
    ? `<link rel="alternate" hreflang="en-US" href="../${page}"><link rel="alternate" hreflang="es-419" href="${page}"><link rel="alternate" hreflang="ru-RU" href="../ru/${page}">`
    : `<link rel="alternate" hreflang="en-US" href="../${page}"><link rel="alternate" hreflang="es-419" href="../es/${page}"><link rel="alternate" hreflang="ru-RU" href="${page}">`;
  if (!output.includes('hreflang="en-US"')) output = output.replace('</head>', `${localeLinks}</head>`);
  return output;
}
function withEnglishAlternates(html, page) {
  if (html.includes('hreflang="es-419"')) return html;
  const tags = `<link rel="alternate" hreflang="en-US" href="${page}"><link rel="alternate" hreflang="es-419" href="es/${page}"><link rel="alternate" hreflang="ru-RU" href="ru/${page}">`;
  return html.replace('</head>', `${tags}</head>`);
}

function injectLocalizedMain(html, locale, page) {
  const translated = contentLocales[page]?.locales?.[locale]?.mainHtml;
  if (!translated) return html;
  const rewritten = translated.replace(/<\/?[a-z][^>]*>/gi, tag => transformTag(tag, locale, page));
  return html.replace(/<main\b[\s\S]*?<\/main>/i, rewritten);
}

function localizeEditorialCards(html, locale, skipRoutes = new Set()) {
  for (const [route, data] of Object.entries(contentLocales)) {
    if (skipRoutes.has(route)) continue;
    const title = data.locales?.[locale]?.mainHtml?.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
    if (!title) continue;
    const summary = data.locales?.[locale]?.cardDescription;
    const routePattern = route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // A card is one <a href="route">…<h3>…</h3>…</a> element; the match may not cross </a>, so links elsewhere on the
    // page (navigation, breadcrumbs, buttons) can never pull unrelated headings or images into the replacement.
    const inCard = '(?:(?!<\\/a>)[\\s\\S])*?';
    const cardPattern = new RegExp(`(<a\\b[^>]*\\bhref=(['"])${routePattern}\\2[^>]*>${inCard}<h3\\b[^>]*>)${inCard}(<\\/h3>${inCard}<\\/a>)`, 'gi');
    const cleanTitle = title.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    const safeTitle = encodeAttribute(cleanTitle, '"');
    html = html.replace(cardPattern, (whole, before, quote, after) => {
      let withTitle = `${before}${title}${after}`;
      withTitle = withTitle.replace(/\balt=(['"])[\s\S]*?\1/i, `alt="${safeTitle}"`);
      if (summary) withTitle = withTitle.replace(/(<p\b[^>]*>)[\s\S]*?(<\/p>)/i, `$1${summary}$2`);
      return withTitle;
    });
  }
  return html;
}

const videoCardRoutes = new Set(groups.D3);
let failures = 0;
const generationRoutes = requestedGroup ? enabledRoutes : pilots;
for (const page of generationRoutes) {
  const sourcePath = path.join(root, page);
  const english = fs.readFileSync(sourcePath, 'utf8');
  const englishWithLinks = withEnglishAlternates(english, page);
  if (englishWithLinks !== english) {
    if (checkOnly) failures++;
    else fs.writeFileSync(sourcePath, englishWithLinks, 'utf8');
  }
  for (const locale of Object.keys(locales)) {
    const destination = path.join(root, locale, page);
    const localized = injectLocalizedMain(localizeHtml(englishWithLinks, locale, page), locale, page);
    // Pages whose <main> is authored in the content catalog keep their authored video-card text (D3 titles must not
    // overwrite earlier groups' translations); article/profile cards keep the behaviour of the D1/D2 runs.
    const expected = localizeEditorialCards(localized, locale, contentLocales[page]?.locales?.[locale]?.mainHtml ? videoCardRoutes : undefined);
    const exists = fs.existsSync(destination);
    const current = exists ? fs.readFileSync(destination, 'utf8') : null;
    if (current !== expected) {
      if (checkOnly) {
        failures++;
        console.error(`OUT_OF_DATE ${locale}/${page}`);
      } else {
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.writeFileSync(destination, expected, 'utf8');
        console.log(`WROTE ${locale}/${page}`);
      }
    }
  }
}
if (checkOnly && failures) process.exitCode = 1;
else if (checkOnly) console.log('Localized pilot pages are reproducible and up to date.');
