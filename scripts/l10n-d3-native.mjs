#!/usr/bin/env node
/* L10N-001-D3: integrates the 143 native-authored video translation drafts (translation-drafts/videos/<youtubeId>.json)
 * into the shared assets/content-locales.json catalog. Each ES/RU mainHtml is built from the English <main> of the route:
 * markup, IDs, URLs, timecodes, durations and datetime attributes are kept; only text nodes, the title/alt attributes and
 * the description block are replaced with the prepared fields. No translation API is used; nothing is re-translated.
 *   node scripts/l10n-d3-native.mjs            validate + write D3 entries
 *   node scripts/l10n-d3-native.mjs --check    validate + verify the catalog already holds exactly these entries
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { escapeText, renderDescription, sourceAnchors } from './l10n-video-description.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const draftsDir = path.join(root, 'translation-drafts/videos');
const catalogPath = path.join(root, 'assets/content-locales.json');
const reportPath = path.join(root, 'artifacts/qa/L10N-001-D/d3-draft-validation.json');
const correctionsPath = path.join(root, 'translation-drafts/integration-corrections.json');
const METHOD = 'Native authored translation (L10N-001-D3)';
const LOCALES = { es: 'es-419', ru: 'ru-RU' };
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Fixed forms (identical to Intl es-419 / ru-RU short dates and to the D1 convention), kept static for reproducibility.
const MONTHS = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
  ru: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'] };
export const UI = {
  es: { 'Home': 'Inicio', 'Blog': 'Blog', 'YouTube videos': 'Videos de YouTube', '· Real Estate Advisor': '· Asesora inmobiliaria',
    'Copy page link': 'Copiar enlace de la página', 'Video chapters': 'Capítulos del video', 'Description': 'Descripción',
    'Related videos': 'Videos relacionados', 'All videos': 'Todos los videos',
    'Markers from original YouTube description.': 'Marcas tomadas de la descripción original de YouTube.', 'No chapters supplied.': 'No se proporcionaron capítulos.' },
  ru: { 'Home': 'Главная', 'Blog': 'Блог', 'YouTube videos': 'Видео на YouTube', '· Real Estate Advisor': '· Консультант по недвижимости',
    'Copy page link': 'Копировать ссылку', 'Video chapters': 'Главы видео', 'Description': 'Описание',
    'Related videos': 'Похожие видео', 'All videos': 'Все видео',
    'Markers from original YouTube description.': 'Отметки из оригинального описания на YouTube.', 'No chapters supplied.': 'Главы не указаны.' },
};
const PRESERVED = new Set(['Katya Molina']);

export function localDate(value, locale) {
  const m = value.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/);
  if (!m || !EN_MONTHS.includes(m[1])) return null;
  const month = MONTHS[locale][EN_MONTHS.indexOf(m[1])];
  return locale === 'ru' ? `${m[2]} ${month} ${m[3]} г.` : `${m[2]} ${month} ${m[3]}`;
}
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const encodeAttr = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const encodeNode = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const parseChapters = (s) => String(s || '').split('\n').map((l) => l.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.*)$/)).filter(Boolean)
  .map((m) => ({ time: m[1], title: m[2].trim() }));
// Repairs UTF-8 text that was decoded as Windows-1251 and saved again (e.g. "рџ”Ґ" -> "🔥"). Only runs whose
// Windows-1251 bytes form a valid UTF-8 multi-byte sequence are replaced; genuine Cyrillic text is never touched.
const CP1251 = (() => { const dec = new TextDecoder('windows-1251'); const map = new Map(); for (let b = 0x80; b <= 0xff; b++) map.set(dec.decode(Uint8Array.of(b)), b); return map; })();
export function repairMojibake(text) {
  if (typeof text !== 'string') return { text, repairs: 0 };
  const chars = [...text]; let out = ''; let repairs = 0;
  for (let i = 0; i < chars.length; i++) {
    const b0 = CP1251.get(chars[i]);
    const need = b0 >= 0xc2 && b0 <= 0xdf ? 1 : b0 >= 0xe0 && b0 <= 0xef ? 2 : b0 >= 0xf0 && b0 <= 0xf4 ? 3 : 0;
    if (need) {
      const bytes = [b0];
      for (let k = 1; k <= need; k++) { const b = CP1251.get(chars[i + k]); if (b == null || b < 0x80 || b > 0xbf) break; bytes.push(b); }
      if (bytes.length === need + 1) {
        try {
          const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes));
          if (need >= 2 || /[-ÿ]/.test(decoded)) { out += decoded; i += need; repairs++; continue; }
        } catch { /* not a valid sequence: keep original characters */ }
      }
    }
    out += chars[i];
  }
  return { text: out, repairs };
}
const MOJIBAKE = /[рвРС][Ђ-Џђ-џ]|[ÐÃ][\u0080-¿]/;
const emojis = (s) => [...s.matchAll(/\p{Extended_Pictographic}/gu)].map((m) => m[0]).sort().join('');
function repairDraft(d) {
  let count = 0;
  const fix = (v) => { if (typeof v === 'string') { const r = repairMojibake(v); count += r.repairs; return r.text; } if (Array.isArray(v)) return v.map(fix); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])); return v; };
  const repaired = { ...d, source: fix(d.source), es: fix(d.es), ru: fix(d.ru) };
  return { draft: repaired, repairs: count };
}
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? null;
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

