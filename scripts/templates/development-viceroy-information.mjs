const TEMPLATE_ID = 'TPL-05-VICEROY-INFORMATION';
const TEMPLATE_VERSION = '2';

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

function textFromHtml(value) {
  return String(value || '')
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
    .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}

function findPanel(record, expression) {
  return record.panels.find((panel) => expression.test(panel.heading));
}

function locationFromSource(record, overview) {
  const source = `${record.eyebrow} ${overview?.html || ''}`;
  const match = source.match(/(?:Location\s*:\s*|·\s*)([A-Z][^<\n.;]{1,60})/i);
  return match?.[1]?.replace(/&amp;/g, '&').trim() || '';
}

export function deriveProjectFacts(panel, location) {
  const rows = [];
  if (location) rows.push({ label: 'Location', value: location, sourceText: `Location: ${location}` });
  const items = [...(panel?.html || '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((match) => textFromHtml(match[1]));
  for (const fact of items) {
    if (!fact) continue;
    const labeled = fact.match(/^([^:]{2,40}):\s*(.+)$/);
    if (labeled && /^(location|address|landscape|architecture|architect|interiors|designer|developer|residences|stories|building)$/i.test(labeled[1].trim())) {
      rows.push({ label: labeled[1].trim(), value: labeled[2].trim(), sourceText: fact });
      continue;
    }
    if (labeled && /stories|homes|residences|units/i.test(labeled[2])) {
      rows.push({ label: 'Building details', value: fact, sourceText: fact });
      continue;
    }
    const stories = fact.match(/^(\d[\d,]*)\s+stories\b(.*)$/i);
    if (stories) {
      rows.push({ label: 'Stories', value: `${stories[1]}${stories[2]}`.trim(), sourceText: fact });
      continue;
    }
    const sizes = fact.match(/^(.*?)(\d[\d,.]*(?:\s*[–—-]\s*\d[\d,.]*)?)\s*sq\.?\s*ft\b(.*)$/i);
    if (sizes) {
      const isAmenity = /amenit|outdoor/i.test(`${sizes[1]} ${sizes[3]}`);
      const prefix = sizes[1].trim();
      rows.push({ label: isAmenity ? 'Outdoor amenity area' : 'Residence sizes', value: `${prefix ? `${prefix} ` : ''}${sizes[2]} sq ft${sizes[3]}`.trim(), sourceText: fact });
      continue;
    }
    if (/\d+(?:\s*[–—-]\s*\d+)?\s+bedrooms?$/i.test(fact)) {
      rows.push({ label: 'Residence layouts', value: fact, sourceText: fact });
      continue;
    }
    const residences = fact.match(/^(\d[\d,]*)\s+(residences?|homes|units)\b(.*)$/i);
    if (residences) {
      rows.push({ label: 'Residences', value: `${residences[1]} ${residences[2]}${residences[3]}`.trim(), sourceText: fact });
      continue;
    }
    if (/^\d+\s+.+\b(?:street|st\.?|avenue|ave\.?|boulevard|blvd\.?|drive|dr\.?|road|rd\.?|way|west drive)\b/i.test(fact)) {
      rows.push({ label: 'Address', value: fact, sourceText: fact });
      continue;
    }
    rows.push({ label: 'Additional source detail', value: fact, sourceText: fact });
  }
  const seen = new Set();
  return rows.filter(({ label, value }) => {
    const key = `${label.toLowerCase()}\u0000${value.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildProjectFactsModel(records) {
  return records.map((record) => {
    const overview = findPanel(record, /project overview/i) || record.panels[0];
    const sourcePanel = findPanel(record, /project facts/i);
    const location = locationFromSource(record, overview);
    return { route: record.route, sourcePanel: sourcePanel?.heading || 'Project overview location', facts: deriveProjectFacts(sourcePanel, location) };
  });
}

function renderFacts(rows) {
  if (!rows.length) return '';
  return `<dl class="project-info-facts">${rows.map(({ label, value }) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`;
}

function listItems(panel) {
  return [...(panel?.html || '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((match) => textFromHtml(match[1])).filter(Boolean);
}

function renderProjectList(panel) {
  const items = listItems(panel);
  if (!items.length) return '';
  return `<ul class="project-info-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderRelated(panel) {
  if (!panel?.html) return '';
  const cards = [...panel.html.matchAll(/<a\b[^>]*href="(development-[a-z0-9-]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .map((match) => ({ href: match[1], title: textFromHtml(match[2]) }))
    .filter((item) => item.title);
  if (!cards.length) return '';
  const cardsHtml = cards.map(({ href, title }) => `<a href="${escapeHtml(href)}"><h3>${escapeHtml(title)}</h3></a>`).join('');
  return `<div class="project-info-related">${cardsHtml}</div><p><a href="developments.html">View all developments</a></p>`;
}

function section(id, component, heading, body, state = 'source-review') {
  if (!body) return '';
  return `<section class="project-info-section" id="${id}" data-template-component="${component}" data-component-state="${state}"><h2>${heading}</h2>${body}</section>`;
}

function emptyGallery() {
  return '<div class="project-gallery" data-project-gallery aria-label="Project gallery"><div class="pg-stage"><div class="pg-track" aria-hidden="true"></div><div class="pg-empty-state" role="status">Gallery images are not available yet.</div><button class="pg-prev" type="button" aria-label="Previous image" hidden></button><button class="pg-next" type="button" aria-label="Next image" hidden></button></div><div class="pg-controls" hidden><div class="pg-thumbs"></div><span class="pg-count" aria-live="polite">00 / 00</span></div><dialog class="pg-dialog" aria-label="Full-size project image"><button type="button" class="pg-close" aria-label="Close image"></button><button type="button" class="pg-dialog-prev" aria-label="Previous image"></button><button type="button" class="pg-dialog-next" aria-label="Next image"></button></dialog></div>';
}

export function annotateReferenceMain(html) {
  const main = html.match(/<main\b[^>]*>/i)?.[0];
  if (!main) throw new Error('Viceroy reference page has no main element.');
  let next = html;
  const attributes = `data-template-id="${TEMPLATE_ID}" data-template-version="${TEMPLATE_VERSION}"`;
  if (!main.includes(`data-template-id="${TEMPLATE_ID}"`)) {
    next = next.replace(main, main.replace(/>$/, ` ${attributes}>`));
  }
  const componentById = {
    overview: 'overview', information: 'project-facts', gallery: 'gallery', features: 'residence-features',
    amenities: 'amenities', team: 'developer-design', location: 'location', 'similar-projects': 'related-developments',
  };
  next = next.replace(/<section\b[^>]*\bid="([^"]+)"[^>]*>/gi, (tag, id) => {
    const component = componentById[id];
    if (!component || tag.includes('data-template-component=')) return tag;
    return tag.replace(/^<section\b/i, `<section data-template-component="${component}"`);
  });
  return next;
}


const ILLUSTRATIVE_IMAGE = 'https://media.molinagroup.co/shared/editorial-image-4.1a3e1fac84fa8557.jpg';

export function syncCatalogueLocationOptions(html) {
  const locations = [...new Set([...html.matchAll(/<article class="card"[^>]*\bdata-kind="([^"]+)"[^>]*>/g)].map(m=>m[1]))].sort((a,b)=>a.localeCompare(b,'en'));
  const pattern=/<select\b[^>]*\bname="kind"[^>]*>[\s\S]*?<\/select>/i;
  const select=html.match(pattern)?.[0];
  const all=select?.match(/<option\b[^>]*value=""[^>]*>[\s\S]*?<\/option>/i)?.[0];
  if(!locations.length||!select||!all)throw Error('Catalogue location filter contract missing');
  return html.replace(pattern,select.match(/^<select\b[^>]*>/i)[0]+all+locations.map(v=>'<option>'+v+'</option>').join('')+'</select>');
}

export function sanitizeHistoricalCatalogueCard(html) {
  const pattern=/<article class="card"[^>]*><a href="development-viceroy-residences\.html">[\s\S]*?<\/article>/i;
  const card=html.match(pattern)?.[0];
  if(!card)throw Error('Historical Viceroy catalogue card missing');
  const next=card.replace(/<img\b[^>]*>/i,'<img src="'+ILLUSTRATIVE_IMAGE+'" alt="Illustrative architecture image" loading="lazy" decoding="async"/>')
    .replace(/(?:<span class="sample">Illustrative image<\/span>)?(<span class="arrow">)/i,'<span class="sample">Illustrative image</span>$1');
  return html.replace(pattern,next);
}

export function sanitizeHistoricalReference(html) {
  const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  if(!main||!main.includes('data-project-status="historical-concept"'))throw Error('Historical reference contract missing');
  const hero=main.match(/<section\b[^>]*class="page-hero project-info-hero"[^>]*>[\s\S]*?<\/section>/i)?.[0];
  const gallery=main.match(/<section\b[^>]*\bid="gallery"[^>]*>[\s\S]*?<\/section>/i)?.[0];
  if(!hero||!gallery)throw Error('Historical reference hero/gallery missing');
  const safeHero=hero.replace(/<img\b[^>]*>/i,'<img src="'+ILLUSTRATIVE_IMAGE+'" alt="Illustrative architecture image, not the original Viceroy project" fetchpriority="high" decoding="async">')
    .replace(/(?:<p class="project-info-note">Illustrative image; not the original project\.<\/p>)?(<a class="btn light")/,'<p class="project-info-note">Illustrative image; not the original project.</p>$1');
  const safeGallery=gallery.match(/^<section\b[^>]*>/i)[0]+'<h2>Gallery</h2><p class="project-info-note">Historical concept renderings are withheld pending documented reuse authorization.</p></section>';
  const safe=main.replace(hero,safeHero).replace(gallery,safeGallery);
  if(/cdn\.lofty\.com/i.test(safe))throw Error('Unapproved historical reference image remains');
  return html.replace(main,safe);
}

// official-sources-verified: checked on the developer's own sites; sources-verified: developer, architect and trade-press sources.
export const VERIFIED_STATUSES = new Set(['official-sources-verified', 'sources-verified']);

export function renderDevelopmentMain(originalHtml, record) {
  const originalMain = originalHtml.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  if (!originalMain) throw new Error(`Main element missing in ${record.route}`);

  const overview = findPanel(record, /project overview/i) || record.panels[0];
  const facts = findPanel(record, /project facts/i);
  const features = findPanel(record, /^residence features$/i);
  const amenities = findPanel(record, /amenities/i);
  const team = findPanel(record, /developer|design|architect/i);
  const related = findPanel(record, /related developments|similar projects/i);
  const location = locationFromSource(record, overview);
  const contentState = record.contentStatus || 'source-summary-review';
  const isVerifiedCurrent = VERIFIED_STATUSES.has(contentState);

  const hero = `<section class="page-hero project-info-hero photo-hero" data-template-component="photo-hero" data-media-state="neutral-placeholder"><div class="hero-image project-hero-placeholder" aria-hidden="true"></div><div class="hero-copy"><span class="eyebrow">${escapeHtml(record.eyebrow)}</span><h1>${escapeHtml(record.title)}</h1><p>${escapeHtml(record.summary)}</p><a class="btn light" href="#final-enquiry">Request information <span aria-hidden="true">→</span></a></div></section>`;
  const breadcrumb = record.breadcrumbHtml || `<nav aria-label="Breadcrumb" class="mol-breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="developments.html">New Developments</a></li><li aria-current="page">${escapeHtml(record.title)}</li></ol></nav>`;

  const parts = [hero, breadcrumb];
  const overviewBody = `<p>${escapeHtml(record.summary)}</p>${location ? `<p>Location: ${escapeHtml(location)}</p>` : ''}<p class="project-info-note">${escapeHtml(record.sourceNotice || 'Source information is retained for review.')}</p>`;
  parts.push(section('overview', 'overview', escapeHtml(record.title), overviewBody, contentState));
  const structuredFacts = record.structuredFacts || deriveProjectFacts(facts, location);
  parts.push(section('information', 'project-facts', 'Project facts', renderFacts(structuredFacts), isVerifiedCurrent ? contentState : 'source-review'));
  if (!['draft', 'content-review'].includes(contentState)) parts.push(section('gallery', 'gallery', 'Gallery', emptyGallery(), isVerifiedCurrent ? 'media-rights-review' : 'source-media-review'));
  if (features) parts.push(section('features', 'residence-features', 'Residence features', renderProjectList(features), 'source-review'));
  if (amenities) parts.push(section('amenities', 'amenities', 'Amenities', renderProjectList(amenities), 'source-review'));
  if (team) {
    const teamItems = listItems(team);
    parts.push(section('team', 'developer-design', 'Developer &amp; design', renderFacts(teamItems.map((value) => ({ label: 'Project team detail', value }))), 'source-review'));
  }
  if (location) {
    const knownStreetAddress = record.verifiedAddress || '';
    const map = knownStreetAddress
      ? `<p>${escapeHtml(knownStreetAddress)}</p><iframe class="project-map" title="Map — ${escapeHtml(record.title)}" src="https://maps.google.com/maps?q=${encodeURIComponent(knownStreetAddress)}&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><p class="project-info-note">Map location reflects the supplied project address.</p>`
      : `<p>${escapeHtml(location)}</p><p class="project-info-note">Area only; no street address was verified, so a map is not shown.</p>`;
    parts.push(section('location', 'location', 'Location', map, knownStreetAddress ? 'verified-address' : 'area-only'));
  }
  if (related) parts.push(section('similar-projects', 'related-developments', 'Other South Florida developments', renderRelated(related), 'source-review'));

  // CTA target is present on every generated page. Review pages do not embed a lead form.
  const reviewOnly = ['draft', 'content-review'].includes(contentState);
  const enquiryBody = reviewOnly
    ? '<p>Internal content review. Project availability and commercial terms are not confirmed.</p><a class="btn" href="contact.html">Contact us</a>'
    : '<p>Contact Molina Group to confirm project information, availability and next steps.</p><a class="btn" href="contact.html">Contact us</a>';
  parts.push(section('final-enquiry', 'final-enquiry', 'Request information', enquiryBody, reviewOnly ? 'review-only' : 'contact-link'));

  const nextMain = `<main class="inner-page project-information" data-template-id="${TEMPLATE_ID}" data-template-version="${TEMPLATE_VERSION}" data-project-status="${escapeHtml(contentState)}" data-source-route="${escapeHtml(record.route)}">${parts.filter(Boolean).join('')}</main>`;
  let next = originalHtml.replace(originalMain, nextMain);
  next = next.replace(/<body([^>]*)>/i, (match, attrs) => {
    const current = attrs.match(/\bclass="([^"]*)"/i);
    if (current) {
      const classes = [...new Set([...current[1].split(/\s+/).filter(Boolean), 'has-photo-hero'])].join(' ');
      return `<body${attrs.replace(current[0], `class="${classes}"`)}>`;
    }
    return `<body${attrs} class="has-photo-hero">`;
  });
  if (!/href=["']assets\/project-information\.css["']/i.test(next)) {
    next = next.replace(/<\/head>/i, '<link rel="stylesheet" href="assets/project-information.css"><link rel="stylesheet" href="assets/project-gallery.css"></head>');
  }
  if (!/src=["']assets\/project-gallery\.js["']/i.test(next)) {
    next = next.replace(/<script src="assets\/lead-forms\.js"><\/script>/i, '<script src="assets/lead-forms.js"></script><script src="assets/project-gallery.js"></script>');
  }
  return {
    html: next,
    components: ['photo-hero', 'overview', 'project-facts', ...(!['draft', 'content-review'].includes(contentState) ? ['gallery'] : []), ...(features ? ['residence-features'] : []), ...(amenities ? ['amenities'] : []), ...(team ? ['developer-design'] : []), ...(location ? ['location'] : []), ...(related ? ['related-developments'] : []), 'final-enquiry'],
    location,
    factRows: structuredFacts,
    imageCount: 0,
  };
}

export const developmentTemplate = Object.freeze({ id: TEMPLATE_ID, version: TEMPLATE_VERSION });
