/* MOLINA Bridge IDX: HTML prototype pilot (no client-side Bridge token). */
(() => {
  'use strict';
  const shell = document.querySelector('.idx-shell[data-mode]');
  if (!shell) return;
  const mode = shell.dataset.mode;
  if (mode !== 'buy' && mode !== 'rent') return;

  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = String(value ?? '');
    return node;
  }
  const money = value => '$' + Number(value || 0).toLocaleString('en-US') + (mode === 'rent' ? '/mo' : '');
  function card(p) {
    const article = el('article', 'idx-card');
    const photo = el('div', 'idx-photo');
    if (p.img && /^https:\/\//i.test(p.img)) {
      const img = el('img');
      img.src = p.img;
      img.alt = 'Property photograph';
      img.loading = 'lazy';
      photo.append(img);
    }
    photo.append(el('span', '', 'Active · MLS'));
    const info = el('div', 'idx-info');
    info.append(el('div', 'idx-price', money(p.price)));
    info.append(el('h3', '', p.title || 'Property'));
    info.append(el('p', '', [p.area, p.type].filter(Boolean).join(', ') + ' · FL'));
    info.append(el('p', '', p.beds + ' beds · ' + p.baths + ' baths · ' + Number(p.sqft || 0).toLocaleString('en-US') + ' sqft'));
    info.append(el('small', '', 'MLS ' + p.listingId + ' · Listing courtesy of ' + (p.broker || 'participating brokerage') + ' · Miami REALTORS IDX'));
    const message = el('p');
    const link = el('a', '', 'Ask about this listing ↗');
    link.href = 'mailto:miami@katyamolinarealty.com?subject=' + encodeURIComponent('MLS listing inquiry ' + (p.listingId || ''));
    message.append(link);
    info.append(message);
    article.append(photo, info);
    return article;
  }

  fetch('/api/idx/listings?mode=' + encodeURIComponent(mode), {
    headers: { 'Accept': 'application/json' }
  }).then(async response => {
    if (!response.ok) throw new Error('IDX not active');
    const data = await response.json();
    if (data.source !== 'Miami REALTORS IDX via Bridge' || !Array.isArray(data.listings)) throw new Error('Unexpected IDX response');

    const cards = document.getElementById('idx-cards');
    const count = document.getElementById('idx-count');
    const note = document.getElementById('idx-message');
    if (!cards || !count) return;
    cards.replaceChildren(...data.listings.map(card));
    count.textContent = data.listings.length + ' active MLS listings · preview';
    if (note) note.textContent = 'Live IDX pilot: first 12 listings. Full search, map and property pages are not yet connected.';
    const lead = shell.querySelector('.idx-top p');
    if (lead) lead.textContent = 'South Florida · Live Miami REALTORS IDX listing preview';
    // Disable controls wired to the original demo data. They will be enabled
    // when server-side filtering and actual geographic mapping are implemented.
    const controls = shell.querySelector('.idx-controls');
    if (controls) controls.hidden = true;
    const sort = document.getElementById('idx-sort');
    if (sort) sort.hidden = true;
    const views = shell.querySelector('.catalog-views');
    if (views) views.hidden = true;
    const map = shell.querySelector('.idx-map');
    if (map) map.hidden = true;
    const layout = shell.querySelector('.idx-layout');
    if (layout) { layout.classList.add('cards-only'); layout.classList.remove('map-only'); }
  }).catch(() => {
    // The original catalogue remains visibly marked as sample/demo inventory.
    // Never fall back to presenting mock listings as live MLS data.
  });
})();