function loadInputs() {
  const videos = JSON.parse(fs.readFileSync(path.join(root, 'assets/videos-data.json'), 'utf8'));
  const byId = new Map(videos.map((v) => [v.youtube, v]));
  const routeById = new Map();
  for (const f of fs.readdirSync(root).filter((n) => /^video-.*\.html$/.test(n))) {
    const id = fs.readFileSync(path.join(root, f), 'utf8').match(/data-media-id="([^"]+)"/)?.[1];
    if (id && byId.has(id)) routeById.set(id, f);
  }
  const files = fs.readdirSync(draftsDir).filter((n) => n.endsWith('.json')).sort();
  const encodingRepairs = {};
  const corrections = fs.existsSync(correctionsPath) ? JSON.parse(fs.readFileSync(correctionsPath, 'utf8')).corrections : {};
  const appliedCorrections = [];
  const emojiAlignments = {};
  const drafts = files.map((f) => {
    const { draft, repairs } = repairDraft({ file: f, ...JSON.parse(fs.readFileSync(path.join(draftsDir, f), 'utf8')) });
    if (repairs) encodingRepairs[draft.youtubeId] = repairs;
    const video = byId.get(draft.youtubeId);
    if (video) for (const loc of Object.keys(LOCALES)) {
      if (!draft[loc]) continue;
      for (const [field, src] of [['description', video.description], ['title', video.title]]) {
        const r = alignEmoji(draft[loc][field] || '', src);
        if (r.fixes) { draft[loc][field] = r.text; emojiAlignments[draft.youtubeId] = (emojiAlignments[draft.youtubeId] || 0) + r.fixes; }
      }
    }
    const c = corrections[draft.youtubeId];
    if (c) for (const loc of Object.keys(LOCALES)) for (const op of c[loc] || []) {
      applyCorrection(draft, loc, op, byId.get(draft.youtubeId));
      appliedCorrections.push({ youtubeId: draft.youtubeId, locale: loc, op: op.op, reason: op.reason });
    }
    return draft;
  });
  return { videos, byId, routeById, drafts, encodingRepairs, corrections, appliedCorrections, emojiAlignments };
}

// Restores source emoji where the damaged copy shifted a code point by exactly one UTF-8 byte (e.g. 🔍/🔎, 🌆/🏆).
export function alignEmoji(text, sourceText) {
  const re = /\p{Extended_Pictographic}/gu;
  const src = [...sourceText.matchAll(re)].map((m) => m[0]);
  const got = [...text.matchAll(re)].map((m) => m[0]);
  if (src.length !== got.length) return { text, fixes: 0 };
  const oneByte = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); if (x.length !== y.length) return false; let d = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++; return d === 1; };
  const plan = got.map((g, i) => (g === src[i] ? null : oneByte(g, src[i]) ? src[i] : undefined));
  if (plan.includes(undefined)) return { text, fixes: 0 };
  let i = -1; let fixes = 0;
  const out = text.replace(re, (m) => { i++; if (plan[i]) { fixes++; return plan[i]; } return m; });
  return { text: out, fixes };
}

