/* Renders a plain-text video description into the markup used inside <div class="video-description"> on the
 * English video pages, and re-applies the source page's anchors in order, so links stay byte-identical. */
export function escapeText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function sourceAnchors(descriptionHtml) {
  return [...descriptionHtml.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ html: m[0], text: m[1] }));
}

export function renderDescription(text, anchors = []) {
  const paragraphs = text.replace(/\r\n/g, '\n').split(/\n{2,}/).map((p) => p.replace(/^\n+|\n+$/g, '')).filter((p) => p.trim() !== '');
  const block = (p) => {
    const lines = p.split('\n');
    if (lines.every((l) => /^- /.test(l))) return `<ul>${lines.map((l) => `<li>${escapeText(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${lines.map(escapeText).join('<br>')}</p>`;
  };
  let html = paragraphs.map(block).join('\n');
  let cursor = 0;
  const missing = [];
  for (const a of anchors) {
    const at = html.indexOf(a.text, cursor);
    if (at < 0) { missing.push(a.text); continue; }
    html = html.slice(0, at) + a.html + html.slice(at + a.text.length);
    cursor = at + a.html.length;
  }
  return { html, missing };
}
