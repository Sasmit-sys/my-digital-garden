// Shared note loading for notes.js and note.js
(function () {
  'use strict';
  const RAW = 'https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/';

  function parse(text) {
    const match = text.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
    if (!match) return { meta: {}, body: text.trim() };

    const meta = {};
    let key = null;
    match[1].split(/\r?\n/).forEach(line => {
      const pair = line.match(/^([\w-]+):\s*(.*)$/);
      if (pair) {
        key = pair[1];
        meta[key] = /^[>|][+-]?$/.test(pair[2].trim()) ? '' : pair[2].trim();
      } else if (key && /^\s+\S/.test(line)) {
        meta[key] = (meta[key] + ' ' + line.trim()).trim(); // wrapped long values
      }
    });
    Object.keys(meta).forEach(k => { meta[k] = meta[k].replace(/^(["'])([\s\S]*)\1$/, '$2'); });
    return { meta, body: text.slice(match[0].length).trim() };
  }

  function plainText(markdown) {
    return markdown
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[#*_`>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function fetchFresh(path) {
    const res = await fetch(`${RAW}${path}?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  }

  // "slug" is always the file name, because that is what the URL must point to
  async function load(slug) {
    const res = await fetchFresh(`notes/${encodeURIComponent(slug)}.md`);
    const { meta, body } = parse(await res.text());
    const text = plainText(body);
    return {
      slug,
      ownSlug: meta.slug || '',
      title: meta.title || slug,
      date: meta.date || '',
      category: meta.category || '',
      image: meta.image || '',
      // featured image, otherwise the first picture in the text
      cover: meta.image || (body.match(/!\[[^\]]*\]\(\s*([^)\s]+)/) || [])[1] || '',
      excerpt: meta.excerpt || (text.length > 120 ? text.slice(0, 120) + '…' : text),
      body
    };
  }

  async function loadAll() {
    const manifest = await (await fetchFresh('notes-manifest.json')).json();
    const results = await Promise.allSettled((manifest.notes || []).map(load));
    const notes = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (results.length && !notes.length) throw new Error('No note file could be loaded');
    return notes.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  // Also accepts the "slug:" written inside a note, so older links keep working
  async function find(slug) {
    try {
      return await load(slug);
    } catch (error) {
      const match = (await loadAll()).find(n => n.ownSlug === slug);
      if (match) return match;
      throw error;
    }
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function formatDate(value, options) {
    if (!value) return '';
    const date = new Date(value);
    return isNaN(date) ? value : date.toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, options));
  }

  window.Notes = { loadAll, find, escapeHtml, formatDate };
})();