function applyCorrection(draft, loc, op, video) {
  const t = draft[loc];
  const paras = t.description.split(/\n{2,}/);
  if (op.op === 'insertParagraph') paras.splice(op.index, 0, op.text);
  else if (op.op === 'insertChapterParagraph') {
    const sec = (tc) => String(tc).split(':').reduce((acc, x) => acc * 60 + Number(x), 0);
    const lines = parseChapters(video.chapters).map((c) => {
      const tc = t.chapters.find((x) => sec(x.time) === sec(c.time));
      if (!tc) throw new Error(`${draft.youtubeId} ${loc}: no translated chapter for ${c.time}`);
      return `${c.time} ${tc.title}`;
    });
    paras.splice(op.index, 0, lines.join('\n'));
  } else if (op.op === 'replace') {
    if (!t.description.includes(op.find)) throw new Error(`${draft.youtubeId} ${loc}: correction text not found: ${op.find}`);
    t.description = t.description.replace(op.find, op.with);
    return;
  } else throw new Error(`unknown correction op ${op.op}`);
  t.description = paras.join('\n\n');
}

export function validateDrafts({ videos, byId, routeById, drafts, corrections = {} }) {
  const errors = []; const warnings = [];
  const err = (id, m) => errors.push(`${id}: ${m}`);
  const ids = drafts.map((d) => d.youtubeId);
  if (drafts.length !== videos.length) errors.push(`draft count ${drafts.length} != source videos ${videos.length}`);
  if (new Set(ids).size !== ids.length) errors.push('duplicate youtubeId in drafts');
  for (const v of videos) if (!ids.includes(v.youtube)) errors.push(`missing draft for ${v.youtube}`);
  const categoryMap = { es: new Map(), ru: new Map() };
  for (const d of drafts) {
    const id = d.youtubeId; const v = byId.get(id);
    if (d.file !== `${id}.json`) err(id, `file name ${d.file} does not match youtubeId`);
    if (!v) { err(id, 'not in assets/videos-data.json'); continue; }
    if (d.route !== routeById.get(id)) err(id, `route ${d.route} != page carrying data-media-id (${routeById.get(id)})`);
    const srcCh = parseChapters(v.chapters);
    const words = (x) => String(x || '').replace(/[Ѐ-ӿ]/g, '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    for (const k of ['title', 'category', 'description']) {
      if (d.source?.[k] === v[k]) continue;
      if (words(d.source?.[k]) === words(v[k])) warnings.push(`${id}: source.${k} differs from videos-data.json only in case/punctuation/whitespace`);
      else if (corrections[id]?.acknowledgeSourceDrift) warnings.push(`${id}: source.${k} wording differs (acknowledged: ${corrections[id].acknowledgeSourceDrift})`);
      else err(id, `source.${k} differs from videos-data.json in wording (stale draft)`);
    }
    if ((d.source?.chapters || []).length !== srcCh.length) warnings.push(`${id}: source.chapters count ${(d.source?.chapters || []).length} differs from videos-data.json (${srcCh.length}); chapters are matched by time`);
    for (const loc of Object.keys(LOCALES)) {
      const t = d[loc];
      if (!t) { err(id, `${loc} missing`); continue; }
      if (t.chapters == null && srcCh.length === 0) t.chapters = [];
      if (t.locale !== LOCALES[loc]) err(id, `${loc}.locale ${t.locale} != ${LOCALES[loc]}`);
      for (const k of ['title', 'category', 'description']) if (typeof t[k] !== 'string' || !t[k].trim()) err(id, `${loc}.${k} empty`);
      if (!Array.isArray(t.chapters)) { err(id, `${loc}.chapters not an array`); continue; }
      if (t.title === v.title) warnings.push(`${id} ${loc}: title identical to English source (proper name)`);
      if (t.description === v.description) err(id, `${loc}.description identical to English source`);
      if (loc === 'ru' && !/[А-Яа-яЁё]/.test(t.title + t.description)) err(id, 'ru text contains no Cyrillic');
      const sec = (tc) => String(tc).split(':').reduce((acc, x) => acc * 60 + Number(x), 0);
      const trSecs = new Set(t.chapters.map((c) => sec(c.time || '')));
      for (const c of srcCh) if (!trSecs.has(sec(c.time))) err(id, `${loc}.chapters missing time ${c.time}`);
      if (t.chapters.length > srcCh.length) warnings.push(`${id} ${loc}: ${t.chapters.length - srcCh.length} extra chapter(s) beyond assets/videos-data.json; the page shows ${srcCh.length}`);
      t.chapters.forEach((c, i) => { if (typeof c.title !== 'string' || !c.title.trim()) err(id, `${loc}.chapters[${i}].title empty`); });
      if (/\b(TODO|TBD|FIXME|XXX)\b|\[\[|\?\?\?|<translate|\buntranslated\b/.test(JSON.stringify(t))) err(id, `${loc} contains a placeholder marker`);
      if (MOJIBAKE.test(t.title + t.description + JSON.stringify(t.chapters))) err(id, `${loc} still contains mis-encoded characters after repair`);
      if (emojis(t.description) !== emojis(v.description)) warnings.push(`${id} ${loc}: emoji in description differ from source (${emojis(v.description)} vs ${emojis(t.description)})`);
      if (emojis(t.title) !== emojis(v.title)) warnings.push(`${id} ${loc}: emoji in title differ from source`);
      // Facts that must survive verbatim: URLs, e-mail addresses, phone numbers, line-start timecodes.
      const keep = (re) => [...v.description.matchAll(re)].map((m) => m[0]);
      for (const u of keep(/https?:\/\/[^\s)]+/g)) if (!t.description.includes(u)) err(id, `${loc}.description lost URL ${u}`);
      for (const e of keep(/[\w.+-]+@[\w-]+\.[\w.]+/g)) if (!t.description.includes(e)) err(id, `${loc}.description lost e-mail ${e}`);
      for (const p of keep(/\+\d[\d\s-]{7,}\d/g)) if (!t.description.includes(p)) err(id, `${loc}.description lost phone ${p}`);
      const secOf = (tc) => tc.split(':').reduce((acc, x) => acc * 60 + Number(x), 0);
      const trCodes = new Set([...t.description.matchAll(/^\d{1,2}:\d{2}(?::\d{2})?/gm)].map((m) => secOf(m[0])));
      const srcCodes = keep(/^\d{1,2}:\d{2}(?::\d{2})?/gm);
      for (const tc of srcCodes) if (!trCodes.has(secOf(tc))) err(id, `${loc}.description lost timecode ${tc}`);
      if (srcCodes.some((tc) => !new RegExp(`^${tc}\\b`, 'm').test(t.description))) warnings.push(`${id} ${loc}: description timecode format normalized (same time values)`);
      // Soft check: numbers in the source description that do not appear in the translation (units/decimals may be localized).
      const nums = [...new Set(keep(/\d[\d,.]*\d|\d/g))].filter((n) => !t.description.includes(n) && !t.description.includes(n.replace(/,/g, ' ')) && !t.description.includes(n.replace(/\./g, ',')));
      if (nums.length) warnings.push(`${id} ${loc}: numbers not found verbatim: ${nums.slice(0, 6).join(' ')}`);
      const cm = categoryMap[loc];
      if (cm.has(v.category) && cm.get(v.category) !== t.category) warnings.push(`${id} ${loc}: category "${v.category}" translated as "${t.category}" (elsewhere "${cm.get(v.category)}")`);
      if (!cm.has(v.category)) cm.set(v.category, t.category);
    }
  }
  return { errors, warnings, categoryMap };
}

export function buildMain(englishMain, { video, tr, locale, titleByRoute, categoryMap }) {
  const missing = [];
  const descMatch = englishMain.match(/<div class="video-description">([\s\S]*?)<\/div>/);
  if (!descMatch) throw new Error('description block missing');
  const rendered = renderDescription(tr.description, sourceAnchors(descMatch[1]));
  if (rendered.missing.length) missing.push(...rendered.missing.map((a) => `anchor:${a}`));
  const DESC = '\u0000DESCRIPTION\u0000';
  let out = englishMain.replace(descMatch[0], DESC);
  // Chapters by position; the <b>time</b> marker is verified against the translated chapter time.
  const chapterTitles = new Set();
  out = out.replace(/<ol class="video-chapter-list">[\s\S]*?<\/ol>/, (ol) => {
    const sec = (tc) => String(tc).split(':').reduce((acc, x) => acc * 60 + Number(x), 0);
    return ol.replace(/(<b>([^<]+)<\/b>)([^<]*)(<\/a>)/g, (whole, b, time, text, end) => {
      const c = tr.chapters.find((x) => sec(x.time) === sec(time));
      if (!c) { missing.push(`chapter-time:${time}`); return whole; }
      chapterTitles.add(c.title);
      return `${b}${text.match(/^\s*/)[0]}${encodeNode(c.title)}${end}`;
    });
  });
  const dict = { ...UI[locale], [video.title]: tr.title };
  for (const [en, t] of categoryMap[locale]) dict[en] = t;
  for (const [route, titles] of titleByRoute) dict[titles.en] = titles[locale];
  const translateValue = (value) => dict[value] ?? localDate(value, locale);
  out = out.replace(/>([^<>]+)</g, (whole, raw) => {
    const value = decode(raw).trim();
    if (!value || /^[\d\s·:–—.,/|()-]+$/.test(value) || PRESERVED.has(value) || chapterTitles.has(value) || value === DESC.trim()) return whole;
    const t = translateValue(value);
    if (t == null) { missing.push(value); return whole; }
    return `>${raw.replace(raw.trim(), encodeNode(t))}<`;
  });
  out = out.replace(/\s(title|alt)="([^"]*)"/g, (whole, attr, raw) => {
    const value = decode(raw);
    const t = dict[value];
    if (t == null) { missing.push(`${attr}:${value}`); return whole; }
    return ` ${attr}="${encodeAttr(t)}"`;
  });
  out = out.replace(DESC, `<div class="video-description">${rendered.html}</div>`);
  return { html: out, missing };
}

