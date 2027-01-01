// Notes gallery: category filters + card grid
(function () {
  'use strict';

  async function init() {
    const grid = document.getElementById('notesList');
    const filters = document.getElementById('categoryFilter');
    const count = document.getElementById('notesCount');
    if (!grid) return;

    const { loadAll, escapeHtml, formatDate } = window.Notes;
    let notes;
    try {
      notes = await loadAll();
    } catch (error) {
      console.error('[Notes]', error);
      grid.innerHTML = `<div class="loading-state">Could not load notes (${escapeHtml(error.message)}). Please refresh.</div>`;
      return;
    }

    const cover = n => n.cover
      ? `<span class="tile-cover"><img src="${escapeHtml(n.cover)}" alt="" loading="lazy"></span>`
      : `<span class="tile-cover plain" aria-hidden="true">${escapeHtml(Array.from(n.title.trim())[0] || '')}</span>`;

    const tile = n => `
      <a class="note-tile" href="note.html?slug=${encodeURIComponent(n.slug)}">
        ${cover(n)}
        <span class="tile-body">
          <span class="tile-title">${escapeHtml(n.title)}</span>
          <span class="tile-excerpt">${escapeHtml(n.excerpt)}</span>
          <span class="tile-foot">
            <span>${escapeHtml(formatDate(n.date, { day: 'numeric', month: 'short', year: 'numeric' }))}</span>
            ${n.category ? `<span class="stage-pill stage-evergreen">${escapeHtml(n.category)}</span>` : ''}
          </span>
        </span>
      </a>`;

    function render(category) {
      const shown = category ? notes.filter(n => n.category === category) : notes;
      grid.innerHTML = shown.length ? shown.map(tile).join('') : '<div class="loading-state">No notes yet.</div>';
      if (count) count.textContent = `${shown.length} ${shown.length === 1 ? 'note' : 'notes'}`;
    }

    const categories = [...new Set(notes.map(n => n.category).filter(Boolean))].sort();
    if (filters && categories.length) {
      filters.innerHTML = ['', ...categories].map((c, i) =>
        `<button type="button" class="pill-btn${i === 0 ? ' active' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c || 'All')}</button>`
      ).join('');
      filters.addEventListener('click', event => {
        const button = event.target.closest('.pill-btn');
        if (!button) return;
        filters.querySelectorAll('.pill-btn').forEach(b => b.classList.toggle('active', b === button));
        render(button.dataset.category);
      });
    }

    render('');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
