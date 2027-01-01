// Single note reader
(function () {
  'use strict';

  async function init() {
    const el = id => document.getElementById(id);
    const content = el('note-content');
    if (!content) return;

    const { find, escapeHtml, formatDate } = window.Notes;
    const slug = new URLSearchParams(window.location.search).get('slug');
    const fail = message => {
      el('note-title').textContent = 'Note not available';
      content.innerHTML = `<p>${escapeHtml(message)} <a href="notes.html">Return to Notes</a></p>`;
    };

    if (!slug) return fail('No note selected.');

    try {
      const note = await find(slug);
      document.title = `${note.title} | Sasmit Adhikari`;
      el('note-title').textContent = note.title;
      el('note-date').textContent = formatDate(note.date, { day: 'numeric', month: 'long', year: 'numeric' });

      const category = el('note-category');
      category.textContent = note.category;
      category.hidden = !note.category;

      const words = note.body.split(/\s+/).filter(Boolean).length;
      el('note-read').textContent = `${Math.max(1, Math.round(words / 200))} min read`;

      // Show the featured image only if the text does not already include it
      const cover = note.image && !note.body.includes(note.image)
        ? `<img src="${escapeHtml(note.image)}" alt="${escapeHtml(note.title)}">` : '';
      // breaks:true keeps each line of a verse on its own line
      const html = cover + marked.parse(note.body, { breaks: true });
      content.innerHTML = DOMPurify.sanitize(html);
    } catch (error) {
      console.error('[Note]', error);
      fail(`Could not load this note (${error.message}).`);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
