#!/usr/bin/env node
/* Build static ES-419 / RU-RU pilot pages from the English source and shared i18n catalog. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const locales = { es: { html: 'es-419', column: 0 }, ru: { html: 'ru-RU', column: 1 } };
const pilots = ['index.html', 'investments.html', 'contact.html'];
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
  output = output.replace(/\s(placeholder|alt|aria-label|title)=(['"])(.*?)\2/gi, (whole, attr, quote, value) => {
    const next = translate(decodeEntities(value), locales[locale].column);
    return ` ${attr}=${quote}${encodeAttribute(next, quote)}${quote}`;
  });
  return output;
}
function localizeHtml(html, locale, page) {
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

let failures = 0;
for (const page of pilots) {
  const sourcePath = path.join(root, page);
  const english = fs.readFileSync(sourcePath, 'utf8');
  const englishWithLinks = withEnglishAlternates(english, page);
  if (englishWithLinks !== english) {
    if (checkOnly) failures++;
    else fs.writeFileSync(sourcePath, englishWithLinks, 'utf8');
  }
  for (const locale of Object.keys(locales)) {
    const destination = path.join(root, locale, page);
    const expected = localizeHtml(englishWithLinks, locale, page);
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