const inputs = loadInputs();
const { errors, warnings, categoryMap } = validateDrafts(inputs);
const titleByRoute = new Map(inputs.drafts.filter((d) => d.es && d.ru).map((d) => [d.route, { en: inputs.byId.get(d.youtubeId)?.title, es: d.es.title, ru: d.ru.title }]));
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const results = [];
if (!errors.length) {
  for (const d of inputs.drafts) {
    const route = d.route;
    const englishMain = mainOf(fs.readFileSync(path.join(root, route), 'utf8'));
    const sourceHash = sha256(englishMain);
    const existing = catalog[route];
    if (existing?.sourceHash && existing.sourceHash !== sourceHash) { errors.push(`${route}: source <main> changed since catalog entry; review required`); continue; }
    const draftSha256 = sha256(fs.readFileSync(path.join(draftsDir, d.file)));
    const entry = { sourceHash, locales: {} };
    for (const locale of Object.keys(LOCALES)) {
      const { html, missing } = buildMain(englishMain, { video: inputs.byId.get(d.youtubeId), tr: d[locale], locale, titleByRoute, categoryMap });
      if (missing.length) { errors.push(`${route} ${locale}: untranslated or unmatched: ${[...new Set(missing)].slice(0, 8).join(' || ')}`); continue; }
      entry.locales[locale] = { mainHtml: html, translationMethod: METHOD, draft: `translation-drafts/videos/${d.file}`, draftSha256 };
    }
    results.push({ route, youtubeId: d.youtubeId, sourceHash, draftSha256 });
    if (entry.locales.es && entry.locales.ru) {
      if (checkOnly) {
        if (JSON.stringify(catalog[route]) !== JSON.stringify(entry)) errors.push(`${route}: catalog entry out of date`);
      } else catalog[route] = entry;
    }
  }
}
const report = {
  task: 'L10N-001-D3', drafts: inputs.drafts.length, sourceVideos: inputs.videos.length, uniqueIds: new Set(inputs.drafts.map((d) => d.youtubeId)).size,
  routesMatched: results.length, appliedCorrections: inputs.appliedCorrections, emojiAlignments: inputs.emojiAlignments, encodingRepairs: { drafts: Object.keys(inputs.encodingRepairs).length, sequences: Object.values(inputs.encodingRepairs).reduce((a, b) => a + b, 0), byId: inputs.encodingRepairs }, errors, warnings, categoryTranslations: Object.fromEntries(Object.entries(categoryMap).map(([l, m]) => [l, Object.fromEntries(m)])),
  result: errors.length ? 'FAIL' : 'PASS', routes: results,
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
if (!errors.length && !checkOnly) fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`D3 drafts=${report.drafts} ids=${report.uniqueIds} routes=${report.routesMatched} errors=${errors.length} warnings=${warnings.length} ${report.result}${checkOnly ? ' (check)' : ''}`);
for (const e of errors.slice(0, 20)) console.error(`ERROR ${e}`);
process.exitCode = errors.length ? 1 : 0;
